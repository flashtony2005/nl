# State Map — 状态定义、转换、持久化与恢复

> 五张系统地图之一（§2.2）。完整分析见 `02_P2_DATA_MODEL.md` §4。

## 内容发布态（当前无状态机约束）

```mermaid
stateDiagram-v2
  [*] --> draft: AI/CLI 发布（默认）
  [*] --> published: v2 upsert 未传 status（当前默认）
  draft --> published: 显式 status=published
  published --> draft: 显式 status=draft
  draft --> [*]: 删除（无软删）
  published --> [*]: 删除（无软删）
  note right of draft
    status 是自由 TEXT，无 CHECK 约束
    无审批流、无版本历史、无发布时间校验
  end note
```

🔴 **语义冲突**：`zzcli/zzmcp` 默认 `draft`（安全），`store.rs:702-705` 在 `status` 为空时回落 `published`（直接可见）。同一个「不传 status」在两个入口得到相反结果。P4 必须统一为 `draft` 并在 `WritePlan` 里显式声明，且此变更属**业务语义变更**，按 §7 需单独提出需求与决策记录，不得夹带在纯重构里。

## 状态清单

| 状态 | 存储 | 取值 | 转换触发 | 持久化 | 恢复能力 |
| --- | --- | --- | --- | --- | --- |
| 内容发布态 | `articles.status` | `draft` / `published`（实库仅这两种） | upsert / 网关 UPDATE | 单列覆盖写 | ❌ 无历史版本 |
| 首页露出 | `articles.is_home` + `home_slot` | 0/1 + 编码 | upsert / 后台 | 列 | 实库均为 0/空 |
| 模板配置 | `site_settings.web_home_template` | JSON | POST `/site_template` | **覆盖式** | ❌ 无版本、无回滚（§2.7 不达标） |
| 站点主题 | `site_settings.theme/template/...` | JSON / 字符串 | 后台设置 | 覆盖式 | ❌ 同上 |
| API Key 生命周期 | `api_keys.revoked_at` / `expires_at` / `last_used_*` | 空串=有效 | create / revoke / rotate / 过期 | 行级更新 | ✅ 可重新签发；历史不可追 |
| 登录锁定 | `login_locks.fails` / `locked_until` | 0-5 / ISO 时间 | 登录失败/成功 | UPSERT 原子 | ✅ 重启可恢复 |
| 会话失效 | `users.token_version` | 整数递增 | 改密 / 踢下线 | UPDATE +1 | ✅ 多实例一致 |
| 首次改密 | `users.must_change_password` | 0/1 | 登录 / 改密 | UPDATE | ✅ |
| 账号启停 | `users.status` / `wx_users.status` | 1/0 | 后台 | UPDATE | ✅ 逐请求回查，即时生效 |
| 迁移版本 | `_migrations.version` | 35 个版本号 | 启动 bootstrap | 只增 | ✅ 可追溯 |
| 注释字典 | `schema_comment` | 222 条 | `apply_comments.py` | 幂等 upsert | ✅ 可由 `comments_data.py` 全量重建 |
| 审批态（遗留） | `approvals`（表不存在） | — | `resources.rs` 裁决链 | — | ❌ 链路断裂（C1） |

## 异常与恢复路径对照（§2.6 / A05）

| 故障场景 | 当前行为 | 能否恢复 |
| --- | --- | --- |
| `store::upsert` 第 4 步失败 | 前 3 步已提交，分类被删、附件未更新 | ❌ 需人工修数据；无补偿 |
| 服务重启 | JWT 未配 `JWT_SECRET` 时用进程随机密钥 → 全部会话失效 | ⚠️ 重新登录可恢复，但生产必须配 `JWT_SECRET` |
| 误改官网模板 | `web_home_template` 直接覆盖 | ❌ 只能凭记忆改回 |
| 误删内容 | 物理 DELETE，无软删/回收站 | ❌ 只能从备份恢复（`backup.sh` 模板尚未实跑演练） |
| 登录被爆破锁定 | 15 分钟后自动解锁 | ✅ |
| 数据库损坏 | `cms.db` 单文件 + WAL | ⚠️ `deployment/linux/backup.sh` 提供 `sqlite3 .backup`，但**恢复演练未做** |

## 优先级

P4 前必须补齐的恢复能力：① 写入事务（D1）；② 模板配置版本化（D5）；③ 一次真实备份恢复演练。其余状态项可在后续增量中处理。
