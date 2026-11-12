# 字段语义化映射与小程重构对照

> 决策日期：2026-11-09 16:45 / 16:46
> 用户定调：**字段按语义设计，不要「表名 + 001」这种编号设计；小程序到时重构做对应。**
> 执行脚本：`scripts/clean_import_articles.py`　机器可读映射：`data/field_mapping.json`
> **业务表含义与数据实况**（导入边界、哪些表是什么、数据真假）：`MYSQL_BUSINESS_TABLES.md`

---

## 1. 三条原则

| 原则 | 说明 |
|---|---|
| **退出编号体系** | `zzah01` / `zzab02` 这类 `表名+序号` 全部退役，改用 `title` / `lat` / `openTime` 这类语义名 |
| **kind 也语义化** | 分类不再叫 `zzah`，改叫 `venue`；`zzaa` → `home_slot`，`file` → `asset` |
| **语义名一处定义、三处复用** | 同一份 `DOMAINS` 元数据同时驱动「列投影 / 值清洗 / 管理台表单」，不写三遍 |

数据量：11 张主表共 **51 行** + 3 行规格 + **51 行业务附件**（`file` 共 150 行，其中 99 行挂 `marker`/`article`/`router`，属导览域，**不导入**）。改字段名的成本几乎为零，越早改越省。

---

## 2. 分类（kind）对照表

| 旧表名 | 新 kind | 中文 | 行数 |
|---|---|---|---|
| `zzaa` | `home_slot` | 首页展示位 | 21 |
| `zzab` | `course` | 课程预约 | 2 |
| `zzac` | `study` | 农场研学 | 1 |
| `zzad` | `teambuilding` | 团建活动 | 3 |
| `zzae` | `buddy` | 找搭子 | 17 |
| `zzaf` | `gear` | 体育用品 | 1 |
| `zzag` | `event` | 赛事活动 | 1 |
| `zzah` | `venue` | 场地 | 2 |
| `zzai` | `company` | 企业简介 | 1 |
| `zzaj` | `construction` | 场地建设 | 1 |
| `zzak` | `tutorial` | 视频号教学 | 1 |
| `file` | `asset` | 附件 | 150 |
| `zzab_spec` | — | 课程规格，内联进 `course.relations.specs` | 3 |
| `zzab_zzah` 等 5 张 | — | 场地关联，内联进 `relations.venues` | 2 |

**旧 kind 已从白名单移除**，`/zb/api/v2/zzah` 现在返回 400，不会出现新旧两套并存。

---

## 3. 通用字段（每个域都有）

| 字段 | 类型 | 说明 | 投影到 articles 列 |
|---|---|---|---|
| `title` | string | 标题 | `title` |
| `summary` | string | 摘要，留空自动从正文截 120 字 | `summary` |
| `content` | rich | 主富文本 | `content` |
| `status` | `published` / `draft` | 发布状态 | `status` |
| `cover` | string | 封面相对路径 | `featured_image` |
| `sortOrder` | number | 排序，**越小越前**（已修正为 ASC） | `sort_order` |
| `gallery` | string[] | 图集，从正文提取 + 封面去重 | `gallery` |
| `lat` / `lng` | number | 数值化坐标，免 `parseFloat` | — |
| `validCoord` | bool | 坐标是否在合法范围 | — |
| `legacyId` | number | 原 MySQL 主键，仅追溯 | — |
| `_v` | number | `ext_json` 结构版本，当前 `2` | — |

> 路径统一为**相对路径**（`Upload/Picture/venue/x.jpg` 或 `zzah/xxx.jpg`），
> 前端统一 `filepath(p) = baseURL + 'api/file/download/' + p` 拼接，不再出现一半带 `/api/file/download/` 前缀一半不带。

---

## 4. 各域字段对照

### 4.1 `home_slot` 首页展示位（21 行）

