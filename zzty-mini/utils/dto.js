// DTO 小工具：路径拼接、列表分组、空值兜底
//
// v2 后端统一输出**相对存储路径**（`zzah/x.jpg` 或 `Upload/Picture/zzaa/x.jpg`），
// 前端一律 `baseURL + download + path` 拼。历史上存在三种写法混用
// （带 `/api/file/download/` 前缀 / 不带 / 反斜杠），这里做一次归一，
// 让页面里不再出现 `.replace(/\\/g, '/')` 这种补丁。

const { baseURL, download, thumb, thumb512 } = require('../config/config');

// 图片前缀统一从 config.download 派生（dto / rich 不再各写一份），
// 并兼容线上正文里可能残留的旧 Java 前缀 /api/file/download/：
//   - 新 Rust：file/api/download/（= config.download）
//   - 旧 Java：/api/file/download/（Rust 后端从不提供，但历史富文本里有）
const PREFIX = String(download || '').replace(/^\/+/, '');
const LEGACY_PREFIX = '/api/file/download/';
const PREFIXES = [LEGACY_PREFIX, PREFIX];

// 富文本里「含下载前缀的 URL 片段」识别式，从 PREFIXES 派生，避免再写一份字面量。
// 带 host 的完整 URL 会整段匹配，交给 filepath 的 isAbsolute 幂等返回。
const PREFIX_ALT = PREFIXES.map(p =>
  p.replace(/^\/+/, '').replace(/\/+$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
).join('|');
const DOWNLOAD_URL_RE = new RegExp(
  "(https?:\\/\\/[^\\s\"'`<>]*?)?\\/?(?:" + PREFIX_ALT + ")\\/[^\\s\"'`<>]*",
  'gi'
);

/** 归一成相对 store 路径：去掉已有下载前缀、反斜杠、开头斜杠 */
function normalize(p) {
  if (!p) return '';
  let s = String(p).replace(/\\/g, '/').trim();
  if (!s) return '';
  // 已是绝对地址就原样返回（交给 filepath 的 isAbsolute）；
  // 若在这里剥前缀，https://host/file/api/download/x.jpg 会被削掉路径段。
  if (isAbsolute(s)) return s;
  for (const prefix of PREFIXES) {
    const at = s.indexOf(prefix);
    if (at >= 0) {
      s = s.slice(at + prefix.length);
      break;
    }
  }
  return s.replace(/^\/+/, '');
}

/** 已经是绝对地址（http/https/wxfile）就原样返回，避免二次拼接 */
function isAbsolute(s) {
  return /^(https?:)?\/\//i.test(s) || s.indexOf('wxfile://') === 0 || s.indexOf('data:') === 0;
}

/** 原图 */
function filepath(p) {
  const s = normalize(p);
  if (!s) return '';
  if (isAbsolute(s)) return s;
  return baseURL + download + s;
}

/** 512 缩略图（列表卡片用） */
function filethumbpath(p) {
  const s = normalize(p);
  if (!s) return '';
  if (isAbsolute(s)) return s;
  return baseURL + thumb + s;
}

/** 1024 大图（详情轮播用） */
function filethumb512path(p) {
  const s = normalize(p);
  if (!s) return '';
  if (isAbsolute(s)) return s;
  return baseURL + thumb512 + s;
}

/** 封面优先：cover 为空时退到 gallery[0] */
function coverOf(item, thumbSize) {
  if (!item) return '';
  const raw = item.cover || (Array.isArray(item.gallery) && item.gallery[0]) || '';
  return thumbSize === 'large' ? filethumb512path(raw) : filethumbpath(raw);
}

/** 按 key 分组，保持首次出现顺序（热课按运动类型分组就靠它） */
function groupBy(arr, key) {
  const out = [];
  const index = {};
  (arr || []).forEach(item => {
    const k = (typeof key === 'function' ? key(item) : item[key]) || '';
    if (index[k] === undefined) {
      index[k] = out.length;
      out.push({ key: k, list: [] });
    }
    out[index[k]].list.push(item);
  });
  return out;
}

/** 取前 n 条 */
function take(arr, n) {
  return (arr || []).slice(0, n || arr.length);
}

/** 今日／日期展示：v2 的 startAt/endAt 是 `YYYY-MM-DD` 或 ISO 串 */
function dateText(v) {
  if (!v) return '';
  return String(v).slice(0, 10).replace(/-/g, '.');
}

/** 富文本预览用：去标签取前 n 字 */
function plainText(html, n) {
  if (!html) return '';
  const s = String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return n ? s.slice(0, n) : s;
}

/**
 * 富文本内嵌图：把正文里带下载前缀的相对/绝对图片地址补成当前环境的绝对地址。
 * 兼容新旧两种前缀；前缀表与拼装规则只在上面维护一份，rich.js 直接委托这里。
 */
function absolutize(html) {
  return String(html == null ? '' : html).replace(DOWNLOAD_URL_RE, m => filepath(m));
}

/**
 * 详情页路由参数。
 *
 * 后端 `/{kind}/{id}` 匹配 `legacy_id` 或 `{kind}_{id}`，所以能传的只有两种：
 * 原 MySQL 主键（legacyId），或 `_articleId` 去掉 `{kind}_` 前缀后的尾号。
 * 后台新建的内容没有 legacyId，只能走后者 —— 这里统一兜住。
 */
function refId(item) {
  if (!item) return '';
  if (item.legacyId) return String(item.legacyId);
  const id = item._articleId || '';
  const i = id.lastIndexOf('_');
  return i >= 0 ? id.slice(i + 1) : String(id);
}

module.exports = {
  normalize,
  filepath,
  filethumbpath,
  filethumb512path,
  coverOf,
  groupBy,
  take,
  dateText,
  plainText,
  absolutize,
  refId,
};
