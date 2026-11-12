#!/usr/bin/env bash
# =====================================================================
# SSH stdio MCP wrapper —— 让本机 AI 客户端把 zzmcp.py 跑在 Linux 服务器上。
#
# 本机 MCP 配置：command="ssh",
#   args=["-T", "-o", "BatchMode=yes", "zzty@your.domain.com", "/opt/zzty/bin/zzmcp-remote.sh"]
#
# 为什么需要这层 wrapper：
#   1) MCP 客户端配置里的 env 只作用于本机启动的 ssh 进程，不会传到远端 python；
#   2) ssh 非交互执行时 stdout 必须绝对干净 —— 任何 echo / MOTD / .bashrc 输出
#      都会混进 JSON-RPC 行协议，导致客户端解析失败。所以本脚本不打印任何东西，
#      凭据从文件读，最后 exec 直接把 stdin/stdout 交给 python。
#
# 前置检查（在服务器本机执行）：
#   ssh -T zzty@localhost /opt/zzty/bin/zzmcp-remote.sh </dev/null | head -1
#   正常应无任何输出；有 banner/MOTD 就先清掉 ~/.bashrc 里非交互时的 echo。
# =====================================================================
set -euo pipefail

ENV_FILE=/opt/zzty/etc/zzmcp.env
if [ ! -r "$ENV_FILE" ]; then
    # 只写 stderr，不污染 stdout 的 MCP 协议流
    echo "zzmcp-remote: missing $ENV_FILE" >&2
    exit 1
fi

set -a
# shellcheck disable=SC1090
. "$ENV_FILE"
set +a

exec python3 /opt/zzty/zzmcp/zzmcp.py
