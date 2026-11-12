# R1 任务交付报告：契约测试 + 只读对账 + 备份恢复演练

> 对应《项目重构工程标准 V1.0》§2.11 / §2.12 / §5.3 / §7，路线图 R1
> 执行日期：2026-11-12　前置：R0 已完成（tag `refactor-baseline-20261112` → `8541e97`）
> 结论：**护栏建设完成并实跑通过；路线图 R1 验收项「0 孤儿」未达成（基线既有 2 条），已如实登记、未擅自清理。**

---

## 任务目标

在**不碰 `src/`、不写业务数据**的前提下，建立三道可复跑护栏，使后续 R2–R6 每个增量都能证明「行为等价 + 数据一致 + 可恢复」：

1. 契约测试：`/zb/api/v2` 与 `contracts/v2.yaml` 的实现侧硬断言；
2. 只读对账：接口输出 ↔ `cms.db` 权威数据 ↔ 契约文档 ↔ 三端配置；
3. 备份恢复演练：一致快照 → 影子恢复 → 模拟故障 → 补偿恢复。

## 现状与问题

R0 之前没有任何自动化契约/数据/恢复验证；P0 的 12 端点快照只做摘要对比，无法发现字段级契约违约、引用完整性问题或备份不可用。P3 报告已指出 `store::upsert` 写无事务、字段清单多处重复、模板覆盖式无版本，但缺少「改动前后是否等价」的判定工具。

## 源码证据 / 运行证据

| 结论 | 证据 |
| --- | --- |
| 契约权威文件存在且可机器解析 | `contracts/v2.yaml` 的 `kinds:`（12 项）、`response.success {ok:true,data}`、`list_query.status`、`unknown_zb_api: 404 JSON`、`empty_value: 不输出键` |
| 业务域真源在 Rust 常量 | `rust/server/src/zzty/store.rs:29` `pub const KINDS: &[&str] = &[...]`（12 项） |
| 模板真源在 DB | `rust/server/src/zzty/mod.rs` 的 `/site_template`；实测 `GET /site_template` 与 `site_settings.web_home_template` JSON 完全相等 |
| 三端取数基址 | `rust/server/webdist/core.js:91`、`rust/server/h5dist/core.js:12` 均为 `var V2 = origin + "/zb/api/v2"`；`zzty-mini/config/config.js:6` `DEV_HOST='http://127.0.0.1:8099/'`，`:13` `v2:'zb/api/v2'` |
| 备份必须走 `backup()` 而非 cp | 源库 `cms.db` 3,153,920 bytes，存在 WAL 机制；本次演练 `walPresent` 见 `backup_drill_report.json` |
| 实测响应形状 | 成功 `{ok:true,data}`，失败 `{ok:false,error}`（如 `GET /zb/api/v2/no_such_kind` → `400 {"error":"未知业务域","ok":false}`；`GET /zb/api/web/legacy` → `404 {"error":"接口不存在","ok":false}`） |
| 权威数据量 | `SELECT count(*) FROM articles` = **56**；`schema_comment` 18 表 / 204 列 / 222 条注释全覆盖 |

## 目标设计

引用 `ADR-0001`（R0 之后才能建护栏）、`06_REFACTOR_ROADMAP.md` R1 行。三条原则：

- **FAIL 与 DRIFT 分离**：实现违反契约 → `FAIL` 阻断；契约文档与实现不一致、或契约未定义 → `DRIFT` 只记录，因为修正它可能改变业务语义，须走单独 ADR（§7）。
- **禁止弱化断言**：数据差异一律如实输出；「已授权的历史例外」用显式 `known_issues.json` 白名单降级为 `KNOWN`，而不是从脚本里删掉检查（§5.2-10）。
- **严格只读**：SQLite `file:...?mode=ro` + `PRAGMA query_only=ON`；HTTP 仅 GET；演练写入只发生在系统临时目录的影子库。

## 修改范围（精确到文件）

| 文件 | 类型 | 说明 |
| --- | --- | --- |
| `docs/engineering/baseline/contract_test.py` | 新增 | 100 项契约断言 |
| `docs/engineering/baseline/reconcile_readonly.py` | 新增 | 58 项只读对账 + 基线例外机制 |
| `docs/engineering/baseline/backup_restore_drill.py` | 新增 | 12 步备份/恢复演练 |
| `docs/engineering/baseline/run_r1.py` | 新增 | 统一入口，供 R2–R6 复用 |
| `docs/engineering/baseline/known_issues.json` | 新增 | 基线既有差异声明（入版本控制） |
| `docs/engineering/08_R1_REPORT.md` | 新增 | 本报告 |
| `.gitignore` | 修改 | 排除 4 个含时间戳的运行产物 |
| `docs/engineering/06_REFACTOR_ROADMAP.md` | 修改 | R0/R1 状态回填 |
| `docs/engineering/05_ACCEPTANCE_PRECHECK.md` | 修改 | A05/A06/A08/A09 复评 |

