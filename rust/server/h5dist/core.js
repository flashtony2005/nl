/* ============================================================
   core.js —— H5 基础层：配置 / 真实接口 / dto / 站点模板
   零 DOM 渲染、零事件绑定，只暴露 window.H5C。
   数据契约与 zzty-mini（utils/dto.js、api/api.js）完全同构。
   ============================================================ */
(function () {
  "use strict";
  var params = new URLSearchParams(location.search);
  var BASE = window.__BASE__ || "/";           // 运行时算出的绝对基址（含尾斜杠）
  var host = (params.get("api") || "").replace(/\/+$/, "");
  var origin = host || location.origin;
  var V2 = origin + "/zb/api/v2";
  var DL = origin + "/file/api/download/";
  var THUMB512 = origin + "/file/api/download/thumb/512/";
  var THUMB1024 = origin + "/file/api/download/thumb/1024/";

  // 小程序同款静态素材已复制进 h5dist/images，静态预览/子路径部署都能显示
  function asset(name) { return BASE + "images/" + name; }

  var SLOT_NAMES = {
    "01": "轮播图", "02": "功能菜单", "03": "赛事招商 / 广告招募", "04": "体育用品",
    "05": "真珠体育视频", "06": "服务入口 · 左", "07": "服务入口 · 右上",
    "08": "服务入口 · 右下", "09": "停车券", "10": "联系电话", "11": "视频号教学",
  };
  // 后台模板（官网 / H5 共用一份 site_settings.web_home_template）
  var THEMES = {
    brand:  { brand: "#3C6FE3", dark: "#2E5BC4", soft: "#EEF3FD" },
    energy: { brand: "#FF6A2C", dark: "#E2571B", soft: "#FFF1E9" },
    green:  { brand: "#0F9D63", dark: "#0A7D4E", soft: "#E8F7F0" },
  };
  // 与官网 SECTIONS 同名，额外补上小程序独有的 05 真珠体育视频区
  // 与 zzty-mini/pages/index/index.wxml 的区块一一对应（不再包含小程序首页没有的 construction/event/card）
  var SECTIONS = ["search", "hero", "menu", "venue", "ad03", "course", "ad04", "ad11", "video"];
  // 本端标识：后台的 surfaces.h5 决定这一端显示哪些区块、什么顺序。
  var SURFACE = "h5";
  function defaults() {
    var s = {};
    SECTIONS.forEach(function (k) { s[k] = 1; });
    var sf = {};
    sf[SURFACE] = SECTIONS.slice();
    return { theme: "brand", layout: "classic", sections: s, surfaces: sf,
             site: { title: "zzty 体育", tagline: "全民健身 · 智慧场馆" } };
  }
  function sanitize(raw) {
    var d = defaults();
    if (!raw || typeof raw !== "object") return d;
    var o = {
      theme: THEMES[raw.theme] ? raw.theme : d.theme,
      layout: String(raw.layout || d.layout),
      sections: {},
      surfaces: {},
      site: {
        title: String((raw.site && raw.site.title) || d.site.title).slice(0, 60),
        tagline: String((raw.site && raw.site.tagline) || d.site.tagline).slice(0, 120),
      },
    };
    SECTIONS.forEach(function (k) {
      var v = raw.sections && raw.sections[k];
      // 后台老配置没有 video 键时保持默认开启，不误关小程序真珠体育区
      o.sections[k] = (v === undefined || v === null) ? d.sections[k] : (v ? 1 : 0);
    });
    // surfaces 只认本端支持过的 key，避免历史脏配置把页面搞乱
    var order = (raw.surfaces && raw.surfaces[SURFACE]) || [];
    var list = [];
    (Array.isArray(order) ? order : []).forEach(function (k) {
      if (SECTIONS.indexOf(k) >= 0 && list.indexOf(k) < 0) list.push(k);
    });
    o.surfaces[SURFACE] = list.length ? list : d.surfaces[SURFACE];
    return o;
  }

  // ---------------- 接口层 ----------------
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
  // 兼容历史前缀：新 Rust file/api/download/、旧 Java api/file/download/。
  // 富文本里残留的旧路径必须先剥掉，否则会拼成双重前缀而 404（对齐小程序 dto.normalize）。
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
  // 小程序 pictureUrl：PNG 是带 alpha 的 3D 图标，取原图保留透明底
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
  function take(arr, n) { return (arr || []).slice(0, n == null ? (arr || []).length : n); }
  function dateText(v) { return v ? String(v).slice(0, 10).replace(/-/g, ".") : ""; }

  var API = {
    get: get, raw: fetchJson, v2: V2, qs: qs,
    filepath: filepath, thumb: thumb, thumbLarge: thumbLarge, picture: picture,
    coverOf: coverOf, refId: refId, groupBy: groupBy, take: take, dateText: dateText,
    homeSlots: function () { return get("/home_slot?limit=200"); },
    homeSlotsByType: function (t) { return get("/home_slot?slotType=" + encodeURIComponent(t) + "&limit=100"); },
    dict: function (c) { return get("/dict/" + encodeURIComponent(c)); },
    categories: function (s) { return get("/categories/" + encodeURIComponent(s)); },
    courses: function (p) { return get("/course?" + qs(p)); },
    courseDetail: function (id) { return get("/course/" + encodeURIComponent(id)); },
    venues: function (p) { return get("/venue?" + qs(p)); },
    venueAll: function (p) { return get("/venue?kinds=venue,teambuilding,study&" + qs(p)); },
    venueDetail: function (id) { return get("/venue/" + encodeURIComponent(id)); },
    events: function (p) { return get("/event?" + qs(p)); },
    // 场地建设：首页「工程展示」区块的数据源（与后台 construction 域同源）
    constructions: function (p) { return get("/construction?" + qs(p)); },
    eventDetail: function (id) { return get("/event/" + encodeURIComponent(id)); },
    company: function (id) { return get(id ? "/company/" + encodeURIComponent(id) : "/company?limit=1"); },
    // 声明式渲染：按内容绑定的描述版本下发 ui + 归一化数据。
    // ?preview=<versionId> 由后台可视化编排注入，用于预览未发布的草稿。
    renderDetail: function (kind, id) {
      var pv = params.get("preview") || "";
      return get("/render/" + encodeURIComponent(kind) + "/" + encodeURIComponent(id) +
        (pv ? "?preview=" + encodeURIComponent(pv) : ""));
    },
    me: function () {
      var token = "";
      try { token = localStorage.getItem("zzty_token") || ""; } catch (e) {}
      return fetchJson(origin + "/api/user/me", {
        headers: { Accept: "application/json", Authorization: token ? "Bearer " + token : "" },
      }).then(function (j) {
        if (j && j.ok === false) throw new Error(j.error || "未登录");
        return j.data;
      });
    },
  };

  // ---------------- 站点模板：后台 DB > 静态兜底 > 内置默认 ----------------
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
      return fetchJson(override, { cache: "no-store" })
        .then(function (j) { return sanitize(j && j.data ? j.data : j); })
        .catch(function () { return defaults(); });
    }
    return hasSiteTemplateApi().then(function (cap) {
      var urls = [];
      if (cap) urls.push(V2 + "/site_template");
      urls.push(BASE + "template.json");
      return urls.reduce(function (chain, url) {
        return chain.then(function (found) {
          if (found) return found;
          return fetchJson(url, { cache: "no-store" }).then(function (j) {
            var raw = j && j.data ? j.data : j;
            if (!raw || typeof raw !== "object" || !Object.keys(raw).length) return null;
            return sanitize(raw);
          }).catch(function () { return null; });
        });
      }, Promise.resolve(null));
    }).then(function (s) { return s || defaults(); });
  }
  function applyTheme(state) {
    var t = THEMES[state.theme] || THEMES.brand;
    var r = document.documentElement;
    r.style.setProperty("--brand", t.brand);
    r.style.setProperty("--brand-d", t.dark);
    r.style.setProperty("--brand-soft", t.soft);
    document.body.setAttribute("data-theme", state.theme);
  }

  // ---------------- 小程序 link → H5 hash 路由 ----------------
  // 支持 ?tab= 深链（8 宫格 / 服务入口点击后直接选中对应分类），
  // 详情页带 id 时直接进详情；H5 没有对应页的一律回首页，不留死链。
  function slotToRoute(link) {
    if (!link) return "#/home";
    var s = String(link).trim();
    var tab = (s.match(/[?&]tab=([^&]+)/) || [])[1] || "";
    var id = (s.match(/[?&]id=([^&]+)/) || [])[1] || "";
    var q = tab ? "?tab=" + encodeURIComponent(tab) : "";
    if (/\/detail/.test(s)) {
      if (s.indexOf("course") >= 0 || s.indexOf("train") >= 0) return id ? "#/course/" + id : "#/course";
      if (s.indexOf("site") >= 0 || s.indexOf("venue") >= 0) return id ? "#/venue/" + id : "#/venue";
      if (s.indexOf("event") >= 0) return id ? "#/event/" + id : "#/event";
      if (s.indexOf("company") >= 0) return id ? "#/company/" + id : "#/me";
      return "#/home"; // goods / channels / partner / study 等在 H5 无对应页
    }
    if (s.indexOf("course") >= 0 || s.indexOf("train") >= 0) return "#/course" + q;
    if (s.indexOf("site") >= 0 || s.indexOf("venue") >= 0 || s.indexOf("construction") >= 0) return "#/venue" + q;
    if (s.indexOf("event") >= 0) return "#/event" + q;
    if (s.indexOf("card") >= 0 || s.indexOf("lqtcq") >= 0) return "#/card";
    if (s.indexOf("company") >= 0 || s.indexOf("my") >= 0) return "#/me";
    return "#/home";
  }
  function slotHref(slot) {
    var link = String((slot && slot.link) || "").trim();
    if (/^[\d\-+\s()]{6,}$/.test(link)) return "tel:" + link.replace(/\s/g, "");
    if (/小程序:\/\//.test(link)) return "";        // 跳别的小程序：H5 不支持
    if (/^https?:\/\//i.test(link)) return link;
    return slotToRoute(link);
  }

  // ---------------- 首页数据（一次并发，前端按字典分组） ----------------
  function loadData() {
    return Promise.all([
      API.homeSlots().catch(function () { return []; }),
      API.dict("sytpsplx").catch(function () { return []; }),
      API.courses({ featured: 1, limit: 200 }).catch(function () { return []; }),
      API.events({ limit: 5 }).catch(function () { return []; }),
      API.constructions({ limit: 6 }).catch(function () { return []; }),
    ]).then(function (res) {
      var rows = res[0] || [], types = res[1] || [], courses = res[2] || [], events = res[3] || [];
      var builds = res[4] || [];
      var codes = types.map(function (t) { return String((t && (t.code != null ? t.code : t.value)) || ""); }).filter(Boolean);
      if (!codes.length) {
        codes = Array.from(new Set(rows.map(function (r) { return String(r.slotType || ""); }))).filter(Boolean);
      }
      var groups = {}, names = {};
      types.forEach(function (t) { names[String(t.code)] = t.name; });
      codes.forEach(function (c) { groups[c] = []; });
      rows.forEach(function (r) {
        var k = String(r.slotType || "");
        if (!groups[k]) groups[k] = [];
        groups[k].push(r);
      });
      var courseTabs = API.groupBy(courses, "category").map(function (g) {
        return {
          code: String(g.key),
          name: (g.list[0] && g.list[0].categoryName) || String(g.key) || "其他",
          list: API.take(g.list, 5),
        };
      });
      return {
        slots: rows, groups: groups, slotNames: Object.assign({}, SLOT_NAMES, names),
        courseTabs: courseTabs, events: API.take(events, 5), courses: courses,
        constructions: API.take(builds, 6),
      };
    });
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
  // 不用 loading="lazy"：移动端快速滚动 / 整页截图会出现空白区块
  // 第 4 参数 extra 用于编辑态的 data-edit 埋点，正常访问为空。
  function img(src, cls, alt, extra) {
    if (!src) return "";
    return '<img class="' + esc(cls || "") + '" src="' + esc(src) + '" alt="' + esc(alt || "") +
      '" onerror="this.style.display=\'none\'"' + (extra || "") + '>';
  }
  function meaningful(html) {
    return String(html || "").replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").trim().length >= 8;
  }
  function safeTags(t) {
    if (Array.isArray(t)) return t;
    try { var a = JSON.parse(t); return Array.isArray(a) ? a : (t ? [t] : []); }
    catch (e) { return t ? [t] : []; }
  }
  // 富文本图片路径重写（对齐小程序 dto.rich）
  function rich(html) {
    var re = /(https?:\/\/[^\s"'`<>]*?)?\/?(?:api\/file\/download|file\/api\/download)\/[^\s"'`<>]*/gi;
    var s = String(html == null ? "" : html).replace(re, function (m) { return filepath(m); });
    // 后台正文里常混用 markdown 图片 ![1.jpg](/api/file/download/xxx.jpg)，
    // 先重写成可访问 URL 再转成 <img>，否则详情页会显示一串原始标记。
    return s.replace(/!\[([^\]]*)\]\(([^\s)]+)\)/g, function (m, alt, url) {
      return '<img src="' + esc(url) + '" alt="' + esc(alt) + '">';
    });
  }
  // ---------------- 可视化编辑埋点 ----------------
  // 只有 ?edit=1 才输出 data-edit，正常访问零开销。
  // 格式：kind|id|field|label —— 后台模拟器据此拉详情、改字段、回写。
  var EDIT_MODE = params.get("edit") === "1";
  function editAttr(kind, item, field, label) {
    if (!EDIT_MODE || !item) return "";
    var id = refId(item);
    if (!id) return "";
    return ' data-edit="' + esc([kind, id, field, label || field].join("|")) + '"';
  }
  function skeleton(msg) { return el('<div class="skeleton">' + esc(msg || "加载中…") + "</div>"); }
  function errorBox(err, retry) {
    var node = el('<div class="empty">加载失败：' + esc(err && err.message || err) +
      '<br><button class="btn" data-retry="1">重试</button></div>');
    var b = node.querySelector("[data-retry]");
    if (b) b.addEventListener("click", function () { retry && retry(); });
    return node;
  }

  window.H5C = {
    params: params, BASE: BASE, asset: asset, origin: origin,
    SLOT_NAMES: SLOT_NAMES, THEMES: THEMES, SECTIONS: SECTIONS,
    defaults: defaults, sanitize: sanitize, loadSiteTemplate: loadSiteTemplate, applyTheme: applyTheme,
    API: API, loadData: loadData, slotToRoute: slotToRoute, slotHref: slotHref,
    esc: esc, el: el, img: img, meaningful: meaningful, safeTags: safeTags, rich: rich,
    // 图片/时间工具：render.js（声明式渲染器）需要按同一套规则拼 URL，
    // 否则 H5 详情与小程序会出现「一边能显示、一边裂图」。
    thumb: thumb, thumbLarge: thumbLarge, filepath: filepath, picture: picture,
    dateText: dateText, refId: refId,
    skeleton: skeleton, errorBox: errorBox,
    EDIT_MODE: EDIT_MODE, editAttr: editAttr,
  };
})();
