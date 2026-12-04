/* ============================================================
   home.js —— H5 首页版式层：严格复刻 zzty-mini/pages/index/index.wxml
     搜索栏 → 01 轮播（品牌墙） → 02 八宫格 → 06/07/08 推荐内容
     → 03 赛事招商 → 热销课程（网球课/匹克球/体能训练 三 tab）
     → 04 体育用品 → 11 教学频道 → 05 真珠体育（航拍封面 + 播放按钮）
   与小程序同构：只读 /zb/api/v2 的 home_slot / course 数据，版式固定文案对齐 index.js 的 SUB_COPY。
   本层只产出 DOM 与轮播/切 tab 交互，跳转统一交给 app.js 委托。
   ============================================================ */
(function () {
  "use strict";
  var C = window.H5C, A = C.API;
  var esc = C.esc, el = C.el, img = C.img;

  // 小程序 index.js 的 SUB_COPY：副标题/按钮文案是版式固定值，后台无此字段
  var SUB_COPY = {
    "07": { color: "green", subtitle: "室内1号｜标准场｜硬地", btnText: "点击预约" },
    "08": { color: "orange", subtitle: "一站式体育场地解决方案", btnText: "点击联系我们" },
  };
  function linkOpen(href, cls, extra) {
    return href ? '<a class="' + cls + '" href="' + esc(href) + '" data-go="' + esc(href) + '" ' + (extra || "") + ">"
                 : '<div class="' + cls + '" ' + (extra || "") + ">";
  }
  function linkClose(href) { return href ? "</a>" : "</div>"; }
  function empty(text) { return '<div class="empty">' + esc(text) + "</div>"; }
  function section(key, cls, inner) {
    return '<div class="' + cls + '" data-section="' + key + '">' + inner + "</div>";
  }

  // ---------------- 通用轮播 ----------------
  function swiperHtml(slides, cls) {
    if (!slides.length) return "";
    var items = slides.map(function (s, i) {
      return linkOpen(s.href, "sw-slide" + (i === 0 ? " is-active" : ""),
        'title="' + esc(s.title || "") + '"' + (s.edit || "")) +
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

  // ---------------- 搜索栏（小程序 handleSearchTap → 课程列表） ----------------
  function searchHtml() {
    return '<div class="mini-search" data-go="#/course" data-section="search">' +
      '<div class="mini-search-box"><span class="mini-search-ico">🔍</span>' +
      '<span class="mini-search-ph">搜索课程、活动、场地</span></div></div>';
  }

  // ---------------- 01 首屏大图 ----------------
  function heroHtml(data) {
    // 与小程序一致：按后台 sortOrder 取前 5 条（用品入口 slot 29 由后台排在末尾）
    var slides = (data.groups["01"] || []).filter(function (s) {
      return s && s.cover;
    }).slice(0, 5).map(function (s) {
      return {
        src: A.filepath(s.cover), href: C.slotHref(s), title: s.title,
        edit: C.editAttr("home_slot", s, "cover", "轮播图 · " + (s.title || "图片")),
      };
    });
    var inner = slides.length ? swiperHtml(slides, "sw--hero") : empty("暂无轮播大图");
    return section("hero", "home-hero", inner);
  }

  // ---------------- 02 八宫格 ----------------
  function menuHtml(data) {
    var items = (data.groups["02"] || []).filter(function (s) { return s && (s.cover || s.title); });
    if (!items.length) return section("menu", "menu-grid", empty("暂无功能入口"));
    var grid = items.map(function (s) {
      var href = C.slotHref(s), icon = A.picture(s.cover);
      var imgEdit = C.editAttr("home_slot", s, "cover", "图标 · " + (s.title || ""));
      var titleEdit = C.editAttr("home_slot", s, "title", "名称 · " + (s.title || ""));
      return linkOpen(href, "menu-item", 'title="' + esc(s.title || "") + '"') +
        '<span class="menu-icon"' + imgEdit + '>' + (icon ? '<img src="' + esc(icon) + '" alt="' + esc(s.title || "") + '" onerror="this.style.display=\'none\'">' : "🏃") + "</span>" +
        '<span class="menu-text"' + titleEdit + '>' + esc(s.title || "") + "</span>" + linkClose(href);
    }).join("");
    return section("menu", "menu-grid", grid);
  }

  // ---------------- 06/07/08 推荐内容：左大卡 + 右两小卡（对齐小程序 recommend-grid） ----------------
  function recSmall(slot, type) {
    if (!slot) return "";
    var copy = SUB_COPY[type] || {}, href = C.slotHref(slot);
    var bg = slot.cover ? A.thumbLarge(slot.cover) : "";
    return linkOpen(href, "rec-card rec-sub rec--" + (copy.color || "green")) +
      '<span class="rec-badge rec-badge-' + (copy.color || "green") + '"' +
      C.editAttr("home_slot", slot, "title", "推荐标题") + '>' + esc(slot.title || "") + "</span>" +
      (bg ? '<img class="rec-sub-img" src="' + esc(bg) + '" alt="' + esc(slot.title || "") + '"' +
        C.editAttr("home_slot", slot, "cover", "推荐小图 · " + (slot.title || "")) + '>' : "") +
      '<span class="rec-sub-body"><span class="rec-sub-title">' + esc(copy.subtitle || "") + "</span>" +
      '<span class="rec-sub-btn">' + esc(copy.btnText || "") + "</span></span>" + linkClose(href);
  }
  function recommendHtml(data) {
    var main = (data.groups["06"] || [])[0];
    var sub1 = (data.groups["07"] || [])[0], sub2 = (data.groups["08"] || [])[0];
    if (!main && !sub1 && !sub2) return "";
    var mainHtml = "";
    if (main) {
      var href = C.slotHref(main), bg = main.cover ? A.thumbLarge(main.cover) : "";
      mainHtml = linkOpen(href, "rec-card rec-main") +
        (bg ? '<img class="rec-main-img" src="' + esc(bg) + '" alt="' + esc(main.title || "") + '"' +
          C.editAttr("home_slot", main, "cover", "推荐大图 · " + (main.title || "")) + '>' : "") +
        '<span class="rec-badge rec-badge-blue"' + C.editAttr("home_slot", main, "title", "推荐标题") + '>' +
        esc(main.title || "") + "</span>" + linkClose(href);
    }
    return section("venue", "recommend-section",
      '<div class="recommend-grid">' + mainHtml + recSmall(sub1, "07") + recSmall(sub2, "08") + "</div>");
  }

  // ---------------- 03 / 04 / 11 整图入口（小程序 mode=widthFix 铺满） ----------------
  function adHtml(key, data, fallback) {
    var list = (data.groups[key] || []).filter(function (s) { return s && s.cover; });
    if (!list.length) return "";
    var s = list[0], href = C.slotHref(s);
    return section("ad" + key, "content-card",
      linkOpen(href, "content-card-link", C.editAttr("home_slot", s, "cover", (fallback || "广告") + " · 图片")) +
      img(A.filepath(s.cover), "content-card-img", s.title || fallback) + linkClose(href));
  }

  // ---------------- 热销课程：小程序固定三 tab，按分类名映射 ----------------
  var COURSE_TABS = [
    { key: "tennis", name: "网球课" },
    { key: "pickleball", name: "匹克球" },
    { key: "fitness", name: "体能训练" },
  ];
  function courseTabOf(categoryName) {
    var c = String(categoryName || "");
    if (c.indexOf("匹克球") >= 0) return "pickleball";
    if (c.indexOf("体能") >= 0) return "fitness";
    return "tennis";
  }
  function groupCourses(data) {
    var all = { tennis: [], pickleball: [], fitness: [] };
    (data.courses || []).forEach(function (it) { all[courseTabOf(it.categoryName)].push(it); });
    Object.keys(all).forEach(function (k) {
      all[k].sort(function (a, b) { return (Number(a.price) || 0) - (Number(b.price) || 0); });
    });
    return all;
  }
  function courseCard(it) {
    var href = "#/course/" + esc(A.refId(it));
    var price = it.price != null && Number(it.price) > 0 ? Number(it.price) : null;
    var priceNum = price == null ? "" : (Number.isInteger(price) ? String(price) : price.toFixed(1));
    return '<a class="course-item" href="' + href + '" data-go="' + href + '">' +
      (it.cover ? img(A.thumb(it.cover), "course-cover", it.title || "",
        C.editAttr("course", it, "cover", "课程封面 · " + (it.title || ""))) : '<div class="course-cover thumb-empty"' +
        C.editAttr("course", it, "cover", "课程封面 · " + (it.title || "")) + '></div>') +
      '<div class="course-info"><div class="course-title ellipsis-2"' +
      C.editAttr("course", it, "title", "课程标题") + '>' + esc(it.title || "") + "</div>" +
      '<div class="course-type">' + esc(it.classTypeName || it.categoryName || "") + "</div>" +
      '<div class="course-footer">' +
      (priceNum ? '<div class="course-price">¥' + esc(priceNum) + '<span class="course-price-suffix">起</span></div>' : "<div></div>") +
      '<div class="course-detail-btn">查看详情</div></div></div></a>';
  }
  function courseListHtml(list) {
    return list && list.length ? '<div class="course-list">' + list.map(courseCard).join("") + "</div>"
      : '<div class="course-empty">该分类暂无课程</div>';
  }
  function courseHtml(data) {
    var all = groupCourses(data);
    var tabs = COURSE_TABS.map(function (t, i) {
      return '<button class="course-tab mini-tab ' + (i === 0 ? "active" : "") + '" data-ctab="' + t.key + '">' +
        esc(t.name) + "</button>";
    }).join("");
    var inner = '<div class="section-header"><span class="section-title">热销课程</span>' +
      '<a class="section-more" href="#/course" data-go="#/course">查看全部</a></div>' +
      '<div class="course-tabs">' + tabs + "</div>" +
      '<div data-course-list>' + courseListHtml(all[COURSE_TABS[0].key]) + "</div>";
    return section("course", "course-section", inner);
  }
  function switchCourseTab(root, key, data) {
    var panel = root.querySelector("[data-course-list]"), all = groupCourses(data);
    if (!panel || !all[key]) return;
    panel.innerHTML = courseListHtml(all[key]);
    root.querySelectorAll("[data-ctab]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-ctab") === key);
    });
  }

  // ---------------- 05 真珠体育：单张航拍封面 + 播放按钮 + 时长（对齐小程序 company-section） ----------------
  function videoHtml(data) {
    var rows = (data.groups["05"] || []).filter(function (s) { return s && (s.video || s.cover); });
    var inner = '<div class="section-header"><span class="section-title">真珠体育</span></div>';
    if (!rows.length) return section("video", "company-section", inner + empty("暂无视频"));
    var s = rows[0];
    var url = s.video ? A.filepath(s.video) : "";
    var poster = s.cover ? A.thumbLarge(s.cover) : "";
    inner += '<div class="company-video-wrap">' +
      (poster ? img(poster, "company-video-poster", s.title || "真珠体育",
        C.editAttr("home_slot", s, "cover", "视频封面 · " + (s.title || ""))) : "") +
      '<span class="video-play-btn" data-play-video="' + esc(url) + '"' +
      C.editAttr("home_slot", s, "video", "视频文件") + '></span>' +
      '<span class="video-duration">01:48</span></div>';
    return section("video", "company-section", inner);
  }

  // ---------------- 总入口 ----------------
  function render(data) {
    var html = '<div class="home">' +
      searchHtml() +
      '<div class="navigation-bar" style="background-image:url(' + esc(C.asset("index_bg.png")) + ')">' +
      heroHtml(data) + menuHtml(data) + "</div>" +
      recommendHtml(data) +
      adHtml("03", data, "赛事招商") +
      courseHtml(data) +
      adHtml("04", data, "体育用品") +
      adHtml("11", data, "教学频道") +
      videoHtml(data) +
      "</div>";
    return el(html);
  }
  function applyState(root, state) {
    state = state || C.defaults();
    var order = (state.surfaces && state.surfaces.h5) || null;
    var wrap = root.querySelector(".home") || root;
    var visible = {};
    if (order && order.length) {
      // 按后台分面顺序重排：只移动 .home 的直接子节点。
      // hero/menu 嵌在 .navigation-bar 里（共用背景图），保持原位不动。
      order.forEach(function (k) {
        visible[k] = 1;
        var n = wrap.querySelector('[data-section="' + k + '"]');
        if (n && n.parentNode === wrap) wrap.appendChild(n);
      });
      // 不在本端分面里的区块（隐藏）统一沉到末尾，避免它们因为没被移动而跑到最前面
      wrap.querySelectorAll('[data-section]').forEach(function (n) {
        var k = n.getAttribute('data-section');
        if (!visible[k] && n.parentNode === wrap) wrap.appendChild(n);
      });
    }
    wrap.querySelectorAll("[data-section]").forEach(function (n) {
      var k = n.getAttribute("data-section");
      var on;
      if (order && order.length) {
        on = !!visible[k];
      } else {
        on = state.sections && state.sections[k] !== 0;
      }
      // 显式关掉的区块即使在该端顺序里也不显示
      if (on && state.sections && state.sections[k] === 0) on = false;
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
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      var tab = t.closest("[data-ctab]");
      if (tab) {
        e.preventDefault();
        switchCourseTab(root, tab.getAttribute("data-ctab"), data);
        return;
      }
      var v = t.closest("[data-play-video]");
      if (v && !v.querySelector("video")) {
        var url = v.getAttribute("data-play-video");
        if (!url) return;
        var player = document.createElement("video");
        player.controls = true; player.autoplay = true; player.playsInline = true;
        player.setAttribute("playsinline", ""); player.preload = "none"; player.src = url;
        player.className = "video-player";
        v.parentNode.replaceChild(player, v);
      }
    });
  }

  window.H5Home = { render: render, init: init, applyState: applyState, switchCourseTab: switchCourseTab };
})();
