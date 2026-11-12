-- 由 scripts/dump_zzty_schema.py 生成；Turso / libSQL (SQLite 方言)
-- 金额 decimal -> TEXT 保精度；日期 -> ISO TEXT；bit(1) -> INTEGER 0/1

-- dictionary: 数据字典
CREATE TABLE IF NOT EXISTS "dictionary" (
  "id" INTEGER PRIMARY KEY  /* 字典ID */,
  "catalog_code" TEXT  /* 分类代码 */,
  "catalog_name" TEXT  /* 分类名 */,
  "code" TEXT  /* 代码 */,
  "name" TEXT  /* 名称 */,
  "state" INTEGER  /* 状态 */,
  "hold1" TEXT  /* 保留1 */,
  "hold2" TEXT  /* 保留2 */,
  "hold3" TEXT  /* 保留3 */
);

-- file: 附件信息
CREATE TABLE IF NOT EXISTS "file" (
  "id" INTEGER PRIMARY KEY  /* 文件id */,
  "table_name" TEXT  /* 主表名 */,
  "table_Id" TEXT  /* 主表ID */,
  "name" TEXT  /* 附件名 */,
  "sort" INTEGER  /* 排序 */,
  "store_name" TEXT  /* 存储文件名 */,
  "file_name" TEXT  /* 文件名 */,
  "mimetype" TEXT  /* MIME类型 */,
  "type" TEXT  /* 分类 */,
  "memo" TEXT  /* 备注 */,
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */
);

-- zzaa: 首页图片或视频
CREATE TABLE IF NOT EXISTS "zzaa" (
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */,
  "zzaa01" INTEGER PRIMARY KEY  /* 主键ID */,
  "zzaa02" TEXT  /* 标题 */,
  "zzaa03" TEXT  /* 类型 */,
  "zzaa04" INTEGER  /* 排序 */,
  "zzaa05" TEXT  /* 图片 */,
  "zzaa06" TEXT  /* 视频 */,
  "zzaa07" TEXT  /* 链接 */,
  "zzaa08" INTEGER  /* 状态 */,
  "zzaa09" TEXT  /* 小程序打开方式（image，video，page） */
);

-- zzab: 课程预约
CREATE TABLE IF NOT EXISTS "zzab" (
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */,
  "zzab01" INTEGER PRIMARY KEY  /* 主键ID */,
  "zzab02" TEXT  /* 类型 */,
  "zzab03" TEXT  /* 课程类别 */,
  "zzab04" TEXT  /* 课程名称 */,
  "zzab05" TEXT  /* 适合年龄 */,
  "zzab06" TEXT  /* 时间安排 */,
  "zzab07" TEXT  /* 规格 */,
  "zzab08" TEXT  /* 价格 */,
  "zzab09" TEXT  /* 课程介绍 */,
  "zzab10" TEXT  /* 注意事项 */,
  "zzab11" TEXT  /* 图片 */,
  "zzab12" INTEGER  /* 状态 */,
  "zzab13" TEXT  /* 联系电话 */,
  "zzab14" TEXT  /* 是否热销（0：否，1：是） */,
  "zzab15" INTEGER  /* 排序 */
);

-- zzab_spec: 课程规格
CREATE TABLE IF NOT EXISTS "zzab_spec" (
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */,
  "zzab_spec01" INTEGER PRIMARY KEY  /* 主键ID */,
  "zzab_spec02" INTEGER  /* 课程ID */,
  "zzab_spec03" TEXT  /* 课程价格 */,
  "zzab_spec04" INTEGER  /* 课程节数 */,
  "zzab_spec05" TEXT  /* 单节时长 */,
  "zzab_spec06" TEXT  /* 时长单位 */,
  "zzab_spec07" TEXT  /* 规格名称 */,
  "zzab_spec08" TEXT  /* 价格显示 */
);

-- zzab_zzah: 课程预约和场地预约的关系
CREATE TABLE IF NOT EXISTS "zzab_zzah" (
  "zzab01" INTEGER  /* 课程列表ID */,
  "zzah01" INTEGER  /* 场地列表ID */,
  "order_num" INTEGER  /* 排序 */,
  PRIMARY KEY ("zzab01", "zzah01")
);

