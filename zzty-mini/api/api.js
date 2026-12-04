// 业务接口（v2 契约）—— 全部语义路径，不再出现 zzab01 这种编号
//
// 契约：`contracts/v2.yaml`；返回 `{ok, data}` 由 utils/request.js 解包成 data。
// 通用入口只有五个：list / one / attachmentsOf / dictList / categoriesOf，
// 业务别名只是语法糖，没有额外逻辑。
//
//   GET /zb/api/v2/{kind}                 列表（?category= &kw= &featured=1 &kinds= &limit=）
//   GET /zb/api/v2/{kind}/{id}            详情（id 支持原 MySQL 主键）
//   GET /zb/api/v2/attachments/{ownerId}  附件（ownerId = 详情里的 _articleId）
//   GET /zb/api/v2/dict/{catalog}         数据字典
//   GET /zb/api/v2/categories/{scope}     分类清单

const { v2 } = require('../config/config');
const { request } = require('../utils/request');
const dto = require('../utils/dto');

/** 拼 query：跳过 null / undefined / 空串 */
const qs = params => {
  const parts = [];
  Object.keys(params || {}).forEach(k => {
    const v = params[k];
    if (v === null || v === undefined || v === '') return;
    parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(v)}`);
  });
  return parts.length ? `?${parts.join('&')}` : '';
};

// ---------- 通用 ----------

export const list = (kind, params) => request.get(`${v2}/${kind}${qs(params)}`);
export const one = (kind, id) => request.get(`${v2}/${kind}/${id}`);
export const attachmentsOf = ownerId => request.get(`${v2}/attachments/${ownerId}`);
export const dictList = catalog => request.get(`${v2}/dict/${catalog}`);
export const categoriesOf = scope => request.get(`${v2}/categories/${scope}`);
export const health = () => request.get(`${v2}/health`);

/** 声明式渲染：按内容绑定的描述版本下发 ui + 归一化数据 */
export const renderDetail = (kind, id) =>
  request.get(`${v2}/render/${encodeURIComponent(kind)}/${encodeURIComponent(id)}`);

/** 首页模板配置：主题 / 区块开关 / 各端分面（surfaces.mini 决定显示哪些区块） */
export const siteTemplate = () => request.get(`${v2}/site_template`);

// ---------- 首页 ----------

/** 首页展示位全量：整表取回由页面按 slotType 分组，不带 slotType 才能一次拿全 */
export const homeSlots = () => list('home_slot', { limit: 100 });

/** 按 slotType 取单个展示位（停车券 09 / 搭子电话 10 等），码表见字典 sytpsplx */
export const homeSlotsByType = type => list('home_slot', { slotType: type, limit: 100 });

/** 热门课程（原 getHotCourse）：整表取回，页面按 category 自己分组 */
export const hotCourses = () => list('course', { featured: 1, limit: 200 });

// ---------- 课程 ----------

// 分类必须带维度前缀（kcyylx:01）：裸 code `01` 会同时命中 kclb:01（私教课），
// 后端按「任意维度 code 命中」处理，等于没过滤。
export const courses = ({ category, classType, kw, featured, limit } = {}) =>
  list('course', {
    category: category ? `kcyylx:${category}` : '',
    classType,
    kw,
    featured,
    limit: limit || 100,
  });
export const courseDetail = id => one('course', id);

// ---------- 场地预约 ----------

/** 场地（01/02/03 tab） */
export const venues = ({ category, kw, limit } = {}) => list('venue', { category, kw, limit: limit || 100 });

/**
 * 场地页「全部」（04 团建 / 05 研学也在这一页里）。
 * 后端单表 `kind IN (...)`，旧 Java 的三表 UNION 已消失。
 */
export const venueAll = ({ kw, limit } = {}) =>
  list('venue', { kinds: 'venue,teambuilding,study', kw, limit: limit || 100 });

export const venueDetail = id => one('venue', id);
export const constructionDetail = id => one('construction', id);

// ---------- 研学 / 团建 ----------

export const studies = ({ kw, limit } = {}) => list('study', { kw, limit: limit || 100 });
export const studyDetail = id => one('study', id);

export const teambuildings = ({ kw, limit } = {}) => list('teambuilding', { kw, limit: limit || 100 });
export const teambuildingDetail = id => one('teambuilding', id);

// ---------- 找搭子 ----------

export const buddies = ({ sportType, kw, limit } = {}) => list('buddy', { sportType, kw, limit: limit || 100 });
export const buddyDetail = id => one('buddy', id);

// ---------- 赛事 ----------

export const events = ({ kw, limit } = {}) => list('event', { kw, limit: limit || 100 });
export const eventDetail = id => one('event', id);

// ---------- 内容类 ----------

export const gearDetail = id => one('gear', id);
export const tutorials = ({ category, kw, limit } = {}) => list('tutorial', { category, kw, limit: limit || 100 });
export const tutorialDetail = id => one('tutorial', id);
export const companyDetail = id => one('company', id);

// ---------- 登录（微信） ----------

/**
 * 用 wx.login 的 code 换本站 JWT。
 *
 * AppSecret 只在服务端（WX_APPID / WX_SECRET 环境变量），客户端永远拿不到；
 * code 是一次性的，5 分钟过期，即便被截获也无法重放。
 * 返回 { token, user: { id, nickname, avatar } }，openid 不会下发。
 */
export const wxLogin = (code, profile) =>
  request.post('api/auth/wechat', { code, ...(profile || {}) });

/** 当前登录用户（含 role / permissions；C 端用户 permissions 恒为空） */
export const me = () => request.get('api/user/me');

// ---------- 路径工具（页面直接从这里取，省一次 require） ----------

export const filepath = dto.filepath;
export const filethumbpath = dto.filethumbpath;
export const filethumb512path = dto.filethumb512path;
export const coverOf = dto.coverOf;
export const refId = dto.refId;

// ---------- 图片本地化 ----------
// 小程序 image 组件对 8443 自签证书会拒载（表现为白图，Console 不一定报错），
// 所以业务图统一走小程序包内副本；没命中再回落后端地址。
const LOCAL_IMG = {
  // 品牌墙轮播：后台 home_slot_30（经后台 /api/upload 上传），本地副本沿用线上截图
  'uploads/c62aef5a-62df-4e41-8778-ff88b005c47d.webp': '/images/online/banner_zhenzhu.webp',
  'Upload/Picture/zzaa/26872feb-b7cd-4d98-8a2c-3d5b518463bb.jpg': '/images/data/slot_5.webp',
  'Upload/Picture/zzaa/379babb2-bdc9-436f-a874-d7e817cb5daa.jpg': '/images/data/slot_18.webp',
  'Upload/Picture/zzaa/427945e5-7a2b-4ddf-bfd2-15833e0d3cbd.jpg': '/images/data/slot_4.webp',
  'Upload/Picture/zzaa/5f05d9eb-1440-4abf-9d17-3cb48451b001.jpg': '/images/data/a_home_slot_17.webp',
  'Upload/Picture/zzaa/61ac301b-6851-4a7a-9550-44de7d63bf13.jpg': '/images/data/slot_23.webp',
  'Upload/Picture/zzaa/655e21b7-0fab-4067-891b-b45de5f29a7d.png': '/images/data/a_home_slot_12.webp',
  'Upload/Picture/zzaa/738bec16-2ac3-4c99-ad33-7da1650a3497.jpg': '/images/data/a_home_slot_15.webp',
  'Upload/Picture/zzaa/7c836cbb-6b82-4f54-83e4-1d908058ba47.png': '/images/data/a_home_slot_14.webp',
  'Upload/Picture/zzaa/85b665e9-a909-4fe2-8f92-680cb6b0b45b.jpg': '/images/data/slot_29.webp',
  'Upload/Picture/zzaa/95295874-b14c-4ad2-b7a9-f5268bd23fb5.jpeg': '/images/data/a_home_slot_21.webp',
  'Upload/Picture/zzaa/95c588ef-1895-4658-9a28-9c881eb168b7.jpg': '/images/data/a_home_slot_22.webp',
  'Upload/Picture/zzaa/a42205cc-a027-4823-b8ae-2aaab4047ff7.png': '/images/data/a_home_slot_13.webp',
  'Upload/Picture/zzaa/abc822ff-7ddc-4f91-a450-a21f7629b754.jpg': '/images/data/a_home_slot_16.webp',
  'Upload/Picture/zzaa/ae4c3a15-7001-4f4b-af7a-20c488e48753.png': '/images/data/a_home_slot_9.webp',
  'Upload/Picture/zzaa/b870c7d1-e1fa-4b7b-b707-620ef1ea90ea.jpg': '/images/data/slot_3.webp',
  'Upload/Picture/zzaa/bff7a31d-d205-44d7-8e69-754ecc8d779f.jpg': '/images/data/slot_26.webp',
  'Upload/Picture/zzaa/c9f115da-68ff-40b4-9ff9-46022d6f3a42.png': '/images/data/a_home_slot_7.webp',
  'Upload/Picture/zzaa/cf971c55-bc76-4af4-ab3a-ec41d01c2a39.png': '/images/data/a_home_slot_11.webp',
  'Upload/Picture/zzaa/d413ca99-4c54-4316-b0fa-dc93f9fda308.png': '/images/data/a_home_slot_10.webp',
  'Upload/Picture/zzaa/eb00deb9-dc1c-4495-a2a4-6b3d5edd8ab2.png': '/images/data/a_home_slot_8.webp',
  'Upload/Picture/zzaa/fa52ac12-4c96-4107-8fb5-0b015ef84d58.jpg': '/images/data/slot_19.webp',
  'Upload/Picture/zzad/e800a1ae-bb69-4f1f-b24b-e9b18932ad96.jpg': '/pkg/images/data/a_teambuilding_1.webp',
  'Upload/Picture/zzae/6624e555-24b9-458f-878d-0ddd13a49632.jpg': '/pkg/images/data/buddy_tennis.webp',
  'Upload/Picture/zzaf/d21460b7-abb1-4630-aa96-0851968e3b35.jpg': '/pkg/images/data/gear_1.webp',
  'pkg/images/data/gear_g1.webp': '/pkg/images/data/gear_g1.webp',
  'pkg/images/data/gear_g2.webp': '/pkg/images/data/gear_g2.webp',
  'pkg/images/data/gear_g3.webp': '/pkg/images/data/gear_g3.webp',
  'pkg/images/data/gear_g4.webp': '/pkg/images/data/gear_g4.webp',
  'pkg/images/data/gear_g5.webp': '/pkg/images/data/gear_g5.webp',
  'pkg/images/data/venue_1_g1.webp': '/pkg/images/data/venue_1_g1.webp',
  'pkg/images/data/venue_y3_g1.webp': '/pkg/images/data/venue_y3_g1.webp',
  'pkg/images/data/venue_y3_g2.webp': '/pkg/images/data/venue_y3_g2.webp',
  'pkg/images/data/venue_y3_g3.webp': '/pkg/images/data/venue_y3_g3.webp',

  // 线上 4 条视频附件（course_1 / venue_1 / gear_1 / gear_2）后端均返回同一支默认 MP4，
  // 包内只留一份；imgLocal 命中后 videoList 才不会被 filter 掉。
  'zzabVideo/94ff463f-2f88-4c18-bb08-9eae7eae3cc0.mp4': '/pkg/videos/zzty_default.mp4',
  'zzahVideo/825f5873-772a-4f1d-a493-b622884e3133.mp4': '/pkg/videos/zzty_default.mp4',
  'zzafVideo/4d9b701a-7dcc-4317-a172-bd8057ce3741.mp4': '/pkg/videos/zzty_default.mp4',
  'zzafVideo/02b756c4-3255-4380-be5d-8fa861ad33ff.mp4': '/pkg/videos/zzty_default.mp4',

  'Upload/Picture/zzah/3eab8590-c68c-4848-a7fb-3ca9db19e809.jpg': '/images/data/venue_y4.webp',
  'Upload/Picture/zzah/5f8037ac-3cff-4a08-aed0-0dd109e8d82f.jpg': '/images/data/venue_team.webp',
  'Upload/Picture/zzah/d2933219-e8a1-4b6e-b9c7-b3b8f582428d.jpg': '/images/data/venue_1.webp',
  'Upload/Picture/zzah/f2d4a409-c9e5-4dd7-a4d2-7fe1529cd96f.jpg': '/images/data/venue_2.webp',
  'Upload/Picture/zzah/farm_screenshot.jpg': '/images/data/venue_farm.webp',
  'Upload/Picture/zzak/743d0aa9-10ae-47b0-a59e-639ceb6f5e6d.jpg': '/pkg/images/data/a_tutorial_3.webp',
};

/** 优先返回包内副本，没命中再回落后端完整地址 */
export const img = remote => {
  const key = String(remote || '').replace(/^\/+/, '').trim();
  return (key && LOCAL_IMG[key]) || dto.filepath(remote);
};

/** 只有包内有副本时才返回地址，否则空串（用于过滤掉一定加载不出来的图） */
export const imgLocal = remote => {
  const key = String(remote || '').replace(/^\/+/, '').trim();
  return (key && LOCAL_IMG[key]) || '';
};

// ---------- 课程封面 ----------
// 后端 course 没有 cover 字段（线上也是前端按课名配封面），
// 这里统一按「分类 + 课名关键词」映射到从线上截图裁出的包内封面。
const COURSE_COVER = {
  tennis1: '/images/online/course_cover_private.webp',
  tennis2: '/images/online/course_cover_tennis_2v1.webp',
  tennis4: '/images/online/course_cover_tennis_4v1.webp',
  tennisPh: '/images/online/course_cover_tennis_ph.webp',
  tennisZao: '/images/online/course_cover_tennis_zao.webp',
  tennisWan: '/images/online/course_cover_tennis_wan.webp',
  tennisAfter: '/images/online/course_cover_afterschool.webp',
  tennisWeekend: '/images/online/course_cover_weekend.webp',
  pk1: '/images/online/course_cover_pk_1v1.webp',
  pk2: '/images/online/course_cover_pk_2v1.webp',
  pk4: '/images/online/course_cover_pk_4v1.webp',
  pkClass: '/images/online/course_cover_pk_class.webp',
  fit1: '/images/online/course_cover_fitness.webp',
  fit2: '/images/online/course_cover_fit_2v1.webp',
  fitTeam: '/images/online/course_cover_fit_team.webp',
  fitRehab: '/images/online/course_cover_fit_rehab.webp',
};

export const courseCover = (title, categoryName) => {
  const t = String(title || '');
  const c = String(categoryName || '');
  const isPk = c.indexOf('匹克球') >= 0 || t.indexOf('匹克球') >= 0;
  const isFit = c.indexOf('体能') >= 0 || t.indexOf('体能') >= 0 || t.indexOf('康复评估') >= 0;
  if (isPk) {
    if (t.indexOf('一对四') >= 0) return COURSE_COVER.pk4;
    if (t.indexOf('一对二') >= 0) return COURSE_COVER.pk2;
    if (t.indexOf('课后班') >= 0) return COURSE_COVER.pkClass;
    return COURSE_COVER.pk1;
  }
  if (isFit) {
    if (t.indexOf('康复评估') >= 0) return COURSE_COVER.fitRehab;
    if (t.indexOf('一对二') >= 0) return COURSE_COVER.fit2;
    if (t.indexOf('一对四') >= 0 || t.indexOf('团课') >= 0) return COURSE_COVER.fitTeam;
    return COURSE_COVER.fit1;
  }
  if (t.indexOf('普惠班') >= 0) return COURSE_COVER.tennisPh;
  if (t.indexOf('早训班') >= 0) return COURSE_COVER.tennisZao;
  if (t.indexOf('晚训班') >= 0) return COURSE_COVER.tennisWan;
  if (t.indexOf('一对四') >= 0) return COURSE_COVER.tennis4;
  if (t.indexOf('一对二') >= 0) return COURSE_COVER.tennis2;
  if (t.indexOf('课后班') >= 0) return COURSE_COVER.tennisAfter;
  if (t.indexOf('周末班') >= 0) return COURSE_COVER.tennisWeekend;
  return COURSE_COVER.tennis1;
};

// ---------- 详情页顶部轮播 ----------
// 旧 store 里的附件图（zzab/… zzah/… 等）本地没有副本，加载必白图；
// 这里只保留包内确实有文件的附件，全都取不到时用条目自己的封面兜底，
// 避免详情页顶部整块空白。
export const bannerOf = (article, rows) => {
  const a = article || {};
  const local = (rows || [])
    .filter(x => x.kind !== 'video')
    .map(x => ({ ...x, url: imgLocal(x.url) }))
    .filter(x => x.url);
  if (local.length) return local;

  // 课程：后端没有 cover，用按课名匹配的包内裁剪图
  if (a.classTypeName) return [{ url: courseCover(a.title, a.categoryName) }];

  const cover = a.cover || a.featuredImage || a.featured_image || '';
  const u = imgLocal(cover);
  return u ? [{ url: u }] : [];
};
