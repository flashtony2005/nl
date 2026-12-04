/* ============================================================
   render.js —— 声明式渲染器（H5 端）
   输入：/zb/api/v2/render/{kind}/{id} 返回的 { meta, ui, data }
   规则：ui.components 是扁平邻接表，靠 id + children 组合；props 里的
        {"$bind":"/path"} 指向 data，visibleIf 决定显隐，actions 只认白名单。
   设计：未知组件按 fallback 降级（默认 HIDE），绝不抛异常导致整页白屏。
   ============================================================ */
(function () {
  "use strict";
  var C = window.H5C;
  if (!C) return;
  var esc = C.esc;

  // ── 数据求值 ─────────────────────────────────────────────
  /** 按 `/a/b/0/c` 取 data；支持数组下标。 */
  function resolve(data, path) {
    var p = String(path || "").replace(/^\//, "");
    if (!p) return data;
    var cur = data;
    var segs = p.split("/");
    for (var i = 0; i < segs.length; i++) {
      if (cur == null) return undefined;
      cur = cur[segs[i]];
    }
    return cur;
  }

  /** 递归求值：$bind 取数据，其余原样；数组/对象逐项处理。 */
  function evalValue(v, ctx) {
    if (Array.isArray(v)) return v.map(function (x) { return evalValue(x, ctx); });
    if (v && typeof v === "object") {
      if (typeof v.$bind === "string") {
        var p = v.$bind;
        if (p.indexOf("$item/") === 0) return resolve(ctx.item || {}, p.slice(6));
        if (p === "$item") return ctx.item;
        return resolve(ctx.data, p);
      }
      var o = {};
      Object.keys(v).forEach(function (k) { o[k] = evalValue(v[k], ctx); });
      return o;
    }
    return v;
  }

  function isEmpty(x) {
    if (x == null) return true;
    if (typeof x === "string") return x.trim() === "";
    if (Array.isArray(x)) return x.length === 0;
    if (typeof x === "object") return Object.keys(x).length === 0;
    return false;
  }

  /** visibleIf 只开放 6 个安全操作符，不做 eval。 */
  function evalVisible(cond, ctx) {
    if (cond == null) return true;
    if (cond === true || cond === false) return cond;
    var left = evalValue({ $bind: cond.$bind }, ctx);
    var right = cond.value;
    switch (cond.op) {
      case "notEmpty": return !isEmpty(left);
      case "empty": return isEmpty(left);
      case "eq": return String(left) === String(right);
      case "neq": return String(left) !== String(right);
      case "gt": return Number(left) > Number(right);
      case "lt": return Number(left) < Number(right);
      default: return !isEmpty(left);
    }
  }

  // ── 编辑态埋点（后台模拟器点选改字段） ───────────────────
  // 协议：data-edit="kind|id|field|label"，与 home.js / app.js 的 C.editAttr 完全一致。
  // 字段名从 $bind 路径反推：/ext/ageRange → ageRange、/title → title。
  // 只支持「标量字段」；/media、/relations、/categories 这类结构不埋点 ——
  // 模拟器是按字段名整对象回写的，把结构当成字符串改会写坏数据。
  function bindPath(v) {
    return v && typeof v === "object" && typeof v.$bind === "string" ? v.$bind : null;
  }
  function fieldOfPath(path) {
    if (!path) return null;
    if (path.indexOf("/ext/") === 0) {
      var f = path.slice(5);
      return f.indexOf("/") >= 0 ? null : f;
    }
    if (path === "/title" || path === "/summary" || path === "/content") return path.slice(1);
    return null;
  }
  // 已知字段的中文名：模拟器侧边栏直接展示这个标签
  var FIELD_LABELS = {
    title: "标题", summary: "摘要", content: "正文", price: "价格", cover: "封面图",
  };
  function markEdit(node, ctx, field, label) {
    if (!ctx.edit || !field || !ctx.kind || !ctx.id) return;
    var text = label || FIELD_LABELS[field] || field;
    node.setAttribute("data-edit", [ctx.kind, ctx.id, field, text].join("|"));
  }

  // ── 单位换算：designWidth 750 基准 ────────────────────────
  function applyStyle(node, style, scale) {
    if (!style) return;
    Object.keys(style).forEach(function (k) {
      var v = style[k];
      var css = k.replace(/[A-Z]/g, function (m) { return "-" + m.toLowerCase(); });
      if (typeof v === "number") {
        node.style.setProperty(css, (v * scale).toFixed(2) + "px");
      } else {
        node.style.setProperty(css, v);
      }
    });
  }

  /** 纯文本化：值里混进 HTML（有些 ext 字段存的是富文本片段）时别把标签当字显示 */
  function plain(v) {
    if (v == null) return "";
    var s = String(v);
    if (s.indexOf("<") >= 0 && s.indexOf(">") > s.indexOf("<")) {
      return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    }
    return s;
  }

  function toast(msg) {
    var old = document.querySelector(".h5-toast");
    if (old) old.remove();
    var t = document.createElement("div");
    t.className = "h5-toast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }

  // ── 声明式动作（白名单） ──────────────────────────────────
  function doAction(a, ctx) {
    var p = evalValue(a.payload || {}, ctx);
    switch (a.type) {
      case "NAVIGATE_CONTENT":
        if (p.kind && p.id != null) location.hash = "#/" + p.kind + "/" + p.id;
        break;
      case "NAVIGATE_PAGE":
        if (p.url) location.hash = String(p.url).charAt(0) === "#" ? p.url : "#" + p.url;
        break;
      case "OPEN_LOCATION":
        if (p.lat != null && p.lng != null) {
          window.open(
            "https://uri.amap.com/marker?position=" + p.lng + "," + p.lat +
              "&name=" + encodeURIComponent(p.name || ""), "_blank", "noopener");
        } else if (p.address) {
          window.open("https://uri.amap.com/search?keyword=" + encodeURIComponent(p.address), "_blank", "noopener");
        }
        break;
      case "MAKE_PHONE_CALL":
        if (p.phoneNumber) location.href = "tel:" + p.phoneNumber;
        break;
      case "OPEN_FEED":
        toast("视频号卡片仅小程序可见");
        break;
      case "OPEN_MINIPROGRAM":
        toast("外部小程序仅真机可见");
        break;
      case "PREVIEW_IMAGE":
        if (p.url) window.open(p.url, "_blank", "noopener");
        break;
      default:
        break;
    }
  }

  function bindActions(node, actions, name, ctx) {
    var list = actions && actions[name];
    if (!list || !list.length) return;
    node.style.cursor = "pointer";
    node.addEventListener("click", function (e) {
      e.stopPropagation();
      // 列表项点击时把当前项放进 ctx，供 $item 取值
      var item = node.__item;
      list.forEach(function (a) { doAction(a, item ? { data: ctx.data, item: item } : ctx); });
    });
  }

  // ── 组件实现 ─────────────────────────────────────────────
  var COMPONENTS = {};

  // 图标名 → 字符。小程序端用同一套名字映射本地图标资源。
  var ICONS = {
    user: "👤", clock: "🕐", pin: "📍", location: "📍", phone: "📞",
    tag: "🏷️", price: "💰", money: "💰", calendar: "📅", star: "⭐", dot: "•"
  };
  function iconOf(name) {
    if (!name) return "•";
    if (ICONS[name]) return ICONS[name];
    return String(name).length <= 2 ? name : "•";
  }

  function div(cls) {
    var d = document.createElement("div");
    if (cls) d.className = cls;
    return d;
  }

  COMPONENTS.Container = function (node, ctx, children) {
    var d = div("r-container");
    applyStyle(d, node.style, ctx.scale);
    children.forEach(function (c) { d.appendChild(c); });
    return d;
  };

  COMPONENTS.Text = function (node, ctx) {
    var v = evalValue(node.props && node.props.content, ctx);
    var d = div("r-text");
    d.textContent = v == null ? "" : String(v);
    markEdit(d, ctx, fieldOfPath(bindPath(node.props && node.props.content)), null);
    applyStyle(d, node.style, ctx.scale);
    return d;
  };

  COMPONENTS.TagGroup = function (node, ctx) {
    var items = evalValue(node.props && node.props.items, ctx) || [];
    var d = div("r-tags");
    (Array.isArray(items) ? items : []).forEach(function (t) {
      var s = document.createElement("span");
      s.className = "r-tag";
      s.textContent = typeof t === "string" ? t : (t && t.name) || "";
      d.appendChild(s);
    });
    applyStyle(d, node.style, ctx.scale);
    return d;
  };

  COMPONENTS.InfoRow = function (node, ctx) {
    var p = evalValue(node.props || {}, ctx);
    // 值去标签后为空就不渲染：否则会留下一条只有名称的空行
    if (!plain(p.value)) return null;
    var d = div("r-row");
    var ic = div("r-row-icon");
    ic.textContent = iconOf(p.icon);
    var label = div("r-row-label");
    label.textContent = p.label || "";
    var val = div("r-row-value");
    val.textContent = plain(p.value);
    d.appendChild(ic); d.appendChild(label); d.appendChild(val);
    markEdit(d, ctx, fieldOfPath(bindPath(node.props && node.props.value)), p.label);
    bindActions(d, node.actions, "onTap", ctx);
    applyStyle(d, node.style, ctx.scale);
    return d;
  };

  COMPONENTS.PriceHeader = function (node, ctx) {
    var p = evalValue(node.props || {}, ctx);
    var d = div("r-price");
    var amount = document.createElement("span");
    amount.className = "r-price-num";
    amount.textContent = "¥" + (p.amountYuan != null ? p.amountYuan : "");
    d.appendChild(amount);
    if (p.hot) {
      var hot = document.createElement("span");
      hot.className = "r-price-hot";
      hot.textContent = "热销";
      d.appendChild(hot);
    }
    if (bindPath(node.props && node.props.amountYuan) === "/priceYuan") {
      markEdit(d, ctx, "price", "价格");
    }
    applyStyle(d, node.style, ctx.scale);
    return d;
  };

  COMPONENTS.RichText = function (node, ctx) {
    var p = evalValue(node.props || {}, ctx);
    var d = div("rich r-rich");
    d.innerHTML = C.rich ? C.rich(p.html || p.content || "") : String(p.html || "");
    markEdit(d, ctx, fieldOfPath(bindPath(node.props && (node.props.html || node.props.content))), null);
    applyStyle(d, node.style, ctx.scale);
    return d;
  };

  COMPONENTS.RichTextTabs = function (node, ctx) {
    var p = evalValue(node.props || {}, ctx);
    var tabs = Array.isArray(p.tabs) ? p.tabs : [];
    // 埋点要用「求值前」的 tabs —— 求值后 html 已经变成正文，拿不到 $bind 路径
    var rawTabs = (node.props && node.props.tabs) || [];
    var wrap = div("r-tabs");
    var bar = div("r-tabs-bar");
    var body = div("r-tabs-body");
    tabs.forEach(function (t, i) {
      var b = document.createElement("button");
      b.className = "r-tab" + (i === 0 ? " is-active" : "");
      b.textContent = t.label || "页签" + (i + 1);
      var pane = div("r-tab-pane" + (i === 0 ? " is-active" : ""));
      pane.innerHTML = C.rich ? C.rich(t.html || "") : String(t.html || "");
      var raw = rawTabs[i] || {};
      markEdit(pane, ctx, fieldOfPath(bindPath(raw.html)), t.label || "页签");
      b.addEventListener("click", function () {
        bar.querySelectorAll(".r-tab").forEach(function (x) { x.classList.remove("is-active"); });
        body.querySelectorAll(".r-tab-pane").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        pane.classList.add("is-active");
      });
      bar.appendChild(b);
      body.appendChild(pane);
    });
    wrap.appendChild(bar);
    wrap.appendChild(body);
    applyStyle(wrap, node.style, ctx.scale);
    return wrap;
  };

  COMPONENTS.HeroMedia = function (node, ctx) {
    var p = evalValue(node.props || {}, ctx);
    var images = (Array.isArray(p.images) ? p.images : []).filter(Boolean);
    var videos = (Array.isArray(p.videos) ? p.videos : []).filter(Boolean);
    var wrap = div("r-hero");
    if (videos.length) {
      var v = document.createElement("video");
      v.src = C.filepath(videos[0]);
      v.controls = true;
      v.playsInline = true;
      if (images.length) v.poster = C.thumbLarge(images[0]);
      wrap.appendChild(v);
    } else if (images.length) {
      var main = document.createElement("img");
      main.className = "r-hero-img";
      main.src = C.thumbLarge(images[0]);
      main.alt = "";
      wrap.appendChild(main);
      if (images.length > 1) {
        var thumbs = div("r-hero-thumbs");
        images.slice(0, 5).forEach(function (g, i) {
          var t = document.createElement("img");
          t.className = "r-hero-thumb" + (i === 0 ? " is-active" : "");
          t.src = C.thumb(g);
          t.alt = "";
          t.addEventListener("click", function () {
            main.src = C.thumbLarge(g);
            thumbs.querySelectorAll(".r-hero-thumb").forEach(function (x) { x.classList.remove("is-active"); });
            t.classList.add("is-active");
          });
          thumbs.appendChild(t);
        });
        wrap.appendChild(thumbs);
      }
    } else if (p.fallbackCover) {
      var f = document.createElement("img");
      f.className = "r-hero-img";
      f.src = C.thumbLarge(p.fallbackCover);
      f.alt = "";
      wrap.appendChild(f);
    }
    // 附件是整组替换语义，改 cover 不会影响展示 —— 这种情况不埋点，避免"改了没反应"
    if (ctx.mediaSource !== "attachment") {
      markEdit(wrap, ctx, "cover", "封面图");
    }
    applyStyle(wrap, node.style, ctx.scale);
    return wrap;
  };

  COMPONENTS.VideoPlayer = function (node, ctx) {
    var p = evalValue(node.props || {}, ctx);
    var v = document.createElement("video");
    v.className = "r-video";
    v.src = C.filepath(p.src || "");
    v.controls = true;
    v.playsInline = true;
    if (p.poster) v.poster = C.thumbLarge(p.poster);
    applyStyle(v, node.style, ctx.scale);
    return v;
  };

  COMPONENTS.WechatFeedCard = function (node, ctx) {
    var d = div("r-feedcard");
    d.textContent = "视频号内容（小程序内可直接播放）";
    applyStyle(d, node.style, ctx.scale);
    return d;
  };

  COMPONENTS.SpecList = function (node, ctx) {
    var p = evalValue(node.props || {}, ctx);
    var items = Array.isArray(p.items) ? p.items : [];
    var wrap = div("r-specs");
    if (p.title) {
      var h = div("r-specs-title");
      h.textContent = p.title;
      wrap.appendChild(h);
    }
    items.forEach(function (it) {
      var row = div("r-spec-row");
      var n = document.createElement("span");
      n.className = "r-spec-name";
      n.textContent = it.name || it.title || "";
      var pr = document.createElement("span");
      pr.className = "r-spec-price";
      pr.textContent = it.priceText ? "¥" + it.priceText : "";
      row.appendChild(n); row.appendChild(pr);
      wrap.appendChild(row);
    });
    applyStyle(wrap, node.style, ctx.scale);
    return wrap;
  };

  COMPONENTS.VenueLinkCard = function (node, ctx) {
    var p = evalValue(node.props || {}, ctx);
    var items = Array.isArray(p.venues) ? p.venues : (Array.isArray(p.items) ? p.items : []);
    var wrap = div("r-venues");
    if (p.title) {
      var h = div("r-venues-title");
      h.textContent = p.title;
      wrap.appendChild(h);
    }
    items.forEach(function (it) {
      var card = div("r-venue");
      card.__item = it;
      if (it.cover) {
        var im = document.createElement("img");
        im.src = C.thumb(it.cover);
        im.alt = "";
        card.appendChild(im);
      }
      var info = div("r-venue-info");
      var t = div("r-venue-title");
      t.textContent = it.title || "";
      var a = div("r-venue-addr");
      a.textContent = it.address || "";
      info.appendChild(t); info.appendChild(a);
      card.appendChild(info);
      bindActions(card, node.actions, "onItemTap", ctx);
      wrap.appendChild(card);
    });
    applyStyle(wrap, node.style, ctx.scale);
    return wrap;
  };

  COMPONENTS.LocationCard = function (node, ctx) {
    var p = evalValue(node.props || {}, ctx);
    var d = div("r-location");
    var a = div("r-location-addr");
    a.textContent = p.address || "";
    d.appendChild(a);
    if (p.lat != null && p.lng != null) {
      var b = document.createElement("button");
      b.className = "r-btn r-btn-ghost";
      b.textContent = "导航前往";
      b.addEventListener("click", function () {
        window.open("https://uri.amap.com/marker?position=" + p.lng + "," + p.lat +
          "&name=" + encodeURIComponent(p.name || ""), "_blank", "noopener");
      });
      d.appendChild(b);
    }
    bindActions(d, node.actions, "onNavigate", ctx);
    applyStyle(d, node.style, ctx.scale);
    return d;
  };

  COMPONENTS.FixedActionBar = function (node, ctx) {
    var p = evalValue(node.props || {}, ctx);
    var bar = div("r-actionbar");
    if (p.phone) {
      var call = document.createElement("button");
      call.className = "r-btn r-btn-ghost";
      call.textContent = "电话咨询";
      call.addEventListener("click", function () { location.href = "tel:" + p.phone; });
      bar.appendChild(call);
    }
    var primary = document.createElement("button");
    primary.className = "r-btn r-btn-primary";
    primary.textContent = p.primaryText || "立即咨询";
    bindActions(primary, node.actions, "onPrimaryTap", ctx);
    bar.appendChild(primary);
    return bar;
  };

  // ── 渲染入口 ─────────────────────────────────────────────
  function render(payload, host) {
    var ui = payload && payload.ui;
    var data = (payload && payload.data) || {};
    var meta = (payload && payload.meta) || {};
    if (!ui || !Array.isArray(ui.components) || !ui.components.length) {
      return { ok: false, rendered: 0, skipped: [], reason: "no-ui" };
    }
    var designWidth = Number(ui.designWidth) || 750;
    var width = host.clientWidth || 375;
    var ctx = {
      data: data,
      scale: width / designWidth,
      item: null,
      edit: !!C.EDIT_MODE,
      kind: meta.kind || data.kind || "",
      id: data.id || "",
      mediaSource: (data.media && data.media.source) || "",
    };

    var index = {};
    ui.components.forEach(function (c) { if (c && c.id) index[c.id] = c; });

    var skipped = [];
    function walk(id) {
      var node = index[id];
      if (!node) return null;
      if (!evalVisible(node.visibleIf, ctx)) return null;
      var impl = COMPONENTS[node.type];
      if (!impl) {
        // 未知组件：按 fallback 策略降级，默认隐藏；绝不抛异常
        skipped.push(node.type);
        if (node.fallback && node.fallback.strategy === "RENDER_COMPONENT") {
          var ph = div("r-unknown");
          ph.textContent = "暂不支持：" + node.type;
          return ph;
        }
        return null;
      }
      var children = (node.children || []).map(walk).filter(Boolean);
      return impl(node, ctx, children);
    }

    var root = walk(ui.rootId || "root");
    if (!root) return { ok: false, rendered: 0, skipped: skipped, reason: "empty-root" };
    host.replaceChildren(root);
    return { ok: true, rendered: ui.components.length, skipped: skipped, meta: meta };
  }

  window.H5Render = { render: render, components: Object.keys(COMPONENTS) };
})();
