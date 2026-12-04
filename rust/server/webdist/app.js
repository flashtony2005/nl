/* ============================================================
   app.js —— 编排层：装载数据 → 渲染 → 交互 → 模板面板
   只做调度，不写渲染细节（在 layouts.js）、不写接口细节（在 core.js）。

   模板配置优先级（「后台可设」）：
     站点级 /zb/api/v2/site_template（或 template.json）  ← 后台设置，全站生效
       > 本机预览 localStorage                              ← 访客/管理员本机微调
       > 内置默认
   面板可「保存到后台」把当前组合写回站点级配置，也可导出 template.json。
   ============================================================ */
(function () {
  "use strict";
  var NS = (window.ZZTY = window.ZZTY || {});
  var C = NS.core, L = NS.layouts, A = C.API;
  var esc = C.esc, el = C.el, img = C.img;

  var view = document.getElementById("view");
  var subview = document.getElementById("subview");
  var modal = document.getElementById("modal");
  var modalBox = document.getElementById("modalBox");
  var modalMask = document.getElementById("modalMask");
  var tplPanel = document.getElementById("tplPanel");

  var state = null;      // 生效中的模板
  var siteState = null;  // 站点级（后台）配置，null = 后台未配置
  var DATA = null;       // 真实接口数据
  var spyRefresh = null;

  // ---------------- 数据装配 ----------------
  function loadAll() {
    view.innerHTML = '<div class="skeleton">正在加载真实数据…</div>';
    return Promise.all([
      A.homeSlots().catch(function () { return []; }),
      A.dict("sytpsplx").catch(function () { return []; }),
      A.courses({ featured: 1, limit: 200 }).catch(function () { return []; }),
      A.venues({ limit: 8 }).catch(function () { return []; }),
      A.events({ limit: 6 }).catch(function () { return []; }),
      A.constructions({ limit: 6 }).catch(function () { return []; }),
    ]).then(function (res) {
      var slots = res[0] || [], dict = res[1] || [];
      // 分组码表来自字典（与小程序 loadSlots 一致），字典异常时退回数据里实际出现的 slotType
      var codes = (dict || []).map(function (d) {
        return String(d && (d.code != null ? d.code : d.value) || "");
      }).filter(Boolean);
      if (!codes.length) {
        codes = Array.from(new Set(slots.map(function (r) { return String(r.slotType || ""); }))).filter(Boolean);
      }
      codes.forEach(function (code) { if (C.SLOT_NAMES[code] === undefined) C.SLOT_NAMES[code] = (dict.find(function (d) {
        return String(d.code || d.value) === code;
      }) || {}).name || ("展示位 " + code); });

      var groups = {};
      slots.forEach(function (s) {
        var k = String(s.slotType || "");
        (groups[k] = groups[k] || []).push(s);
      });
      // 热销课程按运动类型分组（对齐小程序 tabList），每组最多 8 条
      var courseTabs = A.groupBy(res[2] || [], "category").map(function (g) {
        return { key: g.key, name: (g.list[0] && g.list[0].categoryName) || g.key || "其他", list: g.list.slice(0, 8) };
      });
      DATA = {
        slots: slots, dict: dict, groups: groups, courseTabs: courseTabs,
        courses: res[2] || [], venues: res[3] || [], events: res[4] || [],
        constructions: res[5] || [],
        counts: {
          venue: (res[3] || []).length, course: (res[2] || []).length,
          event: (res[4] || []).length, menu: (groups["02"] || []).length,
        },
      };
      renderPage();
      syncRoute();
    }).catch(function (err) {
      view.innerHTML = '<div class="empty">加载失败：' + esc(err && err.message || err) + "</div>";
    });
  }

  // ---------------- 渲染（所有区块一次常驻，开关只切 hidden） ----------------
  function renderPage() {
    view.innerHTML = "";
    // 顺序由后台分面 surfaces.site 决定；缺失时回退到内置 ORDER
    var order = (state.surfaces && state.surfaces.site) || C.ORDER;
    order.forEach(function (key) {
      var node = L.renderSection(key, DATA, state);
      if (node) view.appendChild(node);
    });
    L.initCarousel(view);
    applySite();
    applyTheme();
    applyVisibility();
    renderNav();
    bindScrollSpy();
    scrollToHash();
  }
  function applySite() {
    document.title = (state.site.title || "zzty 体育") + " · 官网主页";
    var names = document.querySelectorAll("[data-site-title]");
    names.forEach(function (n) { n.textContent = state.site.title || "zzty 体育"; });
    var tags = document.querySelectorAll("[data-site-tagline]");
    tags.forEach(function (n) { n.textContent = state.site.tagline || "全民健身 · 智慧场馆"; });
  }
  function applyTheme() { document.body.setAttribute("data-theme", state.theme); }
  function applyLayout() {
    // 版式只影响列表型区块（course / event），换 DOM 但保留滚动位置与显隐状态
    var y = window.scrollY;
    ["course", "event"].forEach(function (id) {
      var old = document.getElementById(id);
      if (!old) return;
      var fresh = L.renderSection(id === "course" ? "course" : "event", DATA, state);
      if (!fresh) return;
      fresh.hidden = old.hidden;
      old.replaceWith(fresh);
    });
    window.scrollTo({ top: y, behavior: "instant" });
    if (spyRefresh) spyRefresh();
  }
  function applyVisibility() {
    C.SECTIONS.forEach(function (s) {
      var node = document.getElementById(s.id);
      if (node) node.hidden = !state.sections[s.key];
    });
  }
  function renderNav() {
    var visible = C.SECTIONS.filter(function (s) { return s.nav && state.sections[s.key]; });
    document.getElementById("navItems").innerHTML = visible.map(function (s, i) {
      return '<a class="nav-link nav-link--dynamic" href="#' + esc(s.id) + '" data-target="' + esc(s.id) + '">' +
        '<span class="nav-no">' + ("0" + (i + 1)).slice(-2) + "</span><span>" + esc(s.navLabel) + "</span></a>";
    }).join("");
    document.getElementById("footLinks").innerHTML = visible.map(function (s) {
      return '<a href="#' + esc(s.id) + '">' + esc(s.navLabel) + "</a>";
    }).join("") + '<a href="' + esc(C.h5Url("")) + '">手机导览</a>';
    var guide = document.getElementById("navGuide");
    if (guide) guide.href = C.h5Url("");
    if (spyRefresh) spyRefresh();
  }
  // ---------------- 站内路由（#/course…）：内容留在官网自己的页面 ----------------
  function routePath() {
    var h = (location.hash || "").replace(/^#/, "");
    return h.charAt(0) === "/" ? h : "";
  }
  function showHome() {
    if (subview) { subview.hidden = true; subview.innerHTML = ""; }
    view.hidden = false;
  }
  function showPage(path) {
    if (!subview || !NS.pages) return;
    view.hidden = true;
    subview.hidden = false;
    subview.innerHTML = '<div class="page-loading">加载中…</div>';
    NS.pages.render(path, DATA).then(function (node) {
      if (routePath() !== path) return;   // 快速切换时丢掉过期的渲染结果
      subview.replaceChildren(node);
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }
  function syncRoute() {
    var path = routePath();
    if (!path || path === "/home") { showHome(); return; }
    if (!DATA) return;                    // 数据还没到，loadAll 完成后会再同步一次
    showPage(path);
  }

  function scrollToHash() {
    var h = (location.hash || "").replace(/^#/, "");
    if (!h) return;
    var target = document.getElementById(h);
    if (!target || target.hidden) return;
    // 等图片占位稳定后再滚，避免 sticky header 遮挡
    setTimeout(function () { target.scrollIntoView({ behavior: "smooth", block: "start" }); }, 120);
  }

  // ---------------- 详情弹层 ----------------
  function openDetail(kind, id) {
    modalBox.innerHTML = '<button class="close" data-close>✕</button><div class="skeleton">加载详情…</div>';
    modal.hidden = false;
    var fetcher = kind === "venue" ? A.venueDetail : kind === "course" ? A.courseDetail : A.eventDetail;
    fetcher(id).then(function (item) {
      var gallery = (item.gallery && item.gallery.length) ? item.gallery : (item.cover ? [item.cover] : []);
      var ghtml = gallery.length ? '<div class="gallery">' + gallery.map(function (g) { return img(A.thumbLarge(g), "", item.title || ""); }).join("") + "</div>" : "";
      var kv = "";
      if (kind === "venue") kv = '<div class="kv">' +
        (item.address ? "<p>📍 地址：" + esc(item.address) + "</p>" : "") +
        (item.openTime ? "<p>⏰ 开放：" + esc(item.openTime) + "</p>" : "") +
        (item.charges ? "<p>💰 收费：" + esc(item.charges) + "</p>" : "") +
        (item.price ? "<p>💰 价格：¥" + esc(item.price) + "</p>" : "") + "</div>";
      if (kind === "course") kv = '<div class="kv">' +
        (item.categoryName ? "<p>🏷️ 类型：" + esc(item.categoryName) + "</p>" : "") +
        (item.classTypeName ? "<p>👥 班型：" + esc(item.classTypeName) + "</p>" : "") +
        (item.ageRange ? "<p>👶 年龄：" + esc(item.ageRange) + "</p>" : "") +
        (item.price != null && item.price !== "" ? "<p>💰 价格：¥" + esc(item.price) + "</p>" : "") + "</div>";
      if (kind === "event") kv = '<div class="kv"><p>📅 ' + esc(A.dateText(item.startAt)) +
        (item.endAt ? " ~ " + esc(A.dateText(item.endAt)) : "") + "</p></div>";
      modalBox.innerHTML = '<button class="close" data-close>✕</button><h2>' + esc(item.title || "") + "</h2>" + ghtml +
        (C.meaningful(item.summary) ? '<p style="color:var(--muted)">' + esc(C.plain(item.summary)) + "</p>" : "") +
        (C.meaningful(item.content) ? '<div class="rich">' + C.rich(item.content) + "</div>" : "") + kv +
        '<div class="modal-foot"><a class="btn btn-primary" data-close href="#/' + esc(kind) + "/" +
        esc(A.refId(item)) + '">打开完整页面 ›</a></div>';
    }).catch(function (err) {
      modalBox.innerHTML = '<button class="close" data-close>✕</button><div class="empty">详情加载失败：' +
        esc(err && err.message || err) + "</div>";
    });
  }
  function closeModal() { modal.hidden = true; modalBox.innerHTML = ""; }

  // ---------------- 模板面板 ----------------
  function sourceLabel() {
    var local = C.loadLocal();
    var hasLocal = !!localStorage.getItem(C.STORE_KEY);
    if (hasLocal) return "本机预览（面板改动优先于后台配置）";
    if (siteState) return "后台站点配置";
    return "内置默认";
  }
  function buildPanel() {
    document.getElementById("tplSource").textContent = "当前来源：" + sourceLabel();
    document.getElementById("tplThemes").innerHTML = C.THEMES.map(function (t) {
      // 注意：属性名不能叫 data-theme —— body 上就有 data-theme（主题 token），
      // closest("[data-theme]") 会一路命中 body，把面板里所有点击都误判成切主题。
      return '<div class="theme-chip' + (state.theme === t.id ? " active" : "") + '" data-pick-theme="' + t.id + '">' +
        '<div class="sw" style="background:' + t.brand + '"></div>' + esc(t.name) + "</div>";
    }).join("");
    document.getElementById("tplLayouts").innerHTML = C.LAYOUTS.map(function (l) {
      return '<button class="layout-chip' + (state.layout === l.id ? " active" : "") + '" data-pick-layout="' + l.id + '">' +
        "<b>" + esc(l.name) + "</b><small>" + esc(l.desc) + "</small></button>";
    }).join("");
    document.getElementById("tplToggles").innerHTML = C.SECTIONS.map(function (s) {
      return '<label class="tog"><input type="checkbox" data-sec="' + s.key + '"' +
        (state.sections[s.key] ? " checked" : "") + ">" + esc(s.label) + "</label>";
    }).join("");
  }
  function commit(previewOnly) {
    if (!previewOnly) C.saveLocal(state);
    applyTheme(); applyVisibility(); renderNav(); buildPanel();
  }
  function flash(msg, isError) {
    var n = document.getElementById("tplSaved");
    if (!n) return;
    n.textContent = msg || "已保存 ✓";
    n.style.color = isError ? "#d64545" : "var(--accent)";
    clearTimeout(flash._t);
    flash._t = setTimeout(function () { n.textContent = ""; }, 3200);
  }
  function saveCurrent() {
    C.saveLocal(state);
    flash("已保存到本机预览 ✓");
  }

  // ---------------- 事件（统一委托，动态节点全生效） ----------------
  function bind() {
    document.querySelector(".brand").addEventListener("click", function (e) {
      e.preventDefault();
      if (routePath()) { location.hash = "#top"; }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    view.addEventListener("click", function (e) {
      var card = e.target.closest("[data-kind]");
      if (card) { openDetail(card.getAttribute("data-kind"), card.getAttribute("data-id")); return; }
      var tab = e.target.closest("[data-ctab]");
      if (tab) { L.switchCourseTab(view, parseInt(tab.getAttribute("data-ctab"), 10), DATA, state); return; }
      var more = e.target.closest("[data-site-route]");
      if (more) { location.hash = more.getAttribute("data-site-route"); return; }
    });
    view.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var card = e.target.closest("[data-kind]");
      if (card) { e.preventDefault(); openDetail(card.getAttribute("data-kind"), card.getAttribute("data-id")); }
    });

    document.getElementById("tplBtn").onclick = function () { tplPanel.hidden = false; buildPanel(); };
    document.getElementById("tplClose").onclick = function () { tplPanel.hidden = true; };
    tplPanel.addEventListener("click", function (e) {
      if (e.target === tplPanel) { tplPanel.hidden = true; return; }
      var t = e.target.closest("[data-pick-theme]");
      if (t) {
        state.theme = t.getAttribute("data-pick-theme");
        state.sections = Object.assign({}, C.THEME_SECTIONS[state.theme]);
        commit(); saveCurrent(); return;
      }
      var l = e.target.closest("[data-pick-layout]");
      if (l) { state.layout = l.getAttribute("data-pick-layout"); applyLayout(); commit(); saveCurrent(); return; }
      var x = e.target.closest("[data-close]");
      if (x) tplPanel.hidden = true;
    });
    document.getElementById("tplToggles").addEventListener("change", function (e) {
      var i = e.target.closest("[data-sec]");
      if (!i) return;
      state.sections[i.getAttribute("data-sec")] = i.checked ? 1 : 0;
      commit(); saveCurrent();
    });
    document.getElementById("tplReset").onclick = function () {
      state = C.sanitize(siteState || C.defaults());
      C.clearLocal();
      applyLayout(); commit(true); flash("已恢复" + (siteState ? "后台" : "默认") + "配置");
    };
    document.getElementById("tplSaveSite").onclick = function () {
      flash("正在保存到后台…");
      C.saveSiteTemplate(state).then(function (r) {
        flash(r.msg, !r.ok);
        if (r.ok) { siteState = C.sanitize(state); buildPanel(); }
      });
    };
    document.getElementById("tplExport").onclick = function () {
      C.downloadTemplate(state); flash("已导出 template.json，覆盖服务器同名文件即全站生效");
    };

    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target === modalMask || e.target.closest("[data-close]")) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      closeModal(); tplPanel.hidden = true;
    });
    window.addEventListener("hashchange", function () { syncRoute(); scrollToHash(); });
  }

  // ---------------- 导航高亮 ----------------
  function bindScrollSpy() {
    var onScroll = function () {
      var threshold = Math.max(150, window.innerHeight * 0.45);
      var links = Array.prototype.slice.call(document.querySelectorAll("#navItems .nav-link"));
      var current = "";
      links.forEach(function (a) {
        var node = document.getElementById(a.getAttribute("data-target"));
        if (!node || node.hidden) return;
        if (node.getBoundingClientRect().top <= threshold) current = a.getAttribute("data-target");
      });
      links.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("data-target") === current); });
    };
    if (spyRefresh) {
      window.removeEventListener("scroll", spyRefresh);
      window.removeEventListener("resize", spyRefresh);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    spyRefresh = onScroll;
    onScroll();
  }

  // ---------------- 启动 ----------------
  function boot() {
    bind();
    C.loadSiteTemplate().then(function (site) {
      siteState = site;                 // null = 后端/静态文件都还没配
      var local = localStorage.getItem(C.STORE_KEY);
      state = local ? C.loadLocal() : C.sanitize(site || C.defaults());
      applyTheme();
      return loadAll();
    }).then(function () {
      buildPanel();
    });
  }
  boot();
})();
