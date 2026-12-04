// 声明式渲染器（小程序端）—— 把 /zb/api/v2/render/{kind}/{id} 的 ui_schema
// 转成 WXML 可递归渲染的嵌套树。
//
// 与 H5 的 h5dist/render.js 逻辑同构，差异只在三处：
//   1. 单位用 rpx（750 基准），不需要运行时换算；
//   2. 图片走 img()（包内副本优先，规避自签证书拒载）；
//   3. 富文本用 rich-text 组件（nodes 直接吃 HTML 字符串），不再调 wxParse。
//
// WXML 不能动态创建组件，所以先在这里把「扁平邻接表」展开成「嵌套树」，
// 模板只负责按 type 分支递归。

const { img } = require('../../api/api');
const rich = require('../../utils/rich');

// kind → 详情页路径（与 pages/site/list.js 的 DETAIL_PAGE 保持一致）
const ROUTES = {
  course: '/pkg/pages/course/detail',
  venue: '/pkg/pages/site/detail',
  teambuilding: '/pkg/pages/train/detail',
  study: '/pkg/pages/study/detail',
  event: '/pkg/pages/event/detail',
  goods: '/pkg/pages/goods/detail',
  company: '/pkg/pages/company/detail',
};

// 图标名 → 字符，与 h5dist/render.js 的 ICONS 保持一致
const ICONS = {
  user: '👤', clock: '🕐', pin: '📍', location: '📍', phone: '📞',
  tag: '🏷️', price: '💰', money: '💰', calendar: '📅', star: '⭐', dot: '•',
};
function iconOf(name) {
  if (!name) return '•';
  if (ICONS[name]) return ICONS[name];
  return String(name).length <= 2 ? name : '•';
}

