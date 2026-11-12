#!/usr/bin/env python3
"""zbcli / zbmcp 共用的 HTTP 客户端层（Python 3 标准库，零第三方依赖）。

凭据来源优先级：
1. `ZB_API_KEY` 环境变量；
2. `~/.config/zbcli/config.json`（`{"apiKey": "...", "baseUrl": "..."}`，权限 0600）。

**刻意不接受命令行参数传 key** —— argv 会进 shell history / ps / CI 日志。
明文 key 永不出现在异常、日志或 repr 里。
"""
from __future__ import annotations

import json
import os
import stat
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

DEFAULT_BASE_URL = "http://127.0.0.1:8088"
CONFIG_PATH = Path.home() / ".config" / "zbcli" / "config.json"
TIMEOUT = 20


class ZbError(Exception):
    """带 HTTP 状态码的可读错误；上层 CLI 直接把 message 打给用户。"""

    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status
        self.message = message


def _read_config() -> dict:
    try:
        if not CONFIG_PATH.is_file():
            return {}
        # 权限过宽的配置文件拒绝使用，避免同机其他用户读到 key。
        mode = CONFIG_PATH.stat().st_mode
        if os.name == "posix" and (mode & (stat.S_IRWXG | stat.S_IRWXO)):
            raise ZbError(0, f"配置文件权限过宽，请 chmod 600 {CONFIG_PATH}")
        return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    except ZbError:
        raise
    except Exception as e:
        raise ZbError(0, f"读取配置文件失败：{e}")


def config_path() -> str:
    return str(CONFIG_PATH)


