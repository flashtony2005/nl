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

// ---------- 首页 ----------

/** 首页展示位全量：整表取回由页面按 slotType 分组，不带 slotType 才能一次拿全 */
export const homeSlots = () => list('home_slot', { limit: 100 });

/** 按 slotType 取单个展示位（停车券 09 / 搭子电话 10 等），码表见字典 sytpsplx */
export const homeSlotsByType = type => list('home_slot', { slotType: type, limit: 100 });

/** 热门课程（原 getHotCourse）：整表取回，页面按 category 自己分组 */
export const hotCourses = () => list('course', { featured: 1, limit: 200 });

// ---------- 课程 ----------

export const courses = ({ category, classType, kw, limit } = {}) =>
  list('course', { category, classType, kw, limit: limit || 100 });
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
