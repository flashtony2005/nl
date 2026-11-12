# 发布规范（zzty 落地版）

> 上位规范：`REFACTORING_STANDARD.md` §2.9 / §4 P7 / §6 A09。当前状态：Linux 模板已备，**未在真实主机实跑**。

## 1. 发布物清单

| 产物 | 来源 | 目标位置 |
| --- | --- | --- |
| `cms-server` 二进制 | `cargo build --release`（用户本机） | `/opt/zzty/bin/cms-server` |
| 后台 SPA | `npm run build` → `rust/admin/dist/` | `/opt/zzty/admin/dist/` |
| 官网 / H5 | 手写产物 `server/webdist` / `h5dist` | `/opt/zzty/server/webdist` `/h5dist` |
| 小程序 UI 资源 | `server/content/` | `/opt/zzty/server/content/` |
| AI 工具链 | `rust/zzmcp/` | `/opt/zzty/zzmcp/` |
| 中文注释字典 | `rust/server/schema_dict/` | `/opt/zzty/schema_dict/`（部署后自动同步） |
| 配置 | `deployment/linux/zzty.env.example` | `/opt/zzty/etc/zzty.env`（0600） |

## 2. 发布步骤（Linux，模板见 `deployment/linux/deploy.sh`）

1. `sudo ./deploy.sh <源码根>`：建用户与目录 → 构建前端 → 编译 Rust → 安装产物 → 生成 `.env`（首次会停下要求填密钥）→ 再跑一次 → 装 systemd → 启动 → 健康检查 → 同步中文注释。
2. 配置 nginx：`nginx.zzty.conf` 改域名与证书 → `nginx -t` → `reload`。生产**必须 HTTPS**：`X-Admin-Token` / JWT 不得走明文。
3. 生产环境强制项：`CMS_ENV=production` + `JWT_SECRET`（≥32 字节）+ `CMS_ADMIN_PASSWORD` + `ZZTY_ADMIN_TOKEN` + `CORS_ORIGINS` + `PUBLIC_BASE_URL`；不设 `JWT_SECRET` 会直接 panic 拒启动（`auth.rs:92-110`）。
4. **重启服务**：SPA 的 `index.html` 在内存缓存，构建后不重启会加载旧 bundle。
5. 灰度顺序：后台 `/zzty/overview` → 官网 `/site/` → H5 `/H5/` → 小程序（域名切换需单独审批）。
6. 读回验证：随机抽 3 条内容在四端各查一次，比对标题、封面、分类、详情；`curl /healthz` 与 `/zb/api/v2/health`。

## 3. 监控与判定

- 探针：两个 health 端点；`journalctl -u zzty-cms -f` 看日志。
- 审计：`audit_log` 新增行是否包含本次发布后的写操作；控制台无脚本错误、无非预期 4xx。
- 回滚触发条件：任一 health 失败、内容读回不一致、`capture_baseline.py --compare` 出现非预期差异、审计断流。

## 4. 回滚

```
停止新版本 → 恢复上一版二进制与静态产物 → 如有 schema 变更先执行反向 SQL
  → 用备份恢复 cms.db（sqlite3 .backup 生成的快照）→ 启动 → 双探针 + 数据读回
```

- 回滚步骤必须在生产发布**前**在目标主机演练一次（当前未做，A09 不通过）。
- 发布记录包含：版本号、提交 hash、迁移号、备份路径、验收人、差异报告、回滚结果。
- 禁止 `git reset --hard` 处理未跟踪资产；用 `git revert`（R0 完成后才具备此能力）。

## 5. 当前缺口（A09 不通过的原因）

| 缺口 | 证据 | 补齐任务 |
| --- | --- | --- |
| `rust/` 未纳入 git | `git ls-files rust = 0` | **R0** |
| 部署模板未在 Linux 实跑 | 模板本轮仅做 `bash -n` / JSON / LF 校验 | R1 |
| 备份恢复演练未做 | `backup.sh` 只有脚本 | R1 |
| `cargo test` 未执行 | 需用户本机环境 | P6 |
| 无发布记录模板 | — | P7 补齐 |