| 旧列 | 新字段 | 中文 | 类型 |
|---|---|---|---|
| `zzaa01` | `legacyId` | 主键ID | num |
| `zzaa02` | `title` | 标题 | text |
| `zzaa03` | `slotType` + `slotTypeName` | 展示位类型（字典 `sytpsplx`） | dict |
| `zzaa04` | `sortOrder` | 排序 | num |
| `zzaa05` | `cover` | 图片 | img |
| `zzaa06` | `video` | 视频 | img |
| `zzaa07` | `link` | 跳转链接 | url |
| `zzaa08` | `enabled` | 状态 | bool |
| `zzaa09` | `openMode` | 打开方式（image/video/page/tabPage） | text |

`slotType` 实测 11 种，全部命中字典：`01` 轮播图 / `02` 功能菜单 / `03` 赛事招商 / `04` 体育用品 / `05` 真珠体育视频 / `06` 服务入口-左 / `07` 服务入口-右上 / `08` 服务入口右下 / `09` 停车券 / `10` 搭子联系电话 / `11` 视频号教学入口。

### 4.2 `course` 课程预约（2 行）

| 旧列 | 新字段 | 中文 | 类型 |
|---|---|---|---|
| `zzab01` | `legacyId` | 主键ID | num |
| `zzab02` | `category` + `categoryName` | 类型（字典 `kcyylx`） | dict |
| `zzab03` | `classType` + `classTypeName` | 课程类别（字典 `kclb`） | dict |
| `zzab04` | `title` | 课程名称 | text |
| `zzab05` | `ageRange` | 适合年龄 | text |
| `zzab06` | `schedule` | 时间安排 | text |
| `zzab07` | `spec` | 规格 | text |
| `zzab08` | `price` | 价格 | text |
| `zzab09` | `content` | 课程介绍 | rich |
| `zzab10` | `notice` | 注意事项 | rich |
| `zzab11` | `cover` | 图片 | img |
| `zzab12` | `enabled` | 状态 | bool |
| `zzab13` | `phone` | 联系电话 | phone |
| `zzab14` | `hot` | 是否热销 | bool |
| `zzab15` | `sortOrder` | 排序 | num |

### 4.3 `study` 农场研学（1 行）

| 旧列 | 新字段 | 中文 |
|---|---|---|
| `zzac02` | `category` + `categoryName` | 项目分类（字典 `xmfl`） |
| `zzac03` | `title` | 项目主题 |
| `zzac04` / `zzac05` | `lat` / `lng` | 坐标 |
| `zzac06` | `address` | 地址 |
| `zzac07` | `audience` | 适合人群 |
| `zzac08` | `price` | 价格 |
| `zzac09` | `itinerary` | 行程安排 |
| `zzac10` | `highlights` | 亮点介绍 |
| `zzac11` | `safety` | 安全保障 |
| `zzac12` | `cover` | 图片 |
| `zzac13` | `enabled` | 状态 |
| `zzac14` | `phone` | 联系电话 |
| `zzac15` | `sortOrder` | 排序 |

### 4.4 `teambuilding` 团建活动（3 行）

| 旧列 | 新字段 | 中文 |
|---|---|---|
| `zzad02` | `category` + `categoryName` | 套餐分类（字典 `tcfl`） |
| `zzad03` | `title` | 套餐主题 |
| `zzad04` / `zzad05` | `lat` / `lng` | 坐标 |
| `zzad06` | `address` | 地址 |
| `zzad07` | `headcount` | 适合人数 |
| `zzad08` | `duration` | 时长 |
| `zzad09` | `price` | 价格 |
| `zzad10` | `flow` | 流程安排 |
| `zzad11` | `service` | 服务说明 |
| `zzad12` | `notice` | 注意事项 |
| `zzad13` | `cover` | 图片 |
| `zzad14` | `enabled` | 状态 |
| `zzad15` | `phone` | 联系电话 |
| `zzad16` | `sortOrder` | 排序 |

### 4.5 `buddy` 找搭子（17 行）

