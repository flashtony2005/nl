#!/usr/bin/env bash
# =====================================================================
# SQLite 在线备份（WAL 模式下不要用 cp，会拿到不一致的快照）
# 部署：/opt/zzty/bin/backup.sh
# 定时：sudo crontab -e  →  15 3 * * * /opt/zzty/bin/backup.sh >> /var/log/zzty-backup.log 2>&1
# 恢复演练至少做一次：把某个备份拷到临时目录，用 sqlite3 打开执行
#   PRAGMA integrity_check; SELECT count(*) FROM articles;
# =====================================================================
set -euo pipefail

DB=/opt/zzty/server/cms.db
OUT=/opt/zzty/backups
KEEP_DAYS=14

command -v sqlite3 >/dev/null 2>&1 || { echo "缺少 sqlite3（apt install sqlite3）" >&2; exit 1; }
[ -f "$DB" ] || { echo "数据库不存在：$DB" >&2; exit 1; }
install -d -o zzty -g zzty -m 0755 "$OUT"

TS=$(date +%Y%m%d-%H%M%S)
TMP="$OUT/.cms-$TS.db.tmp"
sqlite3 "$DB" ".backup '$TMP'"
CHECK=$(sqlite3 "$TMP" "PRAGMA integrity_check;")
if [ "$CHECK" != "ok" ]; then
    echo "备份完整性校验失败（$CHECK），保留 $TMP 供排查" >&2
    exit 1
fi
gzip -f "$TMP"
mv "$TMP.gz" "$OUT/cms-$TS.db.gz"
find "$OUT" -maxdepth 1 -type f -name 'cms-*.db.gz' -mtime +"$KEEP_DAYS" -delete
echo "$(date -Is) backup ok: $OUT/cms-$TS.db.gz ($(du -h "$OUT/cms-$TS.db.gz" | cut -f1))"