-- zzac: 农场研学
CREATE TABLE IF NOT EXISTS "zzac" (
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */,
  "zzac01" INTEGER PRIMARY KEY  /* 主键ID */,
  "zzac02" TEXT  /* 项目分类 */,
  "zzac03" TEXT  /* 项目主题 */,
  "zzac04" TEXT  /* 坐标x */,
  "zzac05" TEXT  /* 坐标y */,
  "zzac06" TEXT  /* 地址 */,
  "zzac07" TEXT  /* 适合人群 */,
  "zzac08" TEXT  /* 价格 */,
  "zzac09" TEXT  /* 行程安排 */,
  "zzac10" TEXT  /* 亮点介绍 */,
  "zzac11" TEXT  /* 安全保障 */,
  "zzac12" TEXT  /* 图片 */,
  "zzac13" INTEGER  /* 状态 */,
  "zzac14" TEXT  /* 联系电话 */,
  "zzac15" INTEGER  /* 排序 */
);

-- zzac_zzah: 农场研学和场地的关系
CREATE TABLE IF NOT EXISTS "zzac_zzah" (
  "zzac01" INTEGER  /* 农场研学ID */,
  "zzah01" INTEGER  /* 场地ID */,
  "order_num" INTEGER  /* 排序 */,
  PRIMARY KEY ("zzac01", "zzah01")
);

-- zzad: 团建活动
CREATE TABLE IF NOT EXISTS "zzad" (
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */,
  "zzad01" INTEGER PRIMARY KEY  /* 主键ID */,
  "zzad02" TEXT  /* 套餐分类 */,
  "zzad03" TEXT  /* 套餐主题 */,
  "zzad04" TEXT  /* 坐标x */,
  "zzad05" TEXT  /* 坐标y */,
  "zzad06" TEXT  /* 地址 */,
  "zzad07" TEXT  /* 适合人数 */,
  "zzad08" TEXT  /* 时长 */,
  "zzad09" TEXT  /* 价格 */,
  "zzad10" TEXT  /* 流程安排 */,
  "zzad11" TEXT  /* 服务说明 */,
  "zzad12" TEXT  /* 注意事项 */,
  "zzad13" TEXT  /* 图片 */,
  "zzad14" INTEGER  /* 状态 */,
  "zzad15" TEXT  /* 联系电话 */,
  "zzad16" INTEGER  /* 排序 */
);

-- zzad_zzah: 团建活动和场地的关系
CREATE TABLE IF NOT EXISTS "zzad_zzah" (
  "zzad01" INTEGER  /* 团建活动ID */,
  "zzah01" INTEGER  /* 场地ID */,
  "order_num" INTEGER  /* 排序 */,
  PRIMARY KEY ("zzad01", "zzah01")
);

-- zzae: 找搭子
CREATE TABLE IF NOT EXISTS "zzae" (
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */,
  "zzae01" INTEGER PRIMARY KEY  /* 主键ID */,
  "zzae02" TEXT  /* 运动类型 */,
  "zzae03" TEXT  /* 标题 */,
  "zzae04" TEXT  /* 内容 */,
  "zzae05" TEXT  /* 坐标x */,
  "zzae06" TEXT  /* 坐标y */,
  "zzae07" TEXT  /* 地址 */,
  "zzae08" TEXT  /* 时间 */,
  "zzae09" TEXT  /* 人数 */,
  "zzae10" TEXT  /* 运动水平 */,
  "zzae11" TEXT  /* 注意事项 */,
  "zzae12" TEXT  /* 图片 */,
  "zzae13" INTEGER  /* 状态 */,
  "zzae14" TEXT  /* 跳转链接 */,
  "zzae15" TEXT  /* 联系电话 */,
  "zzae16" INTEGER  /* 排序 */
);

-- zzae_zzah: 找搭子和场地的关系
CREATE TABLE IF NOT EXISTS "zzae_zzah" (
  "zzae01" INTEGER  /* 找搭子ID */,
  "zzah01" INTEGER  /* 场地ID */,
  "order_num" INTEGER  /* 排序 */,
  PRIMARY KEY ("zzae01", "zzah01")
);

-- zzaf: 体育用品
CREATE TABLE IF NOT EXISTS "zzaf" (
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */,
  "zzaf01" INTEGER PRIMARY KEY  /* 主键ID */,
  "zzaf02" TEXT  /* 联系方式 */,
  "zzaf03" TEXT  /* 相关介绍 */,
  "zzaf04" TEXT  /* 详情介绍 */,
  "zzaf05" TEXT  /* 图片 */,
  "zzaf06" TEXT  /* 标题 */,
  "zzaf07" TEXT  /* 淘宝链接 */
);

