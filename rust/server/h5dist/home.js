/* ============================================================
   home.js —— H5 首页版式层：严格复刻 zzty-mini/pages/index/index.wxml
     navigation-bar（背景图）：01 轮播大图 → 02 八宫格 → 06/07/08 服务入口
     → 03 广告 → 热销课程(按 category 分 tab) → 04 广告 → 赛事活动
     → 11 视频号教学 → 05 真珠体育视频 → 09 停车券 + 10 联系电话
   本层只产出 DOM 与轮播/切 tab 的交互，业务逻辑跳转统一交给 app.js 委托。
   ============================================================ */
(function () {
  "use strict";
  var C = window.H5C, A = C.API;
  var esc = C.esc, el = C.el, img = C.img;

  function linkOpen(href, cls, extra) {
    return href ? '<a class="' + cls + '" href="' + esc(href) + '" data-go="' + esc(href) + '" ' + (extra || "") + ">"
                 : '<div class="' + cls + '" ' + (extra || "") + ">";
  }
  function linkClose(href) { return href ? "</a>" : "</div>"; }
  function empty(text) { return '<div class="empty">' + esc(text) + "</div>"; }
  // 无封面时给统一占位，避免左图右文卡片塌成「标题顶到最左」
  function thumbOr(src, cls, alt) {
    return src ? img(src, cls, alt) : '<div class="' + cls + ' thumb-empty">🏟️</div>';
  }
  function section(key, cls, inner) {
    return '<div class="' + cls + '" data-section="' + key + '">' + inner + "</div>";
  }

  // ---------------- 通用轮播（小程序 cmpt-swiper：纯图 + 指示点 + 自动播放） ----------------
  function swiperHtml(slides, cls) {
    if (!slides.length) return "";
    var items = slides.map(function (s, i) {
      return linkOpen(s.href, "sw-slide" + (i === 0 ? " is-active" : ""), 'title="' + esc(s.title || "") + '"') +
        img(s.src, "sw-img", s.title || "") + linkClose(s.href);
    }).join("");
    var dots = slides.length > 1 ? '<div class="sw-dots">' + slides.map(function (s, i) {
      return '<button class="sw-dot' + (i === 0 ? " is-active" : "") + '" data-dot="' + i +
        '" aria-label="第 ' + (i + 1) + ' 张"></button>';
    }).join("") + "</div>" : "";
    return '<div class="sw ' + (cls || "") + '" data-swiper><div class="sw-track">' + items + "</div>" + dots + "</div>";
  }
  function initSwiper(root) {
    root.querySelectorAll("[data-swiper]").forEach(function (box) {
      if (box.__wired) return;
      box.__wired = true;
      var track = box.querySelector(".sw-track");
      var slides = Array.prototype.slice.call(box.querySelectorAll(".sw-slide"));
      var dots = Array.prototype.slice.call(box.querySelectorAll(".sw-dot"));
      if (!track || slides.length < 2) return;
      var idx = 0, timer = null, downX = null, moved = false;
      function show(n) {
        idx = (n + slides.length) % slides.length;
        track.style.transform = "translateX(" + (-idx * 100) + "%)";
        slides.forEach(function (s, i) { s.classList.toggle("is-active", i === idx); });
        dots.forEach(function (d, i) { d.classList.toggle("is-active", i === idx); });
      }
      function play() { stop(); timer = setInterval(function () { show(idx + 1); }, 4500); }
      function stop() { if (timer) clearInterval(timer); timer = null; }
      box.addEventListener("click", function (e) {
        var d = e.target.closest ? e.target.closest("[data-dot]") : null;
        if (d) {
          e.preventDefault(); e.stopPropagation();
          show(parseInt(d.getAttribute("data-dot"), 10)); play(); return;
        }
        // 手指滑动后浏览器补发的 click 不能误触发链接跳转
        if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
      }, true);
      box.addEventListener("touchstart", function (e) {
        downX = e.touches && e.touches[0] ? e.touches[0].clientX : null; moved = false; stop();
      }, { passive: true });
      box.addEventListener("touchend", function (e) {
        if (downX == null) return;
        var upX = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : downX;
        var dx = upX - downX;
        if (Math.abs(dx) > 40) { moved = true; show(idx + (dx < 0 ? 1 : -1)); }
        downX = null; play();
      }, { passive: true });
      box.addEventListener("mouseenter", stop);
      box.addEventListener("mouseleave", play);
      play();
    });
  }

  // ---------------- 01 首屏大图（小程序 400rpx ≈ 200px，纯图不叠字） ----------------
  function heroHtml(data) {
    var slides = (data.groups["01"] || []).filter(function (s) { return s && s.cover; }).map(function (s) {
      return { src: A.filepath(s.cover), href: C.slotHref(s), title: s.title };
    });
    var inner = slides.length ? swiperHtml(slides, "sw--hero") : empty("暂无轮播大图");
    return section("hero", "home-hero", inner);
  }

  // ---------------- 02 八宫格（4 列 × 2 行，PNG 透明底图标取原图） ----------------
  function menuHtml(data) {
    var items = (data.groups["02"] || []).filter(function (s) { return s && (s.cover || s.title); });
    if (!items.length) return section("menu", "menu-grid", empty("暂无功能入口"));
    var grid = items.map(function (s) {
      var href = C.slotHref(s), icon = A.picture(s.cover);
      return linkOpen(href, "menu-item", 'title="' + esc(s.title || "") + '"') +
        '<span class="menu-icon">' + (icon ? '<img src="' + esc(icon) + '" alt="' + esc(s.title || "") + '" onerror="this.style.display=\'none\'">' : "🏃") + "</span>" +
        '<span class="menu-text">' + esc(s.title || "") + "</span>" + linkClose(href);
    }).join("");
    return section("menu", "menu-grid", grid);
  }

  // ---------------- 06/07/08 服务入口（左大图 + 右上下两小图，角标三色） ----------------
  function serviceTile(slot, cls, fallback, tagCls) {
    var href = C.slotHref(slot);
    var bg = slot && slot.cover ? A.thumbLarge(slot.cover) : "";
    return linkOpen(href, "service-tile " + cls) +
      (bg ? img(bg, "bg-img", (slot && slot.title) || fallback) : "") +
      '<span class="tag ' + tagCls + '">' + esc((slot && slot.title) || fallback) + "</span>" +
      linkClose(href);
  }
  function serviceHtml(data) {
    var left = (data.groups["06"] || [])[0], rt = (data.groups["07"] || [])[0], rb = (data.groups["08"] || [])[0];
    return section("venue", "service-wrap",
      '<div class="service-left">' + serviceTile(left, "tile--big", "课程预约", "tag--blue") + "</div>" +
      '<div class="service-right">' +
      serviceTile(rt, "tile--small", "场地预约", "tag--green") +
      serviceTile(rb, "tile--small", "场地建设", "tag--orange") + "</div>");
  }

  // ---------------- 03 / 04 / 11 广告横幅 ----------------
  function adHtml(key, data, fallback) {
    var list = (data.groups[key] || []).filter(function (s) { return s && s.cover; }).map(function (s) {
      return { src: A.thumbLarge(s.cover), href: C.slotHref(s), title: s.title };
    });
    var title = (data.slotNames && data.slotNames[key]) || fallback;
    var inner = list.length ? swiperHtml(list, "sw--ad") : empty("暂无" + title);
    return section("ad" + key, "banner-wrap", '<div class="ad-title">' + esc(title) + "</div>" + inner);
  }

  // ---------------- 热销课程（小程序 tabList 按运动类型分组，每组 5 条） ----------------
  function courseCard(it) {
    return '<a class="list-item" href="#/course/' + esc(A.refId(it)) + '" data-go="#/course/' + esc(A.refId(it)) + '">' +
      thumbOr(A.thumb(it.cover), "list-thumb", it.title || "") +
      '<div class="list-info"><div class="venue-text-tittle ellipsis-2">' + esc(it.title || "") + "</div>" +
      (it.classTypeName ? '<div class="normal">' + esc(it.classTypeName) + "</div>" : "") +
      '<div class="event-bottom-row"><div class="event-price">￥' + esc(it.price == null ? "" : it.price) + "起</div>" +
      '<div class="event-btn">查看详情</div></div></div></a>';
  }
  function courseListHtml(tab) {
    if (!tab || !tab.list || !tab.list.length) return empty("暂无课程");
    return '<div class="venue-list">' + tab.list.map(courseCard).join("") + "</div>";
  }
  function courseHtml(data) {
    var tabs = data.courseTabs || [];
    var tabBar = tabs.length ? '<div class="outer">' + tabs.map(function (t, i) {
      return '<button class="tab-name ' + (i === 0 ? "selected" : "normal") + '" data-ctab="' + i + '">' +
        esc(t.name) + '<i class="tab-line"></i></button>';
    }).join("") + "</div>" : "";
    var inner = '<div class="tab_name">热销课程<a class="allClass" href="#/course" data-go="#/course">查看全部 ›</a></div>' +
      tabBar + '<div data-course-list>' + courseListHtml(tabs[0]) + "</div>";
    return section("course", "home-block", inner);
  }
  function switchCourseTab(root, index, data) {
    var panel = root.querySelector("[data-course-list]");
    var tabs = data.courseTabs || [];
    if (!panel || !tabs[index]) return;
    panel.innerHTML = courseListHtml(tabs[index]);
    root.querySelectorAll("[data-ctab]").forEach(function (b) {
      b.classList.toggle("selected", parseInt(b.getAttribute("data-ctab"), 10) === index);
      b.classList.toggle("normal", parseInt(b.getAttribute("data-ctab"), 10) !== index);
    });
  }

  // ---------------- 赛事活动（取最近 5 条） ----------------
  function eventCard(e) {
    return '<a class="list-item" href="#/event/' + esc(A.refId(e)) + '" data-go="#/event/' + esc(A.refId(e)) + '">' +
      thumbOr(A.thumb(e.cover), "list-thumb", e.title || "") +
      '<div class="list-info"><div class="event-name ellipsis-2">' + esc(e.title || "") + "</div>" +
      '<div class="event-bottom-row"><span class="event-date">' + esc(A.dateText(e.startAt)) + "起</span></div>" +
      '<div class="event-bottom-row"><span class="event-date">至 ' + esc(A.dateText(e.endAt)) + "</span>" +
      '<span class="event-btn">查看详情</span></div></div></a>';
  }
  function eventHtml(data) {
    var rows = data.events || [];
    var inner = '<div class="tab_name">赛事活动<a class="allClass" href="#/event" data-go="#/event">查看全部 ›</a></div>' +
      (rows.length ? '<div class="event-list">' + rows.map(eventCard).join("") + "</div>" : empty("暂无赛事"));
    return section("event", "home-block", inner);
  }

  // ---------------- 场地建设（construction 域：工程展示） ----------------
  function buildCard(b) {
    var cover = b.cover ? A.thumbLarge(b.cover) : "";
    var period = (b.startAt || b.endAt)
      ? (A.dateText(b.startAt) + (b.endAt ? " – " + A.dateText(b.endAt) : ""))
      : "";
    // showcase 是富文本，取前 3 个 <li> 当要点；没有 li 就退化成纯文本摘要
    var lis = String(b.showcase || "").match(/<li[^>]*>([\s\S]*?)<\/li>/gi) || [];
    var points = lis.length ? '<ul class="build-points">' + lis.slice(0, 3).map(function (x) {
      return "<li>" + esc(x.replace(/<[^>]+>/g, "").trim()) + "</li>";
    }).join("") + "</ul>" : "";
    var tel = /^[\d\-+\s()]{6,}$/.test(String(b.contact || "")) ? String(b.contact).replace(/\s/g, "") : "";
    return '<article class="build-card">' +
      (cover ? '<div class="build-cover">' + img(cover, "build-img", b.title || "") + "</div>" : "") +
      '<div class="build-body">' +
      '<h3 class="build-title ellipsis-2">' + esc(b.title || "") + "</h3>" +
      (b.summary ? '<p class="build-summary ellipsis-3">' + esc(b.summary) + "</p>" : "") +
      points +
      '<div class="build-meta">' +
      (period ? "<span>工期 " + esc(period) + "</span>" : "") +
      (b.address ? '<span class="ellipsis">' + esc(b.address) + "</span>" : "") +
      (tel ? '<a href="tel:' + esc(tel) + '" data-go="tel:' + esc(tel) + '">' + esc(tel) + "</a>" : "") +
      "</div></div></article>";
  }
  function constructionHtml(data) {
    var rows = data.constructions || [];
    var inner = '<div class="tab_name">场地建设</div>' +
      (rows.length
        ? '<div class="build-list">' + rows.map(buildCard).join("") + "</div>"
        : empty("暂无工程展示"));
    return section("construction", "home-block", inner);
  }

  // ---------------- 05 真珠体育视频（小程序 swiper 的 video 分支） ----------------
  function videoHtml(data) {
    var rows = (data.groups["05"] || []).filter(function (s) { return s && (s.video || s.cover); });
    var inner = '<div class="tab_name">真珠体育</div>';
    if (!rows.length) return section("video", "home-block", inner + empty("暂无视频"));
    inner += '<div class="video-list">' + rows.map(function (s, i) {
      var url = s.video ? A.filepath(s.video) : "";
      var poster = s.cover ? A.thumbLarge(s.cover) : "";
      return '<button class="video-item" data-play-video="' + esc(url) + '" data-poster="' + esc(poster) + '">' +
        '<span class="video-poster"' + (poster ? ' style="background-image:url(' + esc(poster) + ')"' : "") + '><i class="play-ico">▶</i></span>' +
        '<span class="video-title ellipsis-2">' + esc(s.title || "真珠体育视频 " + (i + 1)) + "</span></button>";
    }).join("") + "</div>";
    return section("video", "home-block", inner);
  }

  // ---------------- 09 停车券 + 10 联系电话 ----------------
  function cardHtml(data) {
    var c = (data.groups["09"] || [])[0], tel = (data.groups["10"] || [])[0];
    var cover = c && c.cover ? A.thumbLarge(c.cover) : "";
    var phone = tel && /^[\d\-+\s()]{6,}$/.test(String(tel.link || "")) ? String(tel.link).replace(/\s/g, "") : "";
    var inner = '<div class="tab_name">停车福利</div><div class="coupon-cta">' +
      (cover ? img(cover, "coupon-img", (c && c.title) || "停车券") : "") +
      '<div class="coupon-text"><div class="t">' + esc((c && c.title) || "停车优惠券") + "</div>" +
      '<div class="d">到店出示即可抵扣停车费' +
      (phone ? ' · 咨询 <a href="tel:' + esc(phone) + '" data-go="tel:' + esc(phone) + '">' + esc(phone) + "</a>" : "") +
      "</div></div></div>" +
      '<a class="btn btn-primary" href="#/card" data-go="#/card">领取 / 查看停车券</a>';
    return section("card", "home-block card-block", inner);
  }

  // ---------------- 总入口 ----------------
  function render(data) {
    var bg = C.asset("index_bg.png");
    var html = '<div class="home">' +
      '<div class="navigation-bar" style="background-image:url(' + esc(bg) + ')">' +
      '<div class="nav-brand"><img class="nav-logo" src="' + esc(C.asset("mini_logo.png")) + '" alt="logo">' +
      '<div class="nav-txt"><b data-site-title>zzty 体育</b><small data-site-tagline>全民健身 · 智慧场馆</small></div>' +
      '<a class="nav-me" href="#/me" data-go="#/me" aria-label="我的">👤</a></div>' +
      heroHtml(data) + menuHtml(data) + serviceHtml(data) + "</div>" +
      adHtml("03", data, "赛事招商") +
      courseHtml(data) +
      constructionHtml(data) +
      adHtml("04", data, "体育用品") +
      eventHtml(data) +
      adHtml("11", data, "视频号教学") +
      videoHtml(data) +
      cardHtml(data) +
      '<div class="home-footer"><b data-site-title>zzty 体育</b><span data-site-tagline>全民健身 · 智慧场馆</span>' +
      "<small>数据来自 /zb/api/v2 · 与小程序同源</small></div></div>";
    return el(html);
  }
  function applyState(root, state) {
    state = state || C.defaults();
    root.querySelectorAll("[data-section]").forEach(function (n) {
      var k = n.getAttribute("data-section");
      var on = state.sections && state.sections[k] !== 0;
      n.hidden = !on;
    });
    root.querySelectorAll("[data-site-title]").forEach(function (n) { n.textContent = state.site.title; });
    root.querySelectorAll("[data-site-tagline]").forEach(function (n) { n.textContent = state.site.tagline; });
    document.title = state.site.title + " · 移动端";
  }
  function init(root, data) {
    initSwiper(root);
    if (root.__tabsWired) return;
    root.__tabsWired = true;
    root.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("[data-ctab]") : null;
      if (t) { e.preventDefault(); switchCourseTab(root, parseInt(t.getAttribute("data-ctab"), 10), data); }
      var v = e.target.closest ? e.target.closest("[data-play-video]") : null;
      if (v && !v.querySelector("video")) {
        var url = v.getAttribute("data-play-video");
        if (!url) return;
        var player = document.createElement("video");
        player.controls = true; player.autoplay = true; player.playsInline = true;
        player.setAttribute("playsinline", ""); player.preload = "none"; player.src = url;
        player.className = "video-player";
        v.querySelector(".video-poster").replaceWith(player);
      }
    });
  }

  window.H5Home = { render: render, init: init, applyState: applyState, switchCourseTab: switchCourseTab };
})();
