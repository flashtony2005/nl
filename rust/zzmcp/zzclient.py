#!/usr/bin/env python3
"""zzclient —— zzty 后台 `/zb/api/v2` 的客户端层（Python 标准库，零第三方依赖）。

被 `zzcli.py`（命令行）和 `zzmcp.py`（MCP server）共用，保证两条入口的
鉴权、信封解包、错误文案完全一致，不出现「CLI 能发、MCP 发不了」的分叉。

凭据来源（写操作只认这两条，与后端 `zzty::mod::admin_ok` 对齐）：
1. `ZZTY_ADMIN_TOKEN` —— 服务间令牌，走 `X-Admin-Token`；
   需后端 `.env` 配同名变量（未配置时后端会禁用该通路）。
2. `ZZTY_USER` / `ZZTY_PASS` —— 账号登录换 JWT（默认 owner / demo1234），
   走 `Authorization: Bearer`。JWT 用进程级随机密钥签名，**服务重启即失效**，
   所以这里做磁盘缓存 + 401/403 自动重登。

其余环境变量：
- `ZZTY_BASE_URL`（默认 http://127.0.0.1:8088）
- `ZZTY_TOKEN_CACHE`（默认 ~/.config/zztycli/token.json）

刻意不接受命令行参数传口令 —— argv 会进 shell history / ps。明文不落日志。
"""
from __future__ import annotations

import base64
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

DEFAULT_BASE_URL = "http://127.0.0.1:8088"
API_PREFIX = "/zb/api/v2"


def _env_num(name: str, default: float) -> float:
    try:
        return float(os.environ.get(name) or default)
    except (TypeError, ValueError):
        return float(default)


# 超时分级：读要快（列表页卡住不如早点报错），写要给后端留出落库时间，
# 上传是整包字节流，大图/视频必须给足。都可用环境变量覆盖。
TIMEOUT_READ = _env_num("ZZTY_TIMEOUT_READ", 20)
TIMEOUT_WRITE = _env_num("ZZTY_TIMEOUT_WRITE", 30)
TIMEOUT_UPLOAD = _env_num("ZZTY_TIMEOUT_UPLOAD", 120)
# 读请求遇到连接失败/5xx 的额外重试次数（写请求不重试，避免重复落库）
RETRIES = int(_env_num("ZZTY_RETRIES", 2))
RETRY_BASE_DELAY = _env_num("ZZTY_RETRY_DELAY", 0.4)
TIMEOUT = TIMEOUT_READ  # 向后兼容旧引用


class ZzError(Exception):
    """带 HTTP 状态码的可读错误；上层直接把它当结构化结果返回给 Agent。"""

    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status
        self.message = message


def _token_cache_path() -> Path:
    env = os.environ.get("ZZTY_TOKEN_CACHE")
    if env:
        return Path(env)
    return Path.home() / ".config" / "zztycli" / "token.json"


def _jwt_exp(token: str) -> int:
    """读 JWT 的 exp（秒）。解不出来就当作不过期，交给服务端判。"""
    try:
        payload = token.split(".")[1]
        payload += "=" * (-len(payload) % 4)
        return int(json.loads(base64.urlsafe_b64decode(payload)).get("exp") or 0)
    except Exception:
        return 0