| 旧列 | 新字段 | 中文 |
|---|---|---|
| `zzae02` | `sportType` + `sportTypeName` | 运动类型（字典 `ydlx`） |
| `zzae03` | `title` | 标题 |
| `zzae04` | `content` | 内容 |
| `zzae05` / `zzae06` | `lat` / `lng` | 坐标 |
| `zzae07` | `address` | 地址 |
| `zzae08` | `startTime` | 活动时间 |
| `zzae09` | `capacity` | 人数 |
| `zzae10` | `level` | 运动水平 |
| `zzae11` | `notice` | 注意事项 |
| `zzae12` | `cover` | 图片 |
| `zzae13` | `enabled` | 状态 |
| `zzae14` | `link` | 跳转链接 |
| `zzae15` | `phone` | 联系电话 |
| `zzae16` | `sortOrder` | 排序 |

### 4.6 `gear` 体育用品（1 行）

| 旧列 | 新字段 | 中文 |
|---|---|---|
| `zzaf02` | `contact` | 联系方式 |
| `zzaf03` | `summary` | 相关介绍 |
| `zzaf04` | `content` | 详情介绍 |
| `zzaf05` | `cover` | 图片 |
| `zzaf06` | `title` | 标题 |
| `zzaf07` | `buyUrl` | 购买链接（原淘宝链接） |

> 源表无状态列，`status` 统一 `published`。

### 4.7 `event` 赛事活动（1 行）

| 旧列 | 新字段 | 中文 |
|---|---|---|
| `zzag02` | `title` | 标题名称 |
| `zzag03` / `zzag04` | `lat` / `lng` | 坐标 |
| `zzag05` | `address` | 地址 |
| `zzag06` | `startDate` | 活动开始日期 |
| `zzag07` | `endDate` | 活动结束日期 |
| `zzag08` | `content` | 详情介绍 |
| `zzag09` | `scoreQuery` | 成绩查询 |
| `zzag10` | `pastHighlights` | 往期精彩 |
| `zzag11` | `cover` | 图片 |
| `zzag12` | `enabled` | 状态 |
| `zzag13` | `phone` | 联系电话 |
| `zzag14` | `sortOrder` | 排序 |

> `startDate` / `endDate` 是 `YYYY-MM-DD`，可直接 `new Date()`。

### 4.8 `venue` 场地（2 行）

| 旧列 | 新字段 | 中文 |
|---|---|---|
| `zzah02` | `title` | 标题 |
| `zzah03` / `zzah04` | `lat` / `lng` | 坐标 |
| `zzah05` | `address` | 地址 |
| `zzah06` | `content` | 内容 |
| `zzah07` | `openTime` | 开放时间 |
| `zzah08` | `intro` | 场地介绍 |
| `zzah09` | `charges` | 收费标准 |
| `zzah10` | `notice` | 注意事项 |
| `zzah11` | `cover` | 图片 |
| `zzah12` | `enabled` | 状态 |
| `zzah13` | `phone` | 联系电话 |
| `zzah14` | `category` + `categoryName` | 类型（字典 `zzah_zzah14` → `xcx_cdyylx`） |
| `zzah15` | `sortOrder` | 排序 |

### 4.9 `company` 企业简介（1 行）

| 旧列 | 新字段 | 中文 |
|---|---|---|
| `zzai02` | `title` | 企业名称 |
| `zzai03` / `zzai04` | `lat` / `lng` | 坐标 |
| `zzai05` | `address` | 地址 |
| `zzai06` | `slogan` | 宣传标语 |
| `zzai07` | `content` | 企业介绍 |
| `zzai08` | `faculty` | 师资力量 |
| `zzai09` | `honors` | 荣誉资质 |
| `zzai10` | `phone` | 联系电话 |
| `zzai11` | `cover` | 封面图 |

### 4.10 `construction` 场地建设（1 行）

| 旧列 | 新字段 | 中文 |
|---|---|---|
| `zzaj02` | `title` | 名称 |
| `zzaj03` / `zzaj04` | `lat` / `lng` | 坐标 |
| `zzaj05` | `address` | 地址 |
| `zzaj06` | `content` | 球场建设 |
| `zzaj07` | `showcase` | 工程展示 |
| `zzaj08` | `phone` | 联系电话 |
| `zzaj09` | `cover` | 封面图 |
| `zzaj10` | `sortOrder` | 排序 |

