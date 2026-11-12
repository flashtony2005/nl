# 迁移规范（zzty 落地版）

> 上位规范：`REFACTORING_STANDARD.md` §2.7 / §2.8 / §2.9 / §4 P5。

## 1. 现有迁移机制（源码事实）

- 迁移是 `rust/server/src/db.rs:35-41` 的**编译期静态数组** `MIGRATIONS: &[Migration]`；`Migration { version, name, lenient, sqls }`。
- 启动时 `db::bootstrap` 比对 `_migrations` 表，只执行未记录版本；`lenient=true` 表示单条 SQL 失败被忽略（用于旧库补列），`false` 失败即 panic。
- `rust/server/migrations/*.sql` 目录是**历史归档，不会被自动执行**（实测 3 个旧 SQL 文件，与 `_migrations` 35 条版本不对应）。新增迁移必须改 `db.rs` 并重新编译后端。
- 当前最新版本号 `0035_articles_list_order`。新增从 `0036` 起。

## 2. 迁移前（强制）

1. 备份：`sqlite3 cms.db ".backup backups/cms.before_<version>_<时间戳>.db"`。**WAL 模式下禁止直接 `cp cms.db`**（会漏 `-wal`）。本轮示范：`rust/server/backups/cms.db.before_comments_20261112_164617.db`（3,153,920 bytes）。
2. 采集前基线：`python docs/engineering/baseline/capture_baseline.py`，保存 `schema_snapshot.json` 与 `api_snapshot.json`。
3. 只读对账：孤儿 `article_category` / `attachment`、非法 `status`、`ext_json` 残留分类键（R1 建立脚本）。
4. 写清回退 SQL 或明确「不可反向」的补偿方案；**没有回退方案不得执行**。

## 3. 迁移编写规则

- 一律 `CREATE TABLE IF NOT EXISTS` / `CREATE INDEX IF NOT EXISTS` / `ALTER … ADD COLUMN` 且幂等；禁止 `DROP TABLE` / 改列类型 / 删列（除非单独 ADR 批准）。
- 新增列必须有默认值，并**同步** `rust/server/schema_dict/comments_data.py` 的中文注释；`apply_comments.py --verify` 强制 100% 覆盖，否则 CI 失败。
- 新增业务域走 `content_types` 元数据，不改代码常量（`ADR-0002`）。
- 一条迁移只做一件事；`name` 用可检索的英文短语。
- 禁止在迁移里写业务数据修补逻辑与硬编码租户值以外的环境假设。

## 4. 执行与验证顺序

```
停服（或确认单写者） → 备份 → 部署新二进制 → 启动并自动迁移
  → /healthz 与 /zb/api/v2/health 双探针
  → 行数 + 内容 hash 对比（56 条内容、53 分类关联、51 附件、1747 审计不丢）
  → capture_baseline.py 重采 + --compare（0 非预期差异）
  → 官网 / H5 / 后台 / 小程序四端读回抽样
  → 归档迁移号、备份路径、差异报告
```

## 5. 回退

- 二进制回退到上一版本；若迁移新增了列/表且旧二进制不依赖它们，可保留（只增兼容）。
- 若必须反向，执行预先写好的反向 SQL，并**先在临时库用备份演练一次**。
- 数据回退用备份文件整体恢复，禁止手工逐行改。
- 回滚后必须重跑双探针 + 数据读回，确认与迁移前一致。

## 6. 本项目已知迁移风险

- `sea-orm` 使用 `runtime-tokio-native-tls`，Linux 编译需 `libssl-dev`；换 rustls 属独立变更。
- `Turso` 远端后端的跨语句事务能力**待验证**，与 `ADR-0003` 的事务方案相关。
- `vite build` 后 `index.html` 在内存缓存，**必须重启 cms-server**，否则加载旧 bundle。
