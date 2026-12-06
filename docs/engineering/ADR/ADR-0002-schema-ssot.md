# ADR-0002：字段与业务域清单以数据库元数据为唯一真源

状态：Accepted / Implemented（R3，2026-11-13）。完整论证与实施记录见 git 历史旧版本。

## 决策
`content_types`（业务域）+ `field_def`（字段）是运行时唯一真源。Rust 的 `KINDS`、
`SELECT_COLS`、`TABLES` 只能是启动时生成的派生缓存，不得手写新业务域常量。
新增域走元数据行，不改代码；`/schema` 输出带版本号与失效策略。权限码生成到
`permissions.generated.ts`，`permissions.ts` 只做 re-export，CI 比对集合与 hash。

## 为什么这段不能自动化
"哪个事实应被当成真源"是架构判断，机器无法从代码推导。可强制的部分（字段枚举、
虚拟域不落 `content_types`）已写进 `scripts/verify_agent_contracts.py`；这里只保留
不可自动化的取舍理由，避免后来者再加一套常量。

## 已知遗留（不在本 ADR 范围）
角色→权限矩阵仍是手写镜像；`asset` 作为内部域由 `enabled=0` 建模，客户端不得补洞硬编码。