> 源数据 `zzaj02` 为空串，标题兜底为「场地建设 1」，需运营补录。

### 4.11 `tutorial` 视频号教学（1 行）

| 旧列 | 新字段 | 中文 |
|---|---|---|
| `zzak02` | `contact` | 联系方式 |
| `zzak03` | `summary` | 相关介绍 |
| `zzak04` | `content` | 详情介绍 |
| `zzak05` | `cover` | 图片 |
| `zzak06` | `title` | 标题 |
| `zzak07` | `feedToken` | feed-token |
| `zzak08` | `enabled` | 状态 |
| `zzak09` | `sortOrder` | 排序 |

### 4.12 `asset` 附件（51 行，仅业务域）

> `file` 表共 150 行：`marker` 62 / `article` 34 / `router` 3 属导览域，**不导入**；
> 只取 `table_name LIKE 'zz%'` 的 51 行。`zzabImage` / `zzabVideo` 这类后缀命名去掉后缀再映射 kind。

| 旧列 | 新字段 | 中文 | 说明 |
|---|---|---|---|
| `id` | `legacyId` | 附件ID | |
| `table_name` | `tableName` | 所属表 | **已映射为新 kind**（`zzah`→`venue`） |
| （新增） | `legacyTable` | 原表名 | 追溯用 |
| `table_Id` | `tableId` | 所属记录ID | 保留字符串 |
| `name` | `name` | 附件名 | |
| `sort` | `sort` | 排序 | |
| `store_name` | `storeName` | 存储路径 | 相对路径 |
| `file_name` | `fileName` | 文件名 | |
| `mimetype` | `mimeType` | MIME 类型 | |
| `type` | `type` | 附件类型 | |
| `memo` | `memo` | 备注 | |

---

## 5. 关联与规格（不再建中间表）

### 5.1 场地关联 → `relations.venues`

5 张 `zz{域}_zzah` 中间表（共 2 行有效数据）内联到父实体：

```json
"relations": {
  "venues": [
    {
      "id": 1,
      "title": "1",
      "cover": "Upload/Picture/zzah/246162e8-....jpg",
      "lat": 23.132809,
      "lng": 113.282195,
      "address": "广东省广州市越秀区大塘街道中山四路27号",
      "order": 1
    }
  ]
}
```

旧契约 `zzahMapList`（`[{zzah01, zzah02, zzah11, ...}]`）→ 新契约 `relations.venues`（`[{id, title, cover, lat, lng, address, order}]`）。

### 5.2 课程规格 → `relations.specs`

`zzab_spec` 3 行内联，字段全部语义化：

| 旧列 | 新字段 | 中文 | 类型 |
|---|---|---|---|
| `zzab_spec01` | `id` | 规格ID | num |
| `zzab_spec02` | `courseId` | 课程ID | num |
| `zzab_spec03` | `price` | 课程价格 | text（保精度） |
| `zzab_spec04` | `sessions` | 课程节数 | num |
| `zzab_spec05` | `duration` | 单节时长 | text |
| `zzab_spec06` | `durationUnit` | 时长单位 | text |
| `zzab_spec07` | `name` | 规格名称 | text |
| `zzab_spec08` | `priceText` | 价格显示 | text |

小程序原来读 `specList[i].zzabSpec07` / `.zzabSpec08`，**重构后读 `relations.specs[i].name` / `.priceText`**。

---

## 6. 清洗规则与实测结果

