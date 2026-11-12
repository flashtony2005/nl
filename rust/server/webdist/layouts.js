/* ============================================================
   layouts.js —— 版式层：把「同一份真实数据」渲染成小程序首页的桌面形态
   区块顺序严格对齐 zzty-mini/pages/index/index.wxml：
     01 轮播大图 → 02 功能菜单 → 06/07/08 服务入口 → 03 广告
     → 热销课程(tab) → 04 体育用品 → 赛事活动 → 11 视频号 → 09 停车券
   三套版式（经典网格 / 杂志宽幅 / 紧凑列表）只改变列表型区块的 DOM 结构。
   本层只产出 DOM 节点，不绑定业务事件（由 app.js 统一委托）。
   ============================================================ */
(function () {
  "use strict";
  var NS = (window.ZZTY = window.ZZTY || {});
  var C = NS.core;
  var A = C.API;
  var esc = C.esc, el = C.el, img = C.img;

  function wrap(id, inner, cls) {
    return '<section class="section ' + (cls || "") + '" id="' + esc(id) + '"><div class="wrap">' + inner + "</div></section>";
  }
  function eyebrow(title, moreRoute) {
    return '<div class="eyebrow"><span class="eyebrow-t">' + esc(title) + "</span>" +
      (moreRoute != null ? '<span class="more" data-site-route="' + esc(moreRoute) + '">查看全部 ›</span>' : "") +
      "</div>";
  }
  function empty(text) { return '<div class="empty">' + esc(text) + "</div>"; }

  // ---------------- 01 首屏整幅大图轮播 ----------------
  // 小程序 cmpt-swiper 是「纯图 + 指示点」，不在图上叠字；官网照做，
  // 彻底避开 CMS 营销图自带招牌文字与叠加标题打架的问题。
  function renderHero(groups) {
    var slides = (groups["01"] || []).filter(function (s) { return s && s.cover; });
    if (!slides.length) {
      return el(wrap("hero", empty("暂无轮播大图"), "section--flush"));
    }
    var items = slides.map(function (s, i) {
      var href = C.siteLink(s.link);
      return '<a class="hero-slide' + (i === 0 ? " is-active" : "") + '" data-index="' + i + '" href="' + esc(href) +
        '" title="' + esc(s.title || "") + '">' + img(A.filepath(s.cover), "hero-img", s.title || "轮播大图") + "</a>";
    }).join("");
    var dots = slides.map(function (s, i) {
      return '<button class="hero-dot' + (i === 0 ? " is-active" : "") + '" data-go-slide="' + i +
        '" aria-label="第 ' + (i + 1) + ' 张" title="' + esc(s.title || "") + '"></button>';
    }).join("");
    var html = wrap("hero",
      '<div class="hero-carousel" data-carousel>' +
      '<div class="hero-stage">' + items + "</div>" +
      (slides.length > 1
        ? '<button class="hero-arrow hero-arrow--prev" data-go-slide="-1" aria-label="上一张">‹</button>' +
          '<button class="hero-arrow hero-arrow--next" data-go-slide="1" aria-label="下一张">›</button>' +
          '<div class="hero-dots">' + dots + "</div>"
        : "") +
      '<div class="hero-count"><b id="heroCur">1</b> / ' + slides.length + "</div>" +
      "</div>", "section--flush");
    return el(html);
  }

  // 轮播驱动（只绑一次，切版式/切主题不重复绑定）
  function initCarousel(root) {
    var box = root.querySelector("[data-carousel]");
    if (!box || box.__wired) return;
    box.__wired = true;
    var slides = Array.prototype.slice.call(box.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(box.querySelectorAll(".hero-dot"));
    var cur = box.querySelector("#heroCur");
    if (slides.length < 2) return;
    var idx = 0, timer = null;
    function show(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle("is-active", i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle("is-active", i === idx); });
      if (cur) cur.textContent = String(idx + 1);
    }
    function play() { stop(); timer = setInterval(function () { show(idx + 1); }, 4500); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    box.addEventListener("click", function (e) {
      var d = e.target.closest("[data-go-slide]");
      if (!d) return;
      e.preventDefault();
      var v = parseInt(d.getAttribute("data-go-slide"), 10);
      // 箭头传相对值 ±1，指示点传绝对下标（>=0 且元素带 .hero-dot）
      show(d.classList.contains("hero-dot") ? v : idx + v);
      play();
    });
    box.addEventListener("mouseenter", stop);
    box.addEventListener("mouseleave", play);
    play();
  }

  // ---------------- 02 功能菜单（小程序 8 宫格） ----------------
  function renderMenu(groups) {
    var items = (groups["02"] || []).filter(function (s) { return s && (s.cover || s.title); });
    var head = eyebrow(C.SLOT_NAMES["02"] || "功能菜单");
    if (!items.length) return el(wrap("menu", head + empty("暂无功能入口")));
    var grid = items.map(function (s) {
      var icon = A.picture(s.cover);
      return '<a class="menu-item" href="' + esc(C.siteLink(s.link)) + '" title="' + esc(s.title || "") + '">' +
        (icon ? '<img src="' + esc(icon) + '" onerror="this.style.display=\'none\'">' : '<span class="ic">🏃</span>') +
        "<span>" + esc(s.title || "") + "</span></a>";
    }).join("");
    return el(wrap("menu", head + '<div class="menu-grid">' + grid + "</div>", "section--tight"));
  }

  // ---------------- 06/07/08 服务入口（小程序左大图 + 右两小图） ----------------
  function serviceTile(slot, cls, fallback) {
    if (!slot) return '<div class="service-tile ' + cls + ' is-empty"><span class="service-tag">' + esc(fallback) + "</span></div>";
    var bg = A.thumbLarge(slot.cover);
    return '<a class="service-tile ' + cls + '" href="' + esc(C.siteLink(slot.link)) + '">' +
      (bg ? img(bg, "service-img", slot.title || "") : "") +
      '<span class="service-tag">' + esc(slot.title || fallback) + "</span></a>";
  }
  function renderVenue(groups) {
    var left = (groups["06"] || [])[0], rt = (groups["07"] || [])[0], rb = (groups["08"] || [])[0];
    var head = eyebrow("服务入口", "#/venue");
    var html = '<div class="service-wrap">' +
      '<div class="service-left">' + serviceTile(left, "tile--big", "课程预约") + "</div>" +
      '<div class="service-right">' + serviceTile(rt, "tile--small", "场地预约") + serviceTile(rb, "tile--small", "场地建设") + "</div>" +
      "</div>";
    return el(wrap("venue", head + html, "section--tight"));
  }

  // ---------------- 03 / 04 / 11 广告横幅 ----------------
  function renderAd(id, groups, title) {
    var list = (groups[id] || []).filter(function (s) { return s && s.cover; });
    if (!list.length) return el(wrap("ad" + id, eyebrow(title) + empty("暂无内容"), "section--tight"));
    var html = list.map(function (s) {
      return '<a class="ad-banner" href="' + esc(C.siteLink(s.link)) + '" title="' + esc(s.title || "") + '">' +
        img(A.thumbLarge(s.cover), "ad-img", s.title || title) +
        (s.title ? '<span class="ad-label">' + esc(s.title) + "</span>" : "") + "</a>";
    }).join("");
    return el(wrap("ad" + id, eyebrow(title) + '<div class="ad-stack">' + html + "</div>", "section--tight"));
  }

  // ---------------- 列表卡片：三套真正的页面版式 ----------------
  function cardAttrs(item, kind) {
    return 'data-kind="' + esc(kind) + '" data-id="' + esc(A.refId(item)) + '" tabindex="0" role="button"';
  }
  function priceText(item, suffix) {
    return (item.price != null && item.price !== "") ? '<div class="price">¥' + esc(item.price) + esc(suffix || "") + "</div>" : "";
  }
  function classicCards(items, kind) {
    var grid = items.map(function (it) {
      var title = esc(it.title || "");
      var meta = kind === "course"
        ? esc(it.categoryName || it.classTypeName || "")
        : esc(A.dateText(it.startAt)) + (it.endAt ? " ~ " + esc(A.dateText(it.endAt)) : "");
      return '<div class="wcard card" ' + cardAttrs(it, kind) + '><div class="pic">' + img(A.coverOf(it), "", title) + "</div>" +
        '<div class="body"><div class="title">' + title + '</div><div class="meta">' + meta + "</div>" +
        (kind === "course" ? priceText(it, " 起") : "") + "</div></div>";
    }).join("");
    return '<div class="grid grid-4 layout-classic">' + grid + "</div>";
  }
  function magazineCards(items, kind) {
    if (!items.length) return "";
    var first = items[0], rest = items.slice(1, 5);
    var lead = '<div class="mag-lead card" ' + cardAttrs(first, kind) + '>' +
      '<div class="pic">' + img(A.thumbLarge(first.cover), "", first.title || "") + "</div>" +
      '<div class="body"><span class="mag-kicker">编辑推荐</span><div class="title">' + esc(first.title || "") + "</div>" +
      '<div class="meta">' + esc(first.summary || first.categoryName || A.dateText(first.startAt) || "") + "</div>" +
      (kind === "course" ? priceText(first, " 起") : "") + "</div></div>";
    var side = rest.map(function (it) {
      return '<div class="mag-side card" ' + cardAttrs(it, kind) + '>' +
        img(A.coverOf(it), "mag-thumb", it.title || "") +
        '<div class="body"><div class="title">' + esc(it.title || "") + "</div>" +
        '<div class="meta">' + (kind === "course" ? esc(it.classTypeName || "") : esc(A.dateText(it.startAt))) + "</div></div></div>";
    }).join("");
    return '<div class="mag-wrap layout-magazine">' + lead + '<div class="mag-stack">' + side + "</div></div>";
  }
  function compactCards(items, kind) {
    var rows = items.map(function (it, i) {
      return '<div class="row-item card" ' + cardAttrs(it, kind) + '>' +
        '<span class="row-no">' + ("0" + (i + 1)).slice(-2) + "</span>" +
        img(A.coverOf(it), "row-thumb", it.title || "") +
        '<div class="row-body"><div class="title">' + esc(it.title || "") + "</div>" +
        '<div class="meta">' + (kind === "course" ? esc(it.classTypeName || it.categoryName || "") : esc(A.dateText(it.startAt))) + "</div></div>" +
        (kind === "course" ? priceText(it, " 起") : "") +
        '<span class="row-go">查看详情 ›</span></div>';
    }).join("");
    return '<div class="row-list layout-compact">' + rows + "</div>";
  }
  function cards(items, kind, layout) {
    if (!items.length) return empty("暂无数据");
    if (layout === "magazine") return magazineCards(items, kind);
    if (layout === "compact") return compactCards(items, kind);
    return classicCards(items, kind);
  }

  // ---------------- 热销课程（小程序 tabList 按 category 分组） ----------------
  function renderCourse(data, state) {
    var tabs = data.courseTabs || [];
    var head = eyebrow("热销课程", "#/course");
    if (!tabs.length) return el(wrap("course", head + empty("暂无课程")));
    var tabHtml = tabs.map(function (t, i) {
      return '<button class="ctab' + (i === 0 ? " is-active" : "") + '" data-ctab="' + i + '">' +
        esc(t.name || "其他") + "</button>";
    }).join("");
    var listHtml = cards(tabs[0].list, "course", state.layout);
    return el(wrap("course", head + '<div class="ctabs">' + tabHtml + "</div>" +
      '<div class="cpanel" data-cpanel>' + listHtml + "</div>", "section--tinted"));
  }
  // tab 切换：只换列表区，不重建整页（滚动不跳）
  function switchCourseTab(root, index, data, state) {
    var panel = root.querySelector("[data-cpanel]");
    var tab = (data.courseTabs || [])[index];
    if (!panel || !tab) return;
    panel.innerHTML = cards(tab.list, "course", state.layout);
    root.querySelectorAll("[data-ctab]").forEach(function (b) {
      b.classList.toggle("is-active", parseInt(b.getAttribute("data-ctab"), 10) === index);
    });
  }

  // ---------------- 赛事活动 ----------------
  function renderEvent(data, state) {
    var items = (data.events || []).slice(0, 6);
    return el(wrap("event", eyebrow(C.SLOT_NAMES["03"] ? "赛事活动" : "赛事活动", "#/event") +
      cards(items, "event", state.layout)));
  }

  // ---------------- 场地建设（construction 域：工程展示） ----------------
  function renderConstruction(data) {
    var rows = (data.constructions || []).slice(0, 6);
    var head = eyebrow("场地建设");
    if (!rows.length) return el(wrap("construction", head + empty("暂无工程展示")));
    var list = rows.map(function (b) {
      var cover = b.cover ? A.thumbLarge(b.cover) : "";
      var period = (b.startAt || b.endAt)
        ? A.dateText(b.startAt) + (b.endAt ? " – " + A.dateText(b.endAt) : "")
        : "";
      var lis = String(b.showcase || "").match(/<li[^>]*>([\s\S]*?)<\/li>/gi) || [];
      var points = lis.length ? '<ul class="build-points">' + lis.slice(0, 3).map(function (x) {
        return "<li>" + esc(x.replace(/<[^>]+>/g, "").trim()) + "</li>";
      }).join("") + "</ul>" : "";
      return '<article class="build-card card">' +
        (cover ? img(cover, "build-img", b.title || "") : "") +
        '<div class="build-body"><h3 class="build-title">' + esc(b.title || "") + "</h3>" +
        (b.summary ? '<p class="build-summary">' + esc(b.summary) + "</p>" : "") +
        points +
        '<div class="build-meta">' +
        (period ? "<span>工期 " + esc(period) + "</span>" : "") +
        (b.address ? "<span>" + esc(b.address) + "</span>" : "") +
        "</div></div></article>";
    }).join("");
    return el(wrap("construction", head + '<div class="build-grid">' + list + "</div>"));
  }

  // ---------------- 09 停车券 + 10 联系电话 ----------------
  function renderCard(groups) {
    var c = (groups["09"] || [])[0];
    var tel = (groups["10"] || [])[0];
    var head = eyebrow("停车福利");
    if (!c && !tel) return el(wrap("card", head + empty("暂无停车福利")));
    var cover = c ? A.thumb(c.cover) : "";
    var phone = tel && /^[\d\-+\s()]{6,}$/.test(String(tel.link || "")) ? String(tel.link) : "";
    var html = '<div class="coupon-cta">' + (cover ? img(cover, "coupon-img", c.title || "") : "") +
      '<div class="coupon-text"><div class="t">' + esc((c && c.title) || "停车优惠券") + "</div>" +
      '<div class="d">' + esc((c && c.summary) || "到店出示即可抵扣停车费") +
      (phone ? ' · 咨询电话 <a href="tel:' + esc(phone) + '">' + esc(phone) + "</a>" : "") + "</div></div>" +
      '<a class="btn btn-primary" href="' + esc("#/card") + '">领取 / 查看</a></div>';
    return el(wrap("card", head + html, "section--tight"));
  }

  // ---------------- 区块总入口 ----------------
  function renderSection(key, data, state) {
    switch (key) {
      case "hero":   return renderHero(data.groups);
      case "menu":   return renderMenu(data.groups);
      case "venue":  return renderVenue(data.groups);
      case "ad03":   return renderAd("03", data.groups, C.SLOT_NAMES["03"] || "赛事招商");
      case "course": return renderCourse(data, state);
      case "construction": return renderConstruction(data);
      case "ad04":   return renderAd("04", data.groups, C.SLOT_NAMES["04"] || "体育用品");
      case "event":  return renderEvent(data, state);
      case "ad11":   return renderAd("11", data.groups, C.SLOT_NAMES["11"] || "视频号教学");
      case "card":   return renderCard(data.groups);
      default: return null;
    }
  }

  NS.layouts = {
    renderSection: renderSection, initCarousel: initCarousel,
    switchCourseTab: switchCourseTab, cards: cards,
  };
})();
