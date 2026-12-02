#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
本地 HTTPS 反向代理：8443(https) -> 127.0.0.1:8088(http)

目的：微信小程序基础库 >=3.8.7 的 image 组件硬性拒绝 HTTP 图片，
勾「不校验合法域名」也无效。develop 环境把 DEV_HOST 指向本代理，
让 v2 接口与图片都走 HTTPS，从而消除裂图；线上 PROD_HOST 本就是合法
HTTPS，不受影响。

纯 Python 标准库实现，无第三方依赖。
用法： python https_proxy.py [listen_port] [upstream_port]
"""
import http.server
import socketserver
import ssl
import sys
import urllib.request
import urllib.error

LISTEN_PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8443
UPSTREAM_PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8088
UPSTREAM = f"http://127.0.0.1:{UPSTREAM_PORT}"

# 不走系统代理（本机 v2rayN 可能劫持代理到死端口）
OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))

HOP_BY_HOP = {
    'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization',
    'te', 'trailers', 'transfer-encoding', 'upgrade', 'content-length',
}


class ProxyHandler(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, fmt, *args):
        # 静默：避免刷屏；需要调试时把下面这行注释打开
        # super().log_message(fmt, *args)
        pass

    def _proxy(self):
        length = int(self.headers.get('Content-Length') or 0)
        body = self.rfile.read(length) if length else None
        url = UPSTREAM + self.path
        req = urllib.request.Request(url, data=body, method=self.command)
        for key, value in self.headers.items():
            if key.lower() in HOP_BY_HOP or key.lower() == 'host':
                continue
            req.add_header(key, value)
        try:
            resp = OPENER.open(req, timeout=30)
            status, payload, headers = resp.status, resp.read(), resp.headers
        except urllib.error.HTTPError as e:
            status, payload, headers = e.code, e.read(), e.headers
        except Exception as e:
            payload = f"proxy error: {e}".encode('utf-8')
            self.send_response(502)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.send_header('Content-Length', str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return

        self.send_response(status)
        for key, value in headers.items():
            if key.lower() in HOP_BY_HOP:
                continue
            self.send_header(key, value)
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(payload)

    do_GET = _proxy
    do_POST = _proxy
    do_PUT = _proxy
    do_DELETE = _proxy
    do_PATCH = _proxy
    do_HEAD = _proxy
    do_OPTIONS = _proxy


class ThreadingServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == '__main__':
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    context.load_cert_chain(
        os.path.join(here, 'cert.pem'),
        os.path.join(here, 'key.pem'),
    )
    with ThreadingServer(('0.0.0.0', LISTEN_PORT), ProxyHandler) as httpd:
        httpd.socket = context.wrap_socket(httpd.socket, server_side=True)
        print(f'HTTPS proxy listening on https://127.0.0.1:{LISTEN_PORT} -> {UPSTREAM}', flush=True)
        httpd.serve_forever()
