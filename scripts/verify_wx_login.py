"""微信登录链路校验（不需要真实微信凭证）。

覆盖三块：
1. 配置缺失 / 参数非法时的降级行为；
2. 微信接口调用与错误码映射（需要 WX_APPID/WX_SECRET，假值即可拿到真实错误码）；
3. C 端 token 的权限边界与失效条件（本地造一条 wx_users，自签 JWT 复现）。

用法：
    python scripts/verify_wx_login.py                    # 只跑 1、3
    WX_CHECK_REMOTE=1 python scripts/verify_wx_login.py   # 额外跑 2（需服务端配了假凭证）
"""
import base64
import hashlib
import hmac
import json
import os
import sqlite3
import sys
import time
import urllib.error
import urllib.request

BASE = os.environ.get("CMS_BASE", "http://127.0.0.1:8099")
SECRET = os.environ.get("JWT_SECRET", "zzty-dev-jwt-secret-0123456789abcdef0123").encode()
DB = os.environ.get("CMS_DB", os.path.join(os.path.dirname(__file__), "..", "rust", "server", "cms.db"))

fails = []
checks = 0


def check(label, got, want):
    global checks
    checks += 1
    if got != want:
        fails.append(f"{label}: 期望 {want}，实际 {got}")
    print(f"  {'✓' if got == want else '✗'} {label} → {got}")


def b64(raw: bytes) -> bytes:
    return base64.urlsafe_b64encode(raw).rstrip(b"=")


def mint(payload: dict) -> str:
    head = b64(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    body = b64(json.dumps(payload, separators=(",", ":"), ensure_ascii=False).encode())
    sig = b64(hmac.new(SECRET, head + b"." + body, hashlib.sha256).digest())
    return b".".join([head, body, sig]).decode()


def _parse(raw: bytes) -> dict:
    """axum 的 422（Json 提取失败）返回纯文本，不是 JSON 信封。"""
    text = raw.decode("utf-8", "replace")
    try:
        return json.loads(text or "{}")
    except json.JSONDecodeError:
        return {"error": text}


def call(method, path, token=None, body=None):
    req = urllib.request.Request(BASE + path, method=method)
    if token:
        req.add_header("Authorization", "Bearer " + token)
    data = None
    if body is not None:
        data = json.dumps(body).encode()
        req.add_header("content-type", "application/json")
    try:
        with urllib.request.urlopen(req, data, timeout=10) as r:
            return r.status, _parse(r.read())
    except urllib.error.HTTPError as e:
        return e.code, _parse(e.read())


print("1) 入参校验")
check("空 code", call("POST", "/api/auth/wechat", body={"code": "   "})[0], 400)
check("超长 code", call("POST", "/api/auth/wechat", body={"code": "x" * 200})[0], 400)
check("缺 code", call("POST", "/api/auth/wechat", body={})[0], 422)

if os.environ.get("WX_CHECK_REMOTE") == "1":
    print("2) 微信接口调用（用服务端配置的凭证，错误码应原样透出）")
    status, body = call("POST", "/api/auth/wechat", body={"code": "013fakeCODEfakeCODEfakeCODE12"})
    print(f"     → {status} {body.get('error', '')[:80]}")
    if status == 503:
        fails.append("2) 服务端未配置 WX_APPID / WX_SECRET")

print("3) C 端 token 权限边界")
conn = sqlite3.connect(DB)
token = None
try:
    # 所有写库收进事务（with conn 退出即提交/回滚），先清历史残留再插入假用户。
    # 后端是独立连接，事务提交后 /api/user/me 才读得到这条校验用户。
    with conn:
        conn.execute("DELETE FROM wx_users WHERE id = 'wxu_verify'")
        conn.execute(
            "INSERT OR REPLACE INTO wx_users "
            "(id,tenant_id,openid,nickname,avatar,status,token_version,last_login_at,created_at,updated_at) "
            "VALUES ('wxu_verify','t_demo','o_verify','校验用户','',1,1,'','2026-11-09T00:00:00','')"
        )

    token = mint({
        "sub": "wxu_verify", "username": "wx:校验用户", "role": "member",
        "tenant": "t_demo", "tv": 1, "exp": int(time.time()) + 3600,
    })

    status, body = call("GET", "/api/user/me", token)
    check("GET /api/user/me", status, 200)
    check("   permissions 为空", body.get("data", {}).get("permissions"), [])
    check("   role=member", body.get("data", {}).get("role"), "member")

    check("GET /api/admin/audit 越权", call("GET", "/api/admin/audit", token)[0], 403)
    check(
        "POST /zb/api/v2/manage/attachments 越权",
        call("POST", "/zb/api/v2/manage/attachments", token, {"ownerId": "x"})[0],
        403,
    )
    check("GET /zb/api/v2/course 公开可读", call("GET", "/zb/api/v2/course")[0], 200)

    with conn:
        conn.execute("UPDATE wx_users SET token_version = 2 WHERE id = 'wxu_verify'")
    check("token_version+1 后旧 token", call("GET", "/api/user/me", token)[0], 401)

    with conn:
        conn.execute("UPDATE wx_users SET token_version = 1, status = 0 WHERE id = 'wxu_verify'")
    check("账号停用后", call("GET", "/api/user/me", token)[0], 401)
finally:
    # 无条件清理：无论中途是否抛异常、token 是否生成，都不残留 wxu_verify 假用户
    try:
        with conn:
            conn.execute("DELETE FROM wx_users WHERE id = 'wxu_verify'")
    finally:
        conn.close()

print()
print(f"检查项 {checks} 个，问题 {len(fails)} 个")
for f in fails:
    print("  ✗", f)
sys.exit(1 if fails else 0)