**业务源码 `rust/server/src/`、`rust/admin/src/`、`webdist/`、`h5dist/`、`zzty-mini/`：0 个文件修改。**
运行产物 `*_report.json` / `r1_run_summary.json` 不入库（`.gitignore`），避免时间戳噪声。

## 数据影响

- 生产 `cms.db`：**零写入**。演练前后 `sha256` 均为 `40caef66f052f95d…`（3,153,920 bytes），`backup_restore_drill.py::B012` 强制断言。
- 演练中唯一的数据变更发生在临时影子库 `restored.db`：`DELETE FROM articles WHERE kind='course'`（56 → 53），随后由快照 `backup()` 完全复原（B010 逐表 0 差异），临时目录自动清理。
- 无需迁移、无需改变任何表结构。

## 接口影响

无。全部为只读 GET；没有新增/修改任何后端路由或响应字段。

## 业务语义影响

**无**。发现的 6 项偏差（3 契约漂移 + 2 SSOT 漂移 + 1 历史孤儿）全部**只记录不修改**，按 §7 不得夹带业务规则变更。

## 实施内容

### R1-a 契约测试（`contract_test.py`）

从 `contracts/v2.yaml` 逐行解析 `kinds:` 块（不用第三方 YAML 库），覆盖 6 组：信封与健康 / 12 个业务域列表（状态码、数组、kind、title+status、无 `zzXX` 遗留字段、状态枚举）/ 查询语义（limit、默认只 published、`status=draft/published`、`all=1`、幂等）/ 字典·分类·Schema·模板·总览 / 错误契约（未知 kind 400、旧编号 `zzah` 400、legacy 404）/ 契约漂移。

> 实现中修正过一次自身缺陷：初版正则贪婪匹配把 `endpoints`/`retired` 的列表项也当成 kinds（46 项），已改为只取 `kinds:` 块内连续行，并给 URL 加 `quote()` 编码保护。修正后 12 项。

### R1-b 只读对账（`reconcile_readonly.py`）

- **API ↔ DB**：12 个域逐一比对 `?all=1` 条数、**`_articleId` 集合与 `articles.id` 集合**、默认列表条数与 published 行数；
- **状态**：`status` 白名单 + 空值；
- **孤儿**：6 组引用完整性（`article_category` 两向、`attachment.owner_id`、`article_relation` 两向、`category.parent_id`）；
- **SSOT**：运行时 kinds == 契约 == `store.rs::KINDS`；`content_types` / `field_def` 覆盖；`site_template` == `web_home_template`；`schema_comment` 覆盖率；
- **三端基址**：官网 / H5 / 小程序的 `/zb/api/v2` 前缀与 DEV_HOST 端口。

提供 `--write-baseline` / `--baseline`：严格模式暴露全部差异，带基线模式只阻断**新增**差异。

### R1-c 备份恢复演练（`backup_restore_drill.py`）

`cms.db(mode=ro)` → `backup()` → `snapshot.db` → `backup()` → `restored.db`，每步做 `PRAGMA integrity_check`、`foreign_key_check`、18 张表逐表行数 + 内容摘要比对；随后在影子库制造故障（`DELETE course`）并从快照补偿恢复，验证完全复原；最后断言生产库字节摘要未变。

## 测试命令

```bash
python docs/engineering/baseline/contract_test.py
python docs/engineering/baseline/reconcile_readonly.py
python docs/engineering/baseline/reconcile_readonly.py --write-baseline docs/engineering/baseline/known_issues.json
python docs/engineering/baseline/reconcile_readonly.py --baseline docs/engineering/baseline/known_issues.json
python docs/engineering/baseline/backup_restore_drill.py
python docs/engineering/baseline/run_r1.py
python docs/engineering/baseline/capture_baseline.py --compare <R0 快照> <R1 快照>
```

## 测试结果（原始输出摘要）

```
契约测试：100 项 → PASS 97 / DRIFT 3 / FAIL 0  → PASS      exit=0
只读对账（严格）：58 项 → PASS 55 / KNOWN 0 / DRIFT 2 / FAIL 1 → FAIL   exit=1
只读对账（基线）：58 项 → PASS 55 / KNOWN 1 / DRIFT 2 / FAIL 0 → PASS   exit=0
演练：12 步 → PASS 12 / FAIL 0 → PASS                       exit=0
R1 护栏总判定：PASS
```

演练关键步：

