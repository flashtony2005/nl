/* ============================================================
   core.js —— 基础层：配置 / 模板存储 / 真实接口 / 纯函数工具
   零 DOM 渲染、零事件绑定；只暴露 window.ZZTY.core。
   数据契约与 zzty-mini（utils/dto.js、api/api.js）完全同构。
   ============================================================ */
(function () {
  "use strict";
  var NS = (window.ZZTY = window.ZZTY || {});
  var params = new URLSearchParams(location.search);
  var BASE = window.__BASE__ || "/";

  // ---------------- 站点展示位（字典 sytpsplx，与小程序首页一致） ----------------
  // 字典取不到时用这份兜底，保证首页分组不会因字典异常而空白。
  var SLOT_NAMES = {
    "01": "轮播图", "02": "功能菜单", "03": "赛事招商 / 广告招募", "04": "体育用品",
    "05": "真珠体育视频", "06": "服务入口 · 左", "07": "服务入口 · 右上",
    "08": "服务入口 · 右下", "09": "停车券", "10": "联系电话", "11": "视频号教学",
  };

  // ---------------- 模板定义（后台可设） ----------------
  var THEMES = [
    { id: "brand",  name: "品牌蓝", brand: "#3C6FE3" },
    { id: "energy", name: "活力橙", brand: "#FF6A2C" },
    { id: "green",  name: "清新绿", brand: "#0F9D63" },
  ];
  // 三套真正的页面版式：同一份数据，不同 DOM 结构（见 layouts.js）
  var LAYOUTS = [
    { id: "classic",  name: "经典网格", desc: "四列卡片，均衡稳重" },
    { id: "magazine", name: "杂志宽幅", desc: "首条大图跨列，编辑感" },
    { id: "compact",  name: "紧凑列表", desc: "左图右文，信息密度高" },
  ];
  // 页面区块按小程序首页顺序编排；id 同时作为导航锚点，杜绝死链
  var SECTIONS = [
    { key: "hero",     id: "hero",     label: "首屏大图",     nav: 0 },
    { key: "menu",     id: "menu",     label: "功能菜单",     nav: 0 },
    { key: "venue",    id: "venue",    label: "服务入口",     nav: 1, navLabel: "场地预约" },
    { key: "ad03",     id: "ad03",     label: "赛事招商",     nav: 0 },
    { key: "course",   id: "course",   label: "热销课程",     nav: 1, navLabel: "课程培训" },
    { key: "construction", id: "construction", label: "场地建设", nav: 0 },
    { key: "ad04",     id: "ad04",     label: "体育用品",     nav: 0 },
    { key: "event",    id: "event",    label: "赛事活动",     nav: 1, navLabel: "赛事活动" },
    { key: "ad11",     id: "ad11",     label: "视频号教学",   nav: 0 },
    { key: "card",     id: "card",     label: "停车福利",     nav: 1, navLabel: "停车福利" },
  ];
  var ORDER = SECTIONS.map(function (s) { return s.key; });
  var THEME_SECTIONS = {
    brand:  { hero: 1, menu: 1, venue: 1, ad03: 1, course: 1, construction: 1, ad04: 1, event: 1, ad11: 1, card: 1 },
    energy: { hero: 1, menu: 1, venue: 1, ad03: 0, course: 1, construction: 1, ad04: 0, event: 1, ad11: 0, card: 1 },
    green:  { hero: 1, menu: 1, venue: 1, ad03: 1, course: 1, construction: 0, ad04: 0, event: 1, ad11: 0, card: 0 },
  };
  var STORE_KEY = "zzty.web.template.v2";

  function defaults() {
    return {
      theme: "brand",
      layout: "classic",
      sections: Object.assign({}, THEME_SECTIONS.brand),
      surfaces: { site: ORDER.slice() },
      site: { title: "zzty 体育", tagline: "全民健身 · 智慧场馆" },
    };
  }
  function sanitize(raw) {
    var d = defaults();
    if (!raw || typeof raw !== "object") return d;
    var o = {
      theme: THEME_SECTIONS[raw.theme] ? raw.theme : d.theme,
      layout: LAYOUTS.some(function (l) { return l.id === raw.layout; }) ? raw.layout : d.layout,
      sections: {},
      surfaces: {},
      site: {
        title: String((raw.site && raw.site.title) || d.site.title).slice(0, 60),
        tagline: String((raw.site && raw.site.tagline) || d.site.tagline).slice(0, 120),
      },
    };
    SECTIONS.forEach(function (s) {
      var v = raw.sections && raw.sections[s.key];
      o.sections[s.key] = (typeof v === "number" || typeof v === "boolean") ? (v ? 1 : 0) : d.sections[s.key];
    });
    // 官网端分面：只保留本端认识的 key，缺省回退到 ORDER
    var keys = ORDER;
    var given = (raw.surfaces && raw.surfaces.site) || [];
    var list = [];
    (Array.isArray(given) ? given : []).forEach(function (k) {
      if (keys.indexOf(k) >= 0 && list.indexOf(k) < 0) list.push(k);
    });
    o.surfaces.site = list.length ? list : keys.slice();
    return o;
  }
  function loadLocal() {
    try { return sanitize(JSON.parse(localStorage.getItem(STORE_KEY) || "null")); }
    catch (e) { return defaults(); }
  }
  function saveLocal(state) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function clearLocal() { try { localStorage.removeItem(STORE_KEY); } catch (e) {} }

  // ---------------- 真实接口层（对齐小程序 dto） ----------------
  var host = (params.get("api") || "").replace(/\/+$/, "");
  var origin = host || location.origin;
  var V2 = origin + "/zb/api/v2";
  var DL = origin + "/file/api/download/";
  var THUMB512 = origin + "/file/api/download/thumb/512/";
  var THUMB1024 = origin + "/file/api/download/thumb/1024/";

  function fetchJson(url, opts) {
    return fetch(url, opts || {}).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }
  function get(path) {
    return fetchJson(V2 + path, { headers: { Accept: "application/json" } }).then(function (j) {
      if (j && j.ok === false) throw new Error(j.error || "接口错误");
      return j.data;
    });
  }
  function qs(p) {
    var a = [];
    Object.keys(p || {}).forEach(function (k) {
      var v = p[k]; if (v == null || v === "") return;
      a.push(encodeURIComponent(k) + "=" + encodeURIComponent(v));
    });
    return a.join("&");
  }
  // 兼容两种历史前缀：新 Rust `file/api/download/`、旧 Java `api/file/download/`。
  // 富文本里残留的旧路径必须在拼 host 前剥掉，否则会变成
  // `/file/api/download/api/file/download/xxx.jpg` 而 404（对齐小程序 dto.normalize）。
  var STORE_PREFIXES = ["api/file/download/", "file/api/download/"];
  function normalize(p) {
    if (!p) return "";
    var s = String(p).replace(/\\/g, "/").trim();
    if (/^(https?:)?\/\//i.test(s) || s.indexOf("wxfile://") === 0 || s.indexOf("data:") === 0) return s;
    for (var i = 0; i < STORE_PREFIXES.length; i++) {
      var at = s.indexOf(STORE_PREFIXES[i]);
      if (at >= 0) { s = s.slice(at + STORE_PREFIXES[i].length); break; }
    }
    return s.replace(/^\/+/, "");
  }
  function isAbs(s) { return /^(https?:)?\/\//i.test(s); }
  function withPrefix(prefix, rel) {
    var s = normalize(rel); if (!s) return ""; if (isAbs(s)) return s; return prefix + s;
  }
  function filepath(rel) { return withPrefix(DL, rel); }
  function thumb(rel) { return withPrefix(THUMB512, rel); }
  function thumbLarge(rel) { return withPrefix(THUMB1024, rel); }
  // 小程序 pictureUrl：PNG 是带 alpha 的小图标，取原图保留透明底；其余走 1024 档
  function picture(rel) { return rel && /\.png$/i.test(rel) ? filepath(rel) : thumbLarge(rel); }
  function coverOf(item) { return thumb(item && (item.cover || (item.gallery && item.gallery[0])) || ""); }
  function refId(item) {
    if (!item) return "";
    if (item.legacyId) return String(item.legacyId);
    var id = item._articleId || "", i = id.lastIndexOf("_");
    return i >= 0 ? id.slice(i + 1) : String(id);
  }
  function groupBy(arr, key) {
    var out = [], index = {};
    (arr || []).forEach(function (it) {
      var k = (typeof key === "function" ? key(it) : it[key]) || "";
      if (index[k] === undefined) { index[k] = out.length; out.push({ key: k, list: [] }); }
      out[index[k]].list.push(it);
    });
    return out;
  }
  function dateText(v) { return v ? String(v).slice(0, 10).replace(/-/g, ".") : ""; }

  var API = {
    get: get, raw: fetchJson, v2: V2, filepath: filepath, thumb: thumb, thumbLarge: thumbLarge,
    picture: picture, coverOf: coverOf, refId: refId, groupBy: groupBy, dateText: dateText,
    homeSlots: function () { return get("/home_slot?limit=200"); },
    dict: function (code) { return get("/dict/" + encodeURIComponent(code)); },
    courses: function (p) { return get("/course?" + qs(p)); },
    courseDetail: function (id) { return get("/course/" + encodeURIComponent(id)); },
    venues: function (p) { return get("/venue?" + qs(p)); },
    venueDetail: function (id) { return get("/venue/" + encodeURIComponent(id)); },
    events: function (p) { return get("/event?" + qs(p)); },
    constructions: function (p) { return get("/construction?" + qs(p)); },
    constructionDetail: function (id) { return get("/construction/" + encodeURIComponent(id)); },
    categories: function (scope) { return get("/categories/" + encodeURIComponent(scope)); },
    venueAll: function (p) { return get("/venue?kinds=venue,teambuilding,study&" + qs(p)); },
    company: function () { return get("/company?limit=1"); },
    list: function (kind, p) { return get("/" + encodeURIComponent(kind) + "?" + qs(p)); },
    detail: function (kind, id) { return get("/" + encodeURIComponent(kind) + "/" + encodeURIComponent(id)); },
    eventDetail: function (id) { return get("/event/" + encodeURIComponent(id)); },
  };

  // ---------------- 站点级模板配置（后台可设） ----------------
  // 优先级：?tpl=<url> → GET /zb/api/v2/site_template（后端 site_settings）
  //        → GET <BASE>template.json（零编译的静态站点配置） → null（用本机 localStorage）
  // 是否请求后端端点由 /health 的 `site_template` 能力标记决定：老二进制没有该标记，
  // 直接读静态文件，既不会误把 /site_template 当成业务域 kind，也不会在控制台留 400。
  var SITE_TPL_ENDPOINT = "/site_template";
  var tplCapability = null;
  function hasSiteTemplateApi() {
    if (tplCapability !== null) return Promise.resolve(tplCapability);
    return fetchJson(V2 + "/health", { headers: { Accept: "application/json" } })
      .then(function (j) { tplCapability = !!(j && j.data && j.data.site_template); return tplCapability; })
      .catch(function () { tplCapability = false; return false; });
  }
  function loadSiteTemplate() {
    var override = params.get("tpl");
    if (override) {
      return fetchJson(override, { headers: { Accept: "application/json" }, cache: "no-store" })
        .then(function (j) { return sanitize(j && j.data ? j.data : j); })
        .catch(function () { return null; });
    }
    return hasSiteTemplateApi().then(function (cap) {
      var urls = [];
      if (cap) urls.push(V2 + SITE_TPL_ENDPOINT);
      urls.push(BASE + "template.json");
      return urls.reduce(function (chain, url) {
        return chain.then(function (found) {
          if (found) return found;
          return fetchJson(url, { headers: { Accept: "application/json" }, cache: "no-store" })
            .then(function (j) {
              var raw = j && j.data ? j.data : j;
              // 接口返回 {} 表示后台尚未配置，继续回退到静态文件
              if (!raw || typeof raw !== "object" || !Object.keys(raw).length) return null;
              return sanitize(raw);
            })
            .catch(function () { return null; });
        });
      }, Promise.resolve(null));
    });
  }
  // 从管理台 localStorage 里尽力取 JWT（不同版本的 key 都试一遍）
  function adminToken() {
    var keys = ["auth_token", "zzty_token", "auth-token", "token", "accessToken", "zzty.auth.token"];
    for (var i = 0; i < keys.length; i++) {
      try { var v = localStorage.getItem(keys[i]); if (v) return v.replace(/^"|"$/g, ""); } catch (e) {}
    }
    try {
      var raw = localStorage.getItem("auth-storage") || localStorage.getItem("zzty-auth");
      if (raw) {
        var o = JSON.parse(raw);
        var t = o && (o.token || (o.state && o.state.token));
        if (t) return t;
      }
    } catch (e) {}
    return params.get("adminToken") || "";
  }
  // 保存为全站模板：POST /zb/api/v2/site_template（需 owner/editor 或 X-Admin-Token）
  function saveSiteTemplate(state) {
    var token = adminToken();
    if (!token) return Promise.resolve({ ok: false, msg: "未检测到管理台登录，请先登录后台；或导出配置覆盖服务器 template.json" });
    return hasSiteTemplateApi().then(function (cap) {
      if (!cap) return { ok: false, msg: "后端尚未部署 /site_template（需本机 cargo build 重启）；可先导出 template.json 覆盖服务器文件" };
      return fetch(V2 + SITE_TPL_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token,
                   "X-Admin-Token": params.get("adminToken") || "" },
        body: JSON.stringify(state),
      }).then(function (r) {
        if (!r.ok) return { ok: false, msg: "保存失败 HTTP " + r.status + "（后端是否已重建并部署 /site_template？）" };
        return { ok: true, msg: "已保存到后台，全站生效 ✓" };
      }).catch(function (e) { return { ok: false, msg: "保存失败：" + (e && e.message || e) }; });
    });
  }
  function downloadTemplate(state) {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "template.json"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  // ---------------- 纯函数工具 ----------------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(html) {
    var t = document.createElement("template"); t.innerHTML = String(html).trim();
    return t.content.firstElementChild;
  }
  function img(src, cls, alt) {
    if (!src) return "";
    // 不用 loading="lazy"：全站图片不足 30 张且都已走缩略图接口，懒加载只会让
    // 快速滚动 / 整页截图出现空白区块，收益为负。
    return '<img class="' + esc(cls || "") + '" src="' + esc(src) + '" alt="' + esc(alt || "") +
      '" onerror="this.style.display=\'none\'">';
  }
  // 富文本只有去标签后确有正文才展示，挡住测试库里 content="2" 这类脏值
  // 纯文本化：摘要/正文里常有 &nbsp;、标签残留，直接 esc 会把 "&nbsp;" 原样显示
  function plain(v) {
    var s = String(v == null ? "" : v);
    s = s.replace(/<[^>]+>/g, " ");
    s = s.replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'");
    return s.replace(/\s+/g, " ").trim();
  }
  function meaningful(html) {
    return String(html || "").replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").trim().length >= 8;
  }
  function safeTags(t) { try { var a = JSON.parse(t); return Array.isArray(a) ? a : [t]; } catch (e) { return t ? [t] : []; } }
  // 富文本图片路径重写（对齐小程序 dto.rich）：把正文里残留的旧 Java 前缀
  // `/api/file/download/...`（以及不带 host 的新前缀）补成完整的附件 URL。
  function rich(html) {
    var re = /(https?:\/\/[^\s"'`<>]*?)?\/?(?:api\/file\/download|file\/api\/download)\/[^\s"'`<>]*/gi;
    return String(html == null ? "" : html).replace(re, function (m) { return filepath(m); });
  }

  // 小程序 link（/pages/xxx?tab=01&id=4）→ 官网自己的 hash 路由。
  // 参数（tab 分类 / id 详情）尽量带过去，能直接落到对应列表筛选项或详情页。
  function slotToRoute(link) {
    var s = String(link || "");
    if (!s) return "#/course";
    var tab = (s.match(/[?&]tab=([^&#]+)/) || [])[1] || "";
    var q = tab ? "?tab=" + encodeURIComponent(tab) : "";
    if (s.indexOf("course") >= 0 || s.indexOf("train") >= 0) return "#/course" + q;
    if (s.indexOf("site/list") >= 0 || s.indexOf("venue") >= 0) return "#/venue" + q;
    // 小程序那套 id 与 CMS 的 legacyId 不是同一空间（goods?id=4 / site/info?id=1 都可能
    // 在站内没有对应记录），所以只落到栏目列表，详情一律从列表点进去拿真实 id。
    if (s.indexOf("site/info") >= 0 || s.indexOf("construction") >= 0) return "#/construction";
    if (s.indexOf("event") >= 0) return "#/event";
    if (s.indexOf("goods") >= 0) return "#/gear";
    if (s.indexOf("partner") >= 0) return "#/buddy";
    if (s.indexOf("channels") >= 0) return "#/tutorial";
    if (s.indexOf("card") >= 0) return "#/card";
    if (s.indexOf("company") >= 0 || s.indexOf("my") >= 0) return "#/company";
    return "#/course";
  }
  // 站内链接：外链原样返回，其余落到官网自己的页（不再把访客送去 H5）
  function siteLink(link) {
    var s = String(link || "").trim();
    if (/^https?:\/\//i.test(s)) return s;
    if (/^#\//.test(s)) return s;
    return slotToRoute(s);
  }
  // H5 基址：正式部署同源 /H5；8091 静态预览自动指向 8090；?h5= 可覆盖
  var H5_BASE = (function () {
    var o = params.get("h5");
    if (o) return o.replace(/\/+$/, "") + "/";
    if (location.port === "8091") return "http://127.0.0.1:8090/";
    return "/H5";
  })();
  function h5Url(route) { return H5_BASE + (route || ""); }

  NS.core = {
    params: params, BASE: BASE, SLOT_NAMES: SLOT_NAMES,
    THEMES: THEMES, LAYOUTS: LAYOUTS, SECTIONS: SECTIONS, ORDER: ORDER,
    THEME_SECTIONS: THEME_SECTIONS, STORE_KEY: STORE_KEY,
    defaults: defaults, sanitize: sanitize, loadLocal: loadLocal, saveLocal: saveLocal, clearLocal: clearLocal,
    loadSiteTemplate: loadSiteTemplate, saveSiteTemplate: saveSiteTemplate, downloadTemplate: downloadTemplate,
    API: API, esc: esc, el: el, img: img, meaningful: meaningful, safeTags: safeTags, rich: rich, plain: plain,
    slotToRoute: slotToRoute, siteLink: siteLink, h5Url: h5Url, H5_BASE: H5_BASE,
  };
})();
