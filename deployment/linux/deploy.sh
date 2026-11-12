#!/usr/bin/env bash
# =====================================================================
# ZZTY CMS Linux 部署脚本（在目标服务器上以 root 执行，非 Windows 本机）
#
#   sudo ./deploy.sh /path/to/zzty-repo
#   # 前端已在别处构建好、只上传产物时：
#   sudo SKIP_FRONTEND_BUILD=1 ./deploy.sh /path/to/zzty-repo
#
# 幂等：不覆盖已有 /opt/zzty/etc/*.env、不覆盖已有 cms.db；重复执行只更新二进制与静态产物。
# 注意：*.sh / *.conf / *.service 必须是 LF 换行（仓库 .gitattributes 已声明 *.sh eol=lf）。
#      从 Windows 直接 scp 上来若带了 CRLF，先跑：sed -i 's/\r$//' deployment/linux/*.sh
# =====================================================================
set -euo pipefail

SRC=${1:-$(pwd)}
APP=/opt/zzty
SKIP_FRONTEND_BUILD=${SKIP_FRONTEND_BUILD:-0}

[ "$(id -u)" -eq 0 ] || { echo "请用 root 执行（sudo）" >&2; exit 1; }
[ -d "$SRC/rust/server/src" ] || { echo "源码目录不对：$SRC" >&2; exit 1; }

for cmd in cargo node npm python3 sqlite3 curl; do
    command -v "$cmd" >/dev/null 2>&1 || { echo "缺少 $cmd，请先安装" >&2; exit 1; }
done

echo "==> [1/6] 建用户与目录"
id -u zzty >/dev/null 2>&1 || useradd --system --home "$APP" --shell /usr/sbin/nologin zzty
install -d -o zzty -g zzty -m 0755 \
    "$APP/bin" "$APP/etc" "$APP/admin/dist" "$APP/server" \
    "$APP/server/webdist" "$APP/server/h5dist" "$APP/server/content" \
    "$APP/server/uploads" "$APP/server/thumbs" "$APP/zzmcp" "$APP/schema_dict" \
    "$APP/.cache/zztycli" "$APP/backups"

echo "==> [2/6] 编译后台前端 SPA"
if [ "$SKIP_FRONTEND_BUILD" = "1" ]; then
    [ -f "$SRC/rust/admin/dist/index.html" ] || { echo "SKIP_FRONTEND_BUILD=1 但 admin/dist 不存在" >&2; exit 1; }
else
    ( cd "$SRC/rust/admin" && npm install --no-audit --no-fund && npm run build )
fi

echo "==> [3/6] 编译 Rust 后端"
( cd "$SRC/rust/server" && cargo build --release )

echo "==> [4/6] 安装产物"
install -m 0755 -o root -g root "$SRC/rust/server/target/release/cms-server" "$APP/bin/cms-server"
cp -a "$SRC/rust/admin/dist/."        "$APP/admin/dist/"
cp -a "$SRC/rust/server/webdist/."    "$APP/server/webdist/"
cp -a "$SRC/rust/server/h5dist/."     "$APP/server/h5dist/"
[ -d "$SRC/rust/server/content" ] && cp -a "$SRC/rust/server/content/." "$APP/server/content/"
# tar 管道排除 __pycache__，避免把 Windows 下生成的 .pyc 带上服务器
tar -C "$SRC/rust/zzmcp" --exclude='__pycache__' --exclude='*.pyc' -cf - . \
    | tar -C "$APP/zzmcp" -xf -
# 全库中文注释数据字典（comments_data.py + apply_comments.py）
tar -C "$SRC/rust/server/schema_dict" --exclude='__pycache__' --exclude='*.pyc' -cf - . \
    | tar -C "$APP/schema_dict" -xf -
install -m 0755 "$(dirname "$0")/zzmcp-remote.sh" "$APP/bin/zzmcp-remote.sh"
install -m 0755 "$(dirname "$0")/backup.sh"        "$APP/bin/backup.sh"
# Windows 直接拷贝过来的脚本可能带 CRLF，统一去掉（bash 会报 \r: command not found）
sed -i 's/\r$//' "$APP/bin/zzmcp-remote.sh" "$APP/bin/backup.sh" \
    "$APP/schema_dict/apply_comments.py" "$APP/schema_dict/comments_data.py"
chown -R zzty:zzty "$APP"

echo "==> [5/6] 配置（不覆盖已有值）"
if [ ! -f "$APP/etc/zzty.env" ]; then
    cp "$(dirname "$0")/zzty.env.example" "$APP/etc/zzty.env"
    chmod 0600 "$APP/etc/zzty.env"
    echo "!! 已生成 $APP/etc/zzty.env，请先填 JWT_SECRET / CMS_ADMIN_PASSWORD /"
    echo "   ZZTY_ADMIN_TOKEN / PUBLIC_BASE_URL / 域名，再重新执行本脚本。"
    exit 1
fi
if [ ! -f "$APP/etc/zzmcp.env" ]; then
    cp "$(dirname "$0")/zzmcp.env.example" "$APP/etc/zzmcp.env"
    chmod 0600 "$APP/etc/zzmcp.env"
    echo "!! 已生成 $APP/etc/zzmcp.env，请把 ZZTY_ADMIN_TOKEN 改成与 zzty.env 一致。"
fi
chmod 0600 "$APP/etc/zzty.env" "$APP/etc/zzmcp.env"
if grep -q '__CHANGE_ME__' "$APP/etc/zzty.env"; then
    echo "!! zzty.env 里还有 __CHANGE_ME__，production 模式会拒绝启动。改完再执行。" >&2
    exit 1
fi
if [ ! -f "$APP/server/cms.db" ]; then
    echo "** 首次部署：cms.db 不存在，服务会 bootstrap 空库。"
    echo "** 需要迁移现有数据时，请在启动前把 Windows 的 cms.db 放到 $APP/server/ 并 chown zzty:zzty。"
fi

echo "==> [6/6] systemd + 启动 + 健康检查"
install -m 0644 "$(dirname "$0")/zzty-cms.service" /etc/systemd/system/zzty-cms.service
systemctl daemon-reload
systemctl enable --now zzty-cms
for i in $(seq 1 20); do
    if curl -fsS http://127.0.0.1:8088/zb/api/v2/health >/dev/null 2>&1; then break; fi
    sleep 1
done
curl -fsS http://127.0.0.1:8088/zb/api/v2/health || {
    echo "健康检查失败，看日志：journalctl -u zzty-cms -n 100 --no-pager" >&2
    exit 1
}
# 全库中文注释同步到 SQLite（幂等；结构不一致时只告警，不阻断部署）
if python3 "$APP/schema_dict/apply_comments.py" --db "$APP/server/cms.db" --no-sql --no-html; then
    echo "中文注释已同步（schema_comment 表）"
else
    echo "** 中文注释未同步：实库表/列与 comments_data.py 不一致，请补齐字典后重跑 apply_comments.py" >&2
fi
echo ""
echo "OK: 后端已在 127.0.0.1:8088 运行。"
echo "下一步：把 nginx.zzty.conf 放到 /etc/nginx/sites-available/zzty，改域名与证书后 nginx -t && systemctl reload nginx。"
echo "后台：https://your.domain.com/zzty/overview   官网：/site/   H5：/H5/"