| 规则 | 处理 | 实测 |
|---|---|---|
| 图片反斜杠 | `Upload\Picture\` → `Upload/Picture/` | 迁移源头已无 `\`，脚本仍兜底 |
| 富文本裸图 | `Upload/x.jpg` → `/api/file/download/Upload/x.jpg` | 正文 47 处绝对路径，0 处裸路径 |
| 图集路径混用 | 统一为相对 store 路径（去 `/api/file/download/` 前缀） | venue 3 张图统一格式 |
| 空串 | → `null` | `phone` 全空、`zzaj02` 空标题 |
| `bit(1)` | `b'\x01'` → `true` / `false` | 状态位全部正确 |
| 日期 | `2026-05-11 03:19:30` → `2026-05-11T03:19:30` | 审计时间、`startTime` |
| 坐标 | varchar → `float`，校验范围 | `lat=23.132809` `lng=113.282195` `validCoord=true` |
| 字典码 | 解析中文写 `{key}Name` | `category=01` → `categoryName=网球场` |
| 状态位 | `1/0` → `status=published/draft` + `enabled` | teambuilding 2 行草稿、tutorial 1 行草稿 |
| 摘要 | 无则从正文截 120 字 | venue 摘要「111111111 111111 111111」 |
| 封面空 | 输出 `null` 而非 `""` | asset 全部 `cover: null` |

### 数据质量问题（未编造，仅标记）

| 位置 | 现象 | 建议 |
|---|---|---|
| `construction.title` | 原 `zzaj02` 为空串 | 运营补录 |
| `teambuilding` | 3 行中 2 行停用 | 确认是否该显示 |
| `venue.phone` | 2 行全空 | 详情页「拨打电话」需隐藏 |
| `venue.title` | 值是 `"1"` / `"2"` | 测试脏数据，上线前清理 |
| `buddy` 17 行 | 1 行草稿 | — |
| `openTime` | 值 `"33"` / `"3"` | 非时间格式，运营需规范化 |
| `buddy` 16 行 | 除 id 外逐字相同（标题均「333」，时间戳一致） | 列表重复展示，运营删重复 |
| `company.honors` | 原文是「淘宝小程序店铺链接配置」教程全文 | 跨域污染，企业页展示无关内容 |
| `company.title` | 值 `"3333"` | 测试数据 |
| `venue` 第 2 行坐标 | `2 / 2` → `validCoord=false` | 已按中国范围（lat 3–54 / lng 73–136）判定 |
| `tutorial.status` | `zzak08` 为 NULL | 导入为 `draft` |

---

## 7. 接口对照（小程序重构用）

| 旧接口 | 新接口 | 说明 |
|---|---|---|
| `GET zzaaList/{limit}?zzaa03=` | `GET /zb/api/v2/home_slot?slotType=&limit=` | |
| `GET zzahList/{limit}?code=&zzah02=` | `GET /zb/api/v2/venue?category=&title=&limit=` | |
| `GET zzaeList/{limit}?code=&zzae03=` | `GET /zb/api/v2/buddy?sportType=&title=&limit=` | |
| `GET zzagList/{limit}?zzag02=` | `GET /zb/api/v2/event?title=&limit=` | |
| `GET zzabList/{zzab02}/{zzab03}?zzab04=` | `GET /zb/api/v2/course?category=&classType=&title=` | |
| `GET zzacList/{limit}?zzac03=` | `GET /zb/api/v2/study?title=&limit=` | |
| `GET zzadList/{limit}?zzad03=` | `GET /zb/api/v2/teambuilding?title=&limit=` | |
| `GET zzakList/{zzak02}?zzak06=` | `GET /zb/api/v2/tutorial?contact=&title=` | |
| `GET getHotCourse` | `GET /zb/api/v2/course?hot=1` | |
| `GET zzab/{id}` | `GET /zb/api/v2/course/{id}` | 详情不再包一层 `{zzab: {...}}` |
| `GET zzac/{id}` | `GET /zb/api/v2/study/{id}` | |
| `GET zzad/{id}` | `GET /zb/api/v2/teambuilding/{id}` | |
| `GET zzaf/{id}` | `GET /zb/api/v2/gear/{id}` | |
| `GET zzae/{id}` | `GET /zb/api/v2/buddy/{id}` | |
| `GET zzag/{id}` | `GET /zb/api/v2/event/{id}` | |
| `GET zzah/{id}` | `GET /zb/api/v2/venue/{id}` | |
| `GET zzai/{id}` | `GET /zb/api/v2/company/{id}` | |
| `GET zzaj/{id}` | `GET /zb/api/v2/construction/{id}` | |
| `GET zzak/{id}` | `GET /zb/api/v2/tutorial/{id}` | |
| `GET getDict/{code}` | `GET /zb/api/v2/dict/{catalog_code}` | |
| `GET getFileList/{table}/{id}` | `GET /zb/api/v2/asset?tableName={kind}&tableId={id}` | `table` 传新 kind |

响应统一 `{ok, data}`；列表 `data` 是数组，详情 `data` 是对象。

查询参数统一为语义字段等值过滤：`?category=01`、`?title=课程`、`?hot=1`、`?status=draft`（默认只回已发布）、`?all=1`（回全部）。

---

## 8. 小程序代码改动对照

| 文件 | 改动 |
|---|---|
| `config/config.js` | `exUrl` 由 `zb/api/web` 改 `zb/api/v2`；四分支当前全指生产，开发环境要单独配 |
| `api/api.js` | 33 个接口全部重写为语义路径，去掉路径参数拼 id 的写法 |
| 页面 `.js` | 字段名替换（见第 4 节逐域表）；`replace(/\\/g,'/')` 可删除（后端已规范化） |
| `pages/course/detail.js` | `res.zzab.zzab11` → `res.cover`；`res.zzab.zzab09` → `res.content`；`specList[i].zzabSpec07` → `relations.specs[i].name` |
| `pages/site/detail.js` | `res.zzah11` → `res.cover`；`zzah08` → `intro`；`zzah09` → `charges` |
| `pages/event/detail.js` | `res.zzag06` → `startDate`；`zzag07` → `endDate` |
| 所有列表页 | 不再需要 `filethumbpath(x.replace(/\\/g,'/'))`，直接 `filethumbpath(x.cover)` |

---

## 9. 管理台（`rust/admin`）

11 个域已写入 `content_types`，`field_schema` 的 `key` 就是语义字段名，`target=ext`：

| 项 | 值 |
|---|---|
| 域的 `label` / `tab_label` / `icon` / `hint` | 按域元数据自动生成 |
| 表单控件 | `text` / `textarea` / `richText` / `image` / `number` / `select` / `coords` / `switch` |
| 字典下拉 | `slotType` / `category` / `classType` / `sportType` 的 `options` 从 `dictionary` 表实时生成 |
| 列表列 | 标题 + 摘要 / 封面 / 状态 / 排序 / 更新时间 |

---

## 10. 文件与命令

| 文件 | 用途 |
|---|---|
| `scripts/clean_import_articles.py` | 清洗导入脚本（元数据驱动），`--dry-run` 预览、`--apply` 写入 |
| `data/field_mapping.json` | 机器可读映射记录：`kind_rename` + 每域 `legacy→key` |
| `data/clean_import_preview.json` | 试跑样例，每域首行完整 JSON |
| `rust/server/src/zzty/store.rs` | `KINDS` 白名单、`row_entity` 语义输出、status 过滤 |
| `rust/server/src/zzty/dict.rs` | 字典接口，未改动 |

```bash
# 预览（不写库）
MYSQL_PWD='***' python scripts/clean_import_articles.py --dry-run
# 执行（清旧 kind + 写入 + 生成映射记录）
MYSQL_PWD='***' python scripts/clean_import_articles.py --apply
```

---

## 11. 待办

1. `buddy` / `event` / `teambuilding` 等列表页的筛选参数，需小程序按新语义字段逐个核对。
2. `asset` 的 `tableId` 仍是字符串，若前端做数字比较需转换。
3. `marker` / `route` / `post` 三个导览域**尚未语义化**（仍用 `lat/lng/address` 等已有语义名，但部分字段如 `legacyId`、`channelId` 待统一）。
4. `openTime` / `title` 等脏数据需运营补录，脚本不编造。
5. `content_types` 未接 `resources.rs` 资源网关（网关强制 `tenant_id`，`content_types` 有该列，可后续接入）。