class ZbClient:
    def __init__(self, base_url: str | None = None, api_key: str | None = None):
        cfg = _read_config()
        self.base_url = (base_url or os.environ.get("ZB_BASE_URL")
                         or cfg.get("baseUrl") or DEFAULT_BASE_URL).rstrip("/")
        self.api_key = api_key or os.environ.get("ZB_API_KEY") or cfg.get("apiKey") or ""
        self._opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        if not self.api_key:
            raise ZbError(
                0,
                "未配置 API Key：请设置环境变量 ZB_API_KEY，或写入 "
                f"{CONFIG_PATH} 的 apiKey 字段（不要放在命令行参数里）",
            )

    def __repr__(self) -> str:  # 防止调试/异常回溯把明文带出去
        return f"<ZbClient base_url={self.base_url!r} api_key=***>"

    def _headers(self, content_type: str | None = None) -> dict:
        h = {"authorization": "Bearer " + self.api_key, "accept": "application/json"}
        if content_type:
            h["content-type"] = content_type
        return h

    def request(self, method: str, path: str, data=None, raw: bytes | None = None,
                content_type: str | None = None):
        """统一信封解包：成功返回 data（列表接口返回整个 {data,total} 需走 raw_mode）。"""
        body = None
        headers = self._headers(content_type)
        if data is not None:
            body = json.dumps(data, ensure_ascii=False).encode("utf-8")
            headers["content-type"] = "application/json"
        if raw is not None:
            body = raw
        if not path.startswith("/"):
            path = "/" + path
        r = urllib.request.Request(self.base_url + path, data=body, headers=headers, method=method.upper())
        try:
            with self._opener.open(r, timeout=TIMEOUT) as x:
                text = x.read().decode("utf-8", "ignore")
                parsed = json.loads(text) if text.strip().startswith(("{", "[")) else text
                if isinstance(parsed, dict) and parsed.get("ok") is False:
                    raise ZbError(x.status, parsed.get("error") or "请求失败")
                return parsed.get("data", parsed) if isinstance(parsed, dict) else parsed
        except ZbError:
            raise
        except urllib.error.HTTPError as e:
            text = e.read().decode("utf-8", "ignore")
            try:
                msg = json.loads(text).get("error") or text
            except Exception:
                msg = text
            hint = {
                401: "凭据无效 / 已过期 / 已撤销：请到后台「设置 → API Key」重新签发",
                403: "权限不足：当前 key 缺少对应 scope（或该操作仅限账号登录）",
                429: "请求过于频繁，请稍后再试",
            }.get(e.code, "")
            raise ZbError(e.code, f"HTTP {e.code} {msg}" + (f" —— {hint}" if hint else "")) from None
        except urllib.error.URLError as e:
            raise ZbError(-1, f"无法连接 {self.base_url}：{e.reason}（不自动重试）") from None
        except TimeoutError:
            raise ZbError(-1, f"请求超时（{TIMEOUT}s），未自动重试") from None
        except Exception as e:
            raise ZbError(-1, f"请求失败：{e}") from None

    def request_envelope(self, method: str, path: str, data=None):
        """返回完整响应体（含 total），列表接口用。"""
        headers = self._headers("application/json")
        body = json.dumps(data, ensure_ascii=False).encode() if data is not None else None
        r = urllib.request.Request(self.base_url + path, data=body, headers=headers, method=method.upper())
        try:
            with self._opener.open(r, timeout=TIMEOUT) as x:
                return json.loads(x.read().decode("utf-8", "ignore"))
        except urllib.error.HTTPError as e:
            text = e.read().decode("utf-8", "ignore")
            raise ZbError(e.code, f"HTTP {e.code} {text[:300]}") from None

    # ── 语义化方法（CLI 与 MCP 共用，避免第二套 HTTP 逻辑）──────────────
    def whoami(self):
        return self.request("GET", "/api/agent/v1/whoami")

    def schema(self, kind: str = "post"):
        return self.request("GET", "/api/agent/v1/schema?kind=" + urllib.parse.quote(kind))

    def config_get(self):
        return self.request("GET", "/api/agent/v1/config")

    def config_set(self, payload: dict):
        return self.request("PUT", "/api/agent/v1/config", payload)

    def article_list(self, kind: str | None = None, status: str | None = None, limit: int = 50):
        q = ["limit=" + str(limit)]
        if kind:
            q.append("kind=" + urllib.parse.quote(kind))
        if status:
            q.append("status=" + urllib.parse.quote(status))
        return self.request_envelope("GET", "/api/agent/v1/articles?" + "&".join(q))

    def article_create(self, payload: dict):
        return self.request("POST", "/api/agent/v1/articles", payload)

    def article_update(self, article_id: str, payload: dict):
        return self.request("PATCH", "/api/agent/v1/articles/" + urllib.parse.quote(article_id), payload)

    def article_publish(self, article_id: str):
        return self.article_update(article_id, {"status": "published"})

    def article_unpublish(self, article_id: str):
        return self.article_update(article_id, {"status": "draft"})

    def upload(self, file_path: str):
        """multipart 字段名固定 file；返回 items[0]（含 url / thumbnail / mime）。"""
        p = Path(file_path)
        if not p.is_file():
            raise ZbError(0, f"文件不存在：{p}")
        boundary = "----zbcli" + os.urandom(8).hex()
        head = (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="file"; filename="{p.name}"\r\n'
            "Content-Type: application/octet-stream\r\n\r\n"
        ).encode()
        body = head + p.read_bytes() + f"\r\n--{boundary}--\r\n".encode()
        res = self.request("POST", "/api/agent/v1/media", raw=body,
                           content_type=f"multipart/form-data; boundary={boundary}")
        items = (res or {}).get("items", []) if isinstance(res, dict) else []
        if not items:
            raise ZbError(0, "上传成功但响应里没有 items，请检查后端版本")
        return items[0]

    def raw(self, method: str, path: str, payload=None):
        """逃生舱：仍受 key 的 scopes 限制，不提供任意 SQL。"""
        return self.request(method.upper(), path, payload)


__all__ = ["ZbClient", "ZbError", "DEFAULT_BASE_URL", "config_path", "TIMEOUT"]
