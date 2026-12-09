# 数智牛首 P0→P1 工作汇报 · DESIGN

## 主线（一句话）
P0/P1 已端到端完成，8/8 验收通过：资源从微信缓存落地且可逐字节复现，159 个页面还原为可检索的功能—接口清单与三段用户旅程。

## Step 1 需求对齐
- 主题：微信小程序「数智牛首」资源落地与功能梳理 P0→P1 阶段成果
- 目标：让听众确认两阶段工作完成、验收通过，并知晓交付物、边界与下一步
- 受众：项目负责人 / 技术同事（工作汇报，结论先行）
- 页数：10 页
- 风格：工作汇报 / 棕金商务（暖金调，呼应原 HTML 汇报页）
- 素材：全部来自汇报页与 P0/P1 产出 CSV，数字已核实

## Step 3.1 全局视觉约定

### ① 画布与安全区
- 画布 1280×720，padding 上下 60 / 左右 60
- 标题区 y 64–140；正文区 y 164–660；页脚 y 670–700
- 所有内容左边缘对齐 x=60，内容宽 1160

### ② 配色方案（棕金商务）
- 底色 #FFFFFF
- 正文色 #26282E
- 主色 #634C3C（标题条 / 编号 / 焦点 / 结论条底）
- 辅色 #876D5A（图表第二系列 / 辅助块）
- 强调色 #4A382B（核心标注 / 深底反白）
- 浅色 #A98F7C（卡片底 / 浅底，实际用其淡色 #F4EFE8）
- 分隔色 #DDD5CC
- 图表系列色：#634C3C / #876D5A / #A98F7C / #B89B72
- 语义：通过=墨绿 #2A594C（仅状态点，面积<3%）
- 色彩面积：主色 hero 页 15-20%，其余 ≤5%；强调色每页 ≤1 处

### ③ 字体系统
- 中文：腾讯体 W7（标题）/ 腾讯体 W3（正文），回退微软雅黑
- 西文/数字：Arial
- 字号：封面主标 60｜章节/大序号 200｜页标题 34｜小标题 28｜正文 20｜KPI 大数字 50｜表格 15｜图表标签/轴 14｜脚注页码 15

### ④ 视觉母题
- 主标题下 1px 贯通细线（#DDD5CC），从 x=60 到 x=1220
- 页脚左下角「数智牛首 · P0→P1」固定文字 + 右下页码
- 编号统一用主色方形底块白字

### ⑤ 配图清单
- 无外部图片；图形主体用 Chart 组件（真图形对象）与 Box 构型
- 阶段分布：柱状图；交付物/验收：结构块与表格

## Step 3.2 逐页设计

### P1 封面 · hero / peak
- type cover / role hero / rhythm peak / layout 主色大色块非对称
- visual：左侧主色竖带 + 大标题，右侧三个锚点数字（333/159/8-8）
- density：字数约 60 / 图片 0 / 留白约 40%
- anti_pattern：禁止塞验收明细；禁止居中对称
- description：报告标题、副标、AppID、日期，右侧三个成果数字做视觉锚点

### P2 一页看全 · supporting / valley
- type content / role supporting / rhythm valley / layout 编号清单 + 右侧结论
- visual：C3 编号块（6 步）+ C2 结论条
- density：字数约 200 / 图片 0 / 留白约 25%
- anti_pattern：禁止只列步骤不给结论；禁止四卡片横排
- description：P0-1→P1-4 六步成果一句话，右侧「所以呢」结论条

### P3 执行结论 · hero / peak
- type content / role hero / rhythm peak / layout 结论条 + KPI 图形
- visual：D1 KPI 组（5 个数字）+ 底部结论条，数字进卡片
- density：字数约 120 / 图片 0 / 留白约 30%
- anti_pattern：禁止裸数字；禁止 KPI 占满整页无解读
- description：333 文件/159 路由/14 分包/93 接口/8-8 验收，一句结论

### P4 验收结果 · supporting / valley
- type content / role supporting / rhythm valley / layout 表格壳 + 结论
- visual：D10 表格（8 行验收）+ 右侧状态胶囊
- density：字数约 220 / 图片 0 / 留白约 22%
- anti_pattern：禁止整行填色；禁止把验收写成 bullet
- description：8 项验收逐条列标准与实测，全部通过

### P5 关键数据：三阶段分布 · supporting / valley
- type content / role supporting / rhythm valley / layout 单图主图 + 洞察
- visual：D2 柱状图（游前21/游中79/游后59）+ 右侧洞察
- density：字数约 140 / 图片 1 图 / 留白约 25%
- anti_pattern：禁止只给图不给解读；禁止饼图
- description：三阶段页面数与占比，解读游中最重

### P6 分包与模块分布 · supporting / valley
- type content / role supporting / rhythm valley / layout 双图看板
- visual：D3 两个横向条形图（19 分组 + 4 模块类型）
- density：字数约 120 / 图片 2 图 / 留白约 22%
- anti_pattern：禁止两个柱状图连续同型；禁止 3D
- description：19 分组页面数（14 分包+5 主包路径）、150 模块类型分布

### P7 交付物清单 · supporting / valley
- type content / role supporting / rhythm valley / layout 表格壳
- visual：D10 表格（12 项交付物）
- density：字数约 240 / 图片 0 / 留白约 20%
- anti_pattern：禁止压字号到 13px；禁止整行填色
- description：12 项交付物路径、大小、说明

### P8 方法与边界 · supporting / valley
- type content / role supporting / rhythm valley / layout 流程链 + 边界块
- visual：F1 流程链（4 步技术路径）+ C7 洞察卡（3 条边界）
- density：字数约 220 / 图片 0 / 留白约 20%
- anti_pattern：禁止纯文字页；禁止边界写成空话
- description：技术路径四步，三条边界（静态推断/define局限/版权）

### P9 下一步 P2 · supporting / valley
- type content / role supporting / rhythm valley / layout 编号块 + 结论条
- visual：C3 编号块（3 项建议）+ C2 结论条
- density：字数约 180 / 图片 0 / 留白约 25%
- anti_pattern：禁止伪装成已完成；禁止四卡横排
- description：抓包校验、安全审计、最小可用版本复刻三项建议

### P10 封底 · hero / peak
- type ending / role hero / rhythm peak / layout 主色大色块
- visual：主色底 + 一句主张回扣 + 三个交付物锚点
- density：字数约 50 / 图片 0 / 留白约 45%
- anti_pattern：禁止塞新信息 / 二维码 / 联系方式
- description：收束全文，回扣「资源可复现，页面可检索」