function resolve(data, path) {
  const p = String(path || '').replace(/^\//, '');
  if (!p) return data;
  let cur = data;
  const segs = p.split('/');
  for (let i = 0; i < segs.length; i++) {
    if (cur === null || cur === undefined) return undefined;
    cur = cur[segs[i]];
  }
  return cur;
}

function evalValue(v, ctx) {
  if (Array.isArray(v)) return v.map(x => evalValue(x, ctx));
  if (v && typeof v === 'object') {
    if (typeof v.$bind === 'string') {
      const p = v.$bind;
      if (p.indexOf('$item/') === 0) return resolve(ctx.item || {}, p.slice(6));
      if (p === '$item') return ctx.item;
      return resolve(ctx.data, p);
    }
    const o = {};
    Object.keys(v).forEach(k => { o[k] = evalValue(v[k], ctx); });
    return o;
  }
  return v;
}

function isEmpty(x) {
  if (x === null || x === undefined) return true;
  if (typeof x === 'string') return x.trim() === '';
  if (Array.isArray(x)) return x.length === 0;
  if (typeof x === 'object') return Object.keys(x).length === 0;
  return false;
}

function visible(cond, ctx) {
  if (cond === null || cond === undefined) return true;
  if (cond === true || cond === false) return cond;
  const left = evalValue({ $bind: cond.$bind }, ctx);
  const right = cond.value;
  switch (cond.op) {
    case 'notEmpty': return !isEmpty(left);
    case 'empty': return isEmpty(left);
    case 'eq': return String(left) === String(right);
    case 'neq': return String(left) !== String(right);
    case 'gt': return Number(left) > Number(right);
    case 'lt': return Number(left) < Number(right);
    default: return !isEmpty(left);
  }
}

/** 样式对象 → 内联字符串；数字按 750 基准直接补 rpx。 */
/** 纯文本化：ext 字段里可能存了富文本片段，信息行不能把标签当字显示 */
function plain(v) {
  if (v === null || v === undefined) return '';
  const s = String(v);
  if (s.indexOf('<') >= 0 && s.indexOf('>') > s.indexOf('<')) {
    return s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  return s;
}

function styleStr(style) {
  if (!style) return '';
  return Object.keys(style).map(k => {
    const css = k.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
    const v = style[k];
    return typeof v === 'number' ? `${css}:${v}rpx` : `${css}:${v}`;
  }).join(';');
}

/**
 * 构建渲染树。无 ui 或解析失败返回 null（页面据此回退旧版式）。
 */
function buildTree(payload) {
  const ui = payload && payload.ui;
  if (!ui || !Array.isArray(ui.components) || !ui.components.length) return null;
  const data = (payload && payload.data) || {};
  const index = {};
  ui.components.forEach(c => { if (c && c.id) index[c.id] = c; });
  const ctx = { data, item: null };

  function walk(id, depth) {
    const n = index[id];
    if (!n || depth > 10) return null;
    if (!visible(n.visibleIf, ctx)) return null;
    const p = evalValue(n.props || {}, ctx);
    const node = {
      id: n.id,
      type: n.type,
      style: styleStr(n.style),
      props: {},
      items: [],
      tabs: [],
      children: [],
      active: 0,
    };

    switch (n.type) {
      case 'Container':
        node.children = (n.children || []).map(c => walk(c, depth + 1)).filter(Boolean);
        break;
      case 'Text':
        node.props.text = p.content === null || p.content === undefined ? '' : String(p.content);
        break;
      case 'TagGroup':
        node.props.tags = (Array.isArray(p.items) ? p.items : [])
          .map(t => (typeof t === 'string' ? t : (t && t.name) || ''))
          .filter(Boolean);
        break;
      case 'InfoRow': {
        const text = plain(p.value);
        // 值去标签后为空就不渲染，避免留下只有名称的空行
        if (!text) return null;
        node.props = { icon: iconOf(p.icon), label: p.label || '', value: text };
        break;
      }
      case 'PriceHeader':
        node.props = {
          text: '¥' + (p.amountYuan === null || p.amountYuan === undefined ? '' : p.amountYuan),
          hot: !!p.hot,
        };
        break;
      case 'RichText':
        node.props.html = rich.toHtml(p.html || p.content || '');
        break;
      case 'RichTextTabs':
        node.tabs = (Array.isArray(p.tabs) ? p.tabs : []).map((t, i) => ({
          label: t.label || `页签${i + 1}`,
          html: rich.toHtml(t.html || ''),
        }));
        break;
      case 'HeroMedia': {
        const images = (Array.isArray(p.images) ? p.images : []).filter(Boolean).map(img);
        const videos = (Array.isArray(p.videos) ? p.videos : []).filter(Boolean).map(img);
        node.props = { images, videos, hasVideo: videos.length > 0, cover: images[0] || '' };
        break;
      }
      case 'VideoPlayer':
        node.props = {
          src: img(p.src || ''),
          poster: p.poster ? img(p.poster) : '',
        };
        break;
      case 'WechatFeedCard':
        node.props = { text: p.text || '视频号内容' };
        break;
      case 'SpecList':
        node.props = { title: p.title || '' };
        node.items = (Array.isArray(p.items) ? p.items : []).map(it => ({
          name: it.name || it.title || '',
          priceText: it.priceText || '',
        }));
        break;
      case 'VenueLinkCard':
        node.props = { title: p.title || '' };
        node.items = (Array.isArray(p.venues) ? p.venues : (Array.isArray(p.items) ? p.items : []))
          .map(it => ({
            title: it.title || '',
            address: it.address || '',
            cover: img(it.cover || ''),
            route: `${ROUTES.venue}?id=${encodeURIComponent(it.id || '')}`,
          }));
        break;
      case 'LocationCard':
        node.props = {
          address: p.address || '',
          lat: p.lat,
          lng: p.lng,
          name: p.name || '',
        };
        break;
      case 'FixedActionBar':
        node.props = {
          phone: p.phone || '',
          primaryText: p.primaryText || '立即咨询',
        };
        break;
      default:
        // 未知组件直接不渲染（与 H5 的 fallback HIDE 一致）
        return null;
    }
    return node;
  }

  return walk(ui.rootId || 'root', 1);
}

// ── 页面事件（页面把这三个挂到 Page 上即可） ──────────────
function onNav(e) {
  const route = e.currentTarget.dataset.route;
  if (!route) return;
  wx.navigateTo({ url: route });
}

function onCall(e) {
  const phone = String(e.currentTarget.dataset.phone || '').trim();
  if (!phone) return;
  wx.makePhoneCall({ phoneNumber: phone, fail() {} });
}

// 在渲染树里定位节点，返回 setData 路径。
// 不用 `tabMap[nodeId]` 这种动态键：WXML 对 obj[变量] 的支持不稳，
// 改成把状态写回节点自身，模板只读 node.active。
function findPath(node, id, prefix) {
  if (!node) return null;
  if (node.id === id) return prefix;
  const kids = node.children || [];
  for (let i = 0; i < kids.length; i++) {
    const r = findPath(kids[i], id, `${prefix}.children[${i}]`);
    if (r) return r;
  }
  return null;
}

function onTab(e) {
  const id = e.currentTarget.dataset.id;
  const idx = Number(e.currentTarget.dataset.idx) || 0;
  if (!id) return;
  const path = findPath(this.data.tree, id, 'tree');
  if (!path) return;
  this.setData({ [`${path}.active`]: idx });
}

module.exports = {
  buildTree,
  styleStr,
  // 页面里直接 `...render.pageEvents` 展开
  pageEvents: { onNav, onCall, onTab },
};