class ZzClient:
    def __init__(
        self,
        base_url: str | None = None,
        admin_token: str | None = None,
        username: str | None = None,
        password: str | None = None,
    ):
        self.base_url = (
            base_url or os.environ.get("ZZTY_BASE_URL") or DEFAULT_BASE_URL
        ).rstrip("/")
        self.admin_token = admin_token or os.environ.get("ZZTY_ADMIN_TOKEN") or ""
        self.username = username or os.environ.get("ZZTY_USER") or "owner"
        self.password = password or os.environ.get("ZZTY_PASS") or "demo1234"
        # v2rayN 之类会把系统代理指向没人监听的端口，这里显式绕开。
        self._opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        self._jwt = ""

    def __repr__(self) -> str:  # 防止异常回溯报出明文凭据
        mode = "admin-token" if self.admin_token else f"jwt({self.username})"
        return f"<ZzClient base_url={self.base_url!r} auth={mode}>"

    # ── 鉴权 ───────────────────────────────────────────────────────────
    def _load_cached(self) -> str:
        p = _token_cache_path()
        try:
            if not p.is_file():
                return ""
            d = json.loads(p.read_text(encoding="utf-8"))
            if d.get("baseUrl") != self.base_url or d.get("username") != self.username:
                return ""
            token = d.get("token") or ""
            exp = int(d.get("exp") or 0)
            if token and (exp == 0 or exp - 60 > time.time()):
                return token
        except Exception:
            pass
        return ""

    def _save_cached(self, token: str) -> None:
        p = _token_cache_path()
        try:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(
                json.dumps(
                    {
                        "baseUrl": self.base_url,
                        "username": self.username,
                        "token": token,
                        "exp": _jwt_exp(token),
                    },
                    ensure_ascii=False,
                ),
                encoding="utf-8",
            )
            if os.name == "posix":
                p.chmod(0o600)
        except Exception:
            pass  # 缓存失败不影响本次调用

    def login(self, force: bool = False) -> str:
        """拿 JWT：优先内存 → 磁盘缓存 → 账号登录。"""
        if self._jwt and not force:
            if _jwt_exp(self._jwt) - 60 > time.time():
                return self._jwt
        if not force:
            cached = self._load_cached()
            if cached:
                self._jwt = cached
                return cached
        body = json.dumps(
            {"username": self.username, "password": self.password}, ensure_ascii=False
        ).encode("utf-8")
        req = urllib.request.Request(
            self.base_url + "/api/auth/login",
            data=body,
            headers={"content-type": "application/json", "accept": "application/json"},
            method="POST",
        )
        try:
            with self._opener.open(req, timeout=TIMEOUT_WRITE) as r:
                data = json.loads(r.read().decode("utf-8", "ignore"))
        except urllib.error.HTTPError as e:
            text = e.read().decode("utf-8", "ignore")
            raise ZzError(e.code, f"登录失败 HTTP {e.code}：{text[:200]}") from None
        except Exception as e:
            raise ZzError(-1, f"无法连接 {self.base_url}：{e}") from None
        token = ((data.get("data") or {}).get("token")) or ""
        if not token:
            raise ZzError(0, f"登录响应里没有 token：{str(data)[:200]}")
        self._jwt = token
        self._save_cached(token)
        return token

    def _headers(self, content_type: str | None = None) -> dict:
        h = {"accept": "application/json"}
        if self.admin_token:
            h["x-admin-token"] = self.admin_token
        else:
            h["authorization"] = "Bearer " + self.login()
        if content_type:
            h["content-type"] = content_type
        return h

    # ── 传输层 ─────────────────────────────────────────────────────────
    def request(self, method: str, path: str, data=None, envelope: bool = False,
                timeout: float | None = None):
        """统一信封：返回 `data`；`envelope=True` 时返回整个 {ok,data,total}。

        - 超时分级：读用 TIMEOUT_READ、写用 TIMEOUT_WRITE，可用 timeout 覆盖。
        - 重试退避：读请求遇到连不上或 5xx 会按 0.4s/1.0s 退避重试 RETRIES 次；
          写请求**不重试**（POST upsert 不是幂等的，重试可能重复落库）。
        - 401/403 且当前是 JWT 模式时重登一次再试（服务重启后旧 JWT 全失效，
          这是最常见的失败原因）。
        """
        if not path.startswith("/"):
            path = "/" + path
        url = self.base_url + path
        body = json.dumps(data, ensure_ascii=False).encode("utf-8") if data is not None else None
        is_read = method.upper() in ("GET", "HEAD")
        t = timeout if timeout is not None else (TIMEOUT_READ if is_read else TIMEOUT_WRITE)

        def once() -> tuple[int, str]:
            headers = self._headers("application/json" if body else None)
            req = urllib.request.Request(url, data=body, headers=headers, method=method.upper())
            try:
                with self._opener.open(req, timeout=t) as r:
                    return r.status, r.read().decode("utf-8", "ignore")
            except urllib.error.HTTPError as e:
                return e.code, e.read().decode("utf-8", "ignore")
            except (urllib.error.URLError, TimeoutError, OSError) as e:
                # 连不上/超时不要抛原始异常（上层只认 ZzError），统一成 status=0
                return 0, f"连接失败：{getattr(e, 'reason', e)}"

        status, text = once()
        attempt = 0
        while is_read and attempt < RETRIES and (status == 0 or status >= 500):
            time.sleep(RETRY_BASE_DELAY * (2 ** attempt))
            attempt += 1
            status, text = once()

        if status in (401, 403) and not self.admin_token:
            self.login(force=True)
            status, text = once()

        if status == 0:
            raise ZzError(
                -1,
                f"无法连接 {self.base_url}：{text}"
                + (f"（已重试 {attempt} 次）" if attempt else ""),
            )
        if status >= 400:
            try:
                msg = json.loads(text).get("error") or text
            except Exception:
                msg = text
            hint = {
                401: "凭据无效：账号口令不对，或服务重启后 JWT 失效（已尝试重登）",
                403: "无写权限：需要 owner/editor 角色，或后端未配置 ZZTY_ADMIN_TOKEN",
                404: "路径或记录不存在",
            }.get(status, "")
            raise ZzError(status, f"HTTP {status} {str(msg)[:300]}" + (f" —— {hint}" if hint else ""))

        parsed = json.loads(text) if text.strip().startswith(("{", "[")) else text
        if isinstance(parsed, dict) and parsed.get("ok") is False:
            raise ZzError(status, str(parsed.get("error") or "请求失败"))
        if envelope:
            return parsed
        return parsed.get("data", parsed) if isinstance(parsed, dict) else parsed

    def get(self, path: str, envelope: bool = False):
        return self.request("GET", path, envelope=envelope)

    def post(self, path: str, payload):
        return self.request("POST", path, payload)

    def patch(self, path: str, payload):
        return self.request("PATCH", path, payload)

    def delete(self, path: str):
        return self.request("DELETE", path)

    def upload_file(self, file_path: str, field: str = "file") -> dict:
        """上传本地文件到 /api/upload，返回 {url, name, type, sizeKb, ...}。

        走 multipart/form-data；鉴权与 401 重登复用 request() 的语义，
        但 body 是字节串而非 JSON，故在此单独构造并调用一次。
        """
        import mimetypes
        import os
        import uuid

        if not os.path.isfile(file_path):
            raise ZzError(400, f"文件不存在：{file_path}")
        name = os.path.basename(file_path)
        ctype = mimetypes.guess_type(name)[0] or "application/octet-stream"
        with open(file_path, "rb") as f:
            content = f.read()
        if not content:
            raise ZzError(400, "文件为空")

        boundary = "----zzty" + uuid.uuid4().hex
        parts = []
        parts.append(f"--{boundary}\r\n".encode())
        parts.append(
            (f'Content-Disposition: form-data; name="{field}"; filename="{name}"\r\n'
             f"Content-Type: {ctype}\r\n\r\n").encode("utf-8")
        )
        parts.append(content)
        parts.append(f"\r\n--{boundary}--\r\n".encode())
        body = b"".join(parts)
        url = self.base_url + "/api/upload"

        def once() -> tuple[int, str]:
            headers = self._headers()
            headers["content-type"] = f"multipart/form-data; boundary={boundary}"
            headers["content-length"] = str(len(body))
            req = urllib.request.Request(url, data=body, headers=headers, method="POST")
            try:
                with self._opener.open(req, timeout=TIMEOUT_UPLOAD) as r:
                    return r.status, r.read().decode("utf-8", "ignore")
            except urllib.error.HTTPError as e:
                return e.code, e.read().decode("utf-8", "ignore")
            except (urllib.error.URLError, TimeoutError, OSError) as e:
                return 0, f"连接失败：{getattr(e, 'reason', e)}"

        status, text = once()
        if status in (401, 403) and not self.admin_token:
            self.login(force=True)
            status, text = once()
        if status == 0:
            raise ZzError(-1, f"上传失败，无法连接 {self.base_url}：{text}")
        if status >= 400:
            try:
                msg = json.loads(text).get("error") or text
            except Exception:
                msg = text
            raise ZzError(status, f"HTTP {status} {str(msg)[:300]}")
        parsed = json.loads(text) if text.strip().startswith("{") else {}
        if parsed.get("ok") is False:
            raise ZzError(status, str(parsed.get("error") or "上传失败"))
        items = (parsed.get("data") or {}).get("items") or []
        if not items:
            raise ZzError(status, "上传未返回文件地址")
        return items[0]

    # ── 语义化方法（CLI / MCP 共用）──────────────────────────────────────
    def health(self) -> dict:
        return self.get(API_PREFIX + "/health")

    def kinds(self) -> list[str]:
        d = self.get(API_PREFIX + "/kinds") or {}
        return list(d.get("kinds") or [])

    def schema(self, kind: str | None = None) -> dict:
        """kind 为空时返回 {version, kinds:[...]}；指定时返回单个 kind 定义。"""
        p = API_PREFIX + "/schema" + (f"/{urllib.parse.quote(kind)}" if kind else "")
        return self.get(p)

    def schema_merged(self, ttl: int | None = None) -> dict:
        """`/schema`（字段元数据）+ `/kinds`（域清单）合并后的全量契约，带磁盘缓存。

        R3 之前后端 `full_schema` 用 `.filter(k != "asset")` 故意漏掉内部域，
        客户端要按 `/kinds` **逐个 GET `/schema/{kind}`** 补齐字段，等于在 Python
        侧维护了第 4 套真源（且一次调用要打十几次 HTTP）。

        R3（ADR-0002）起两个端点都来自同一份数据库元数据：
          - `/schema`  = 可见域（enabled=1）的字段定义，后台表单真源；
          - `/kinds`   = 完整业务域清单（含 enabled=0 的内部域），域清单真源。
        因此这里只把 `/kinds` 里缺的域补成一个空壳（内部域本来就没有字段定义），
        **不再逐个拉 `/schema/{kind}`，也不在客户端硬编码任何域名**。
        内部域仍要出现在分类器候选里（_verify_classify 的「资产」用例），
        否则 R3 会把一个既有能力悄悄弄丢。

        缓存带 `kindsComplete` 标记：R3 前的旧缓存自动失效，不必手工删文件。
        """
        ttl = ttl if ttl is not None else int(os.environ.get("ZZTY_SCHEMA_TTL") or 300)
        cache = _token_cache_path().with_name("schema-cache.json")
        try:
            if cache.is_file():
                d = json.loads(cache.read_text(encoding="utf-8"))
                if (d.get("baseUrl") == self.base_url
                        and d.get("kindsComplete") is True
                        and time.time() - d.get("ts", 0) < ttl):
                    return d["schema"]
        except Exception:
            pass
        base = self.schema() or {}
        have = {k.get("kind") for k in (base.get("kinds") or [])}
        try:
            all_kinds = self.kinds()
        except ZzError:
            all_kinds = []
        for k in all_kinds:
            if k and k not in have:
                base.setdefault("kinds", []).append(
                    {"kind": k, "label": k, "hint": "", "fieldCount": 0, "fields": []})
        try:
            cache.parent.mkdir(parents=True, exist_ok=True)
            cache.write_text(
                json.dumps({"baseUrl": self.base_url, "ts": time.time(),
                            "schema": base, "kindsComplete": True}, ensure_ascii=False),
                encoding="utf-8",
            )
        except Exception:
            pass
        return base

    def dict_list(self) -> list[dict]:
        return list(self.get(API_PREFIX + "/dict") or [])

    def dict_items(self, code: str) -> list[dict]:
        return list(self.get(API_PREFIX + "/dict/" + urllib.parse.quote(code)) or [])

    def categories(self, scope: str, all_: bool = False) -> list[dict]:
        q = "?all=1" if all_ else ""
        return list(self.get(API_PREFIX + "/categories/" + urllib.parse.quote(scope) + q) or [])

    def list_articles(self, kind: str, limit: int = 20, all_: bool = False,
                      category: str | None = None, envelope: bool = False):
        q = [f"limit={int(limit)}"]
        if all_:
            q.append("all=1")
        if category:
            q.append("category=" + urllib.parse.quote(category))
        p = f"{API_PREFIX}/{urllib.parse.quote(kind)}?" + "&".join(q)
        return self.request("GET", p, envelope=envelope)

    def get_article(self, kind: str, article_id: str) -> dict:
        return self.get(f"{API_PREFIX}/{urllib.parse.quote(kind)}/{urllib.parse.quote(article_id)}")

    def upsert_article(self, kind: str, article_id: str, payload: dict) -> dict:
        return self.post(
            f"{API_PREFIX}/{urllib.parse.quote(kind)}/{urllib.parse.quote(article_id)}", payload
        )

    def patch_article(self, kind: str, article_id: str, changes: dict) -> dict:
        """局部更新：只传要改的字段，其余（含 ext_json 未提及键）保持原值。"""
        return self.patch(
            f"{API_PREFIX}/{urllib.parse.quote(kind)}/{urllib.parse.quote(article_id)}",
            changes,
        )

    def delete_article(self, kind: str, article_id: str) -> dict:
        return self.delete(
            f"{API_PREFIX}/{urllib.parse.quote(kind)}/{urllib.parse.quote(article_id)}"
        )

    def add_attachment(self, owner_id: str, url: str, kind: str = "image",
                       name: str = "", legacy_table: str = "") -> dict:
        return self.post(
            API_PREFIX + "/manage/attachments",
            {"ownerId": owner_id, "url": url, "kind": kind, "name": name,
             "legacyTable": legacy_table},
        )

    def raw(self, method: str, path: str, payload=None):
        """逃生舱：仍受后端鉴权约束，不提供任意 SQL。"""
        return self.request(method.upper(), path, payload)


__all__ = ["ZzClient", "ZzError", "DEFAULT_BASE_URL", "API_PREFIX", "TIMEOUT"]