```
B002 源库基线            56 条
B003 生成一致快照        3153920 bytes sha256=332477dd9c4d28a1
B005 快照逐表对账        0 处差异
B006 恢复到影子路径      0 处差异 / articles=56
B009 模拟故障（仅影子库） 56 -> 53
B010 故障后补偿恢复      0 处差异 / articles=56
B012 生产库零写入        40caef66f052f95d -> 40caef66f052f95d
```

行为等价复验：R1 前后 `cms.db` sha256 一致；`capture_baseline.py` 的 12 个只读端点规范化摘要 **0 差异**，HTTP 200 = 12/12（见「R1 前后对账」小节）。

### 发现的差异（全部如实保留，未修改）

| 编号 | 类别 | 事实 | 判定 |
| --- | --- | --- | --- |
| **O003** | 数据孤儿 | `attachment.att_428` / `att_429`，`owner_id='gear_2'`、`legacy_table=zzafImage/zzafVideo`，在 `articles` 中无对应行 | **FAIL（基线既有）**，路线图「0 孤儿」验收项**未达成**；已登记 `known_issues.json`，清理需单独授权 |
| C601 | 契约漂移 | `contracts/v2.yaml` 声明 `unknown_zb_api: 404 JSON`，实测 `/zb/api/v2/not_exist_path` → `400 未知业务域`（`/zb/api/web/**` 确为 404） | DRIFT，需单独 ADR 决定改文档还是改实现 |
| C602 | 契约漂移 | 契约 `empty_value: 不输出键`，实测最终 DTO 有 `cover: null`（**待验证**：契约描述的可能是 `ext_json` 投影层而非最终 DTO） | DRIFT / 待验证 |
| C603 | 契约漂移 | `?status=bad` 契约未定义，实测回落默认 published（3 条） | 观察项 |
| K004 | SSOT 漂移 | `content_types` 只有 11 个 kind，缺 `asset`；`/schema/asset` 仍可取（fieldCount 20） | DRIFT，归属 R3 单一真源 |
| F-port | 配置漂移 | 小程序 `DEV_HOST=8099`，后端实际 8088/5188 | DRIFT，归属 R6 |

严格对账的 0 非法 status、0 空状态、0 其它孤儿、`site_template` 与 DB 一致、注释 100% 覆盖、12 域 `_articleId` 集合逐项相等，均为 PASS。

## 风险与未完成事项

| 编号 | 项 | 处置 |
| --- | --- | --- |
| R1-1 | **「0 孤儿」验收未达成**（2 条 `gear_2` 附件） | 数据修复会改变业务数据，超出 R1 只读边界；需用户授权后单独出 ADR + 迁移脚本 + 回退方案。当前用 `known_issues.json` 保证「不新增孤儿」可监控 |
| R1-2 | 3 项契约漂移、2 项 SSOT/配置漂移 | 均未改代码；C601/C603 涉及接口语义，须单独 ADR；K004 归 R3；F-port 归 R6 |
| R1-3 | `cargo test` 仍未执行 | 本机 MSVC 链接环境限制，保持「待验证」；R2 起每个增量需用户本机执行并回填 |
| R1-4 | 写操作、权限、JWT、审计链路未纳入契约测试 | R1 范围限定只读；写路径测试在 R2（事务）/ R4（审计）补 |
| R1-5 | 演练在 Windows 本机 temp 目录完成，未在真实 Linux 主机复跑 | `deployment/linux/` 仍需目标主机验证；脚本本身零第三方依赖、纯 stdlib，可直接在 Linux 跑 |
| R1-6 | Linux 部署脚本换行受 `.gitattributes` 的 `*.sh eol=lf` 保护 | 已确认，无需改动 |

## 回滚方式

- 删除护栏脚本即可回到 R0 状态（不影响运行态）：`git revert <R1 脚本提交>`，工作区不残留任何业务改动。
- 回到 R0 基线：`git checkout refactor-baseline-20261112`（或 `git diff refactor-baseline-20261112 HEAD` 查看 R1 全部变更）。
- 数据侧无需回滚：生产库字节摘要未变；若将来授权清理孤儿，必须先跑 `backup_restore_drill.py` 生成快照并保留 14 天。

---

## 下一步建议

R2（事务边界，`ADR-0003` 第 1 步）可启动，前置已满足：R0 可回滚、R1 三道护栏可复跑。建议 R2 的验收命令固定为：

```bash
python docs/engineering/baseline/run_r1.py
python docs/engineering/baseline/capture_baseline.py --compare <R0 快照> <R2 快照>
cargo test          # 用户本机执行
```

R1-1 的孤儿清理建议与 R2 分开提交（数据变更与代码变更分离），或先出一条独立 ADR。