-- zzag: 赛事活动
CREATE TABLE IF NOT EXISTS "zzag" (
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */,
  "zzag01" INTEGER PRIMARY KEY  /* 主键ID */,
  "zzag02" TEXT  /* 标题名称 */,
  "zzag03" TEXT  /* 坐标x */,
  "zzag04" TEXT  /* 坐标y */,
  "zzag05" TEXT  /* 地址 */,
  "zzag06" TEXT  /* 活动开始日期 */,
  "zzag07" TEXT  /* 活动结束日期 */,
  "zzag08" TEXT  /* 详情介绍 */,
  "zzag09" TEXT  /* 成绩查询 */,
  "zzag10" TEXT  /* 往期精彩 */,
  "zzag11" TEXT  /* 图片 */,
  "zzag12" INTEGER  /* 状态 */,
  "zzag13" TEXT  /* 联系电话 */,
  "zzag14" INTEGER  /* 排序 */
);

-- zzag_zzah: 赛事活动和场地的关系
CREATE TABLE IF NOT EXISTS "zzag_zzah" (
  "zzag01" INTEGER  /* 赛事活动ID */,
  "zzah01" INTEGER  /* 场地ID */,
  "order_num" INTEGER  /* 排序 */,
  PRIMARY KEY ("zzag01", "zzah01")
);

-- zzah: 场地预约
CREATE TABLE IF NOT EXISTS "zzah" (
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */,
  "zzah01" INTEGER PRIMARY KEY  /* 主键ID */,
  "zzah02" TEXT  /* 标题 */,
  "zzah03" TEXT  /* 坐标x */,
  "zzah04" TEXT  /* 坐标y */,
  "zzah05" TEXT  /* 地址 */,
  "zzah06" TEXT  /* 内容 */,
  "zzah07" TEXT  /* 开放时间 */,
  "zzah08" TEXT  /* 场地介绍 */,
  "zzah09" TEXT  /* 收费标准 */,
  "zzah10" TEXT  /* 注意事项 */,
  "zzah11" TEXT  /* 图片 */,
  "zzah12" INTEGER  /* 状态 */,
  "zzah13" TEXT  /* 联系电话 */,
  "zzah14" TEXT  /* 类型 */,
  "zzah15" INTEGER  /* 排序 */
);

-- zzai: 企业简介
CREATE TABLE IF NOT EXISTS "zzai" (
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */,
  "zzai01" INTEGER PRIMARY KEY  /* 主键ID */,
  "zzai02" TEXT  /* 企业名称 */,
  "zzai03" TEXT  /* 坐标x */,
  "zzai04" TEXT  /* 坐标y */,
  "zzai05" TEXT  /* 地址 */,
  "zzai06" TEXT  /* 宣传标语 */,
  "zzai07" TEXT  /* 企业介绍 */,
  "zzai08" TEXT  /* 师资力量 */,
  "zzai09" TEXT  /* 荣誉资质 */,
  "zzai10" TEXT  /* 联系电话 */,
  "zzai11" TEXT  /* 封面图 */
);

-- zzaj: 场地建设
CREATE TABLE IF NOT EXISTS "zzaj" (
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */,
  "zzaj01" INTEGER PRIMARY KEY  /* 主键ID */,
  "zzaj02" TEXT  /* 名称 */,
  "zzaj03" TEXT  /* 坐标x */,
  "zzaj04" TEXT  /* 坐标y */,
  "zzaj05" TEXT  /* 地址 */,
  "zzaj06" TEXT  /* 球场建设 */,
  "zzaj07" TEXT  /* 工程展示 */,
  "zzaj08" TEXT  /* 联系电话 */,
  "zzaj09" TEXT  /* 封面图 */,
  "zzaj10" INTEGER  /* 排序 */
);

-- zzak: 视频号教学
CREATE TABLE IF NOT EXISTS "zzak" (
  "created_by" TEXT  /* 创建人 */,
  "created_date" TEXT  /* 创建时间 */,
  "last_modified_by" TEXT  /* 最后修改人 */,
  "last_modified_date" TEXT  /* 最后修改时间 */,
  "zzak01" INTEGER PRIMARY KEY  /* 主键ID */,
  "zzak02" TEXT  /* 联系方式 */,
  "zzak03" TEXT  /* 相关介绍 */,
  "zzak04" TEXT  /* 详情介绍 */,
  "zzak05" TEXT  /* 图片 */,
  "zzak06" TEXT  /* 标题 */,
  "zzak07" TEXT  /* feed-token */,
  "zzak08" INTEGER  /* 状态 */,
  "zzak09" INTEGER  /* 排序 */
);

