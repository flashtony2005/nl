/* ============================================================
   app.js —— H5 编排层：hash 路由 / 小程序同款 4-tab / 内页 / 详情 / 事件委托
   首页版式由 home.js 产出并常驻复用（切页不重建、轮播不重复起定时器）。
   所有数据来自真实 /zb/api/v2，与 zzty-mini 小程序、/site 官网同源。
   ============================================================ */
(function () {
  "use strict";
  var C = window.H5C, Home = window.H5Home, A = C.API;
  var esc = C.esc, el = C.el, img = C.img;

  var view = document.getElementById("view");
  var topbar = document.getElementById("topbar");
  var topbarTitle = document.getElementById("topbarTitle");
  var topbarSub = document.getElementById("topbarSub");
  var backBtn = document.getElementById("backBtn");
  var tabbar = document.getElementById("tabbar");

  var state = C.defaults();     // 后台模板（异步覆盖，不阻塞首屏）
  var data = null;              // 首页数据缓存
  var homeNode = null;          // 首页 DOM 常驻
  var listCache = {};           // 内页列表缓存（按查询串）
  var pageState = { venue: { code: "", kw: "" }, course: { code: "", sub: "", kw: "" }, event: { kw: "" } };
  var debounce = null;

  function go(route) {
    var r = String(route || "").trim();
    if (!r) return;
    if (/^tel:/i.test(r)) { location.href = r; return; }
    if (/^https?:\/\//i.test(r)) { window.open(r, "_blank", "noopener"); return; }
    if (r.charAt(0) !== "#") r = "#" + r;
    if (location.hash === r) { routeFn(); return; }
    location.hash = r;
  }
  function toast(msg) {
    var old = document.querySelector(".h5-toast");
    if (old) old.remove();
    var t = el('<div class="h5-toast">' + esc(msg) + "</div>");
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }
  function setChrome(name, title, sub) {
    var isHome = name === "home";
    topbar.hidden = isHome;
    document.body.classList.toggle("is-home", isHome);
    if (!isHome) { topbarTitle.textContent = title || ""; topbarSub.textContent = sub || ""; }
    var active = { event: "", me: "", company: "" }[name] || name;
    tabbar.querySelectorAll(".tab").forEach(function (t) {
      var key = t.getAttribute("data-route").replace("#/", "");
      var on = key === active;
      t.classList.toggle("active", on);
      var n = t.getAttribute("data-icon");
      var ic = t.querySelector("img");
      if (ic && n) ic.src = C.asset("home/" + n + "-" + (on ? 2 : 1) + ".png");
    });
    window.scrollTo(0, 0);
  }

  // ---------------- 通用片段 ----------------
  function searchBar(ph) {
    return '<div class="search-bar"><input class="search-input" data-kw type="search" placeholder="' + esc(ph || "请输入名称") + '">' +
      '<button class="clear-icon" data-clear type="button">×</button>' +
      '<button class="search-icon" data-search type="button">🔍</button></div>';
  }
  function tabBar(items, active, attr) {
    if (!items || !items.length) return "";
    return '<div class="tab-bar">' + items.map(function (it) {
      var code = String(it.code == null ? "" : it.code);
      return '<button class="tab-bar-item ' + (code === String(active) ? "selected" : "") + '" ' +
        attr + '="' + esc(code) + '">' + esc(it.name) + '<i class="tab-line"></i></button>';
    }).join("") + "</div>";
  }
  function renderEmpty(text) { return '<div class="empty">' + esc(text) + "</div>"; }
  function skeleton(msg) { return '<div class="skeleton">' + esc(msg || "加载中…") + "</div>"; }
  function thumbNode(src, cls, alt, emptyCls) {
    return src ? img(src, cls, alt) : '<div class="' + (emptyCls || "thumb-empty") + '">' +
      (emptyCls === "venue-noimg" ? "🏟️<small>暂无图片</small>" : "🏟️") + "</div>";
  }
  function listCard(item, kind) {
    var href = "#/" + kind + "/" + esc(A.refId(item));
    if (kind === "course") {
      return '<a class="list-item" href="' + href + '" data-go="' + href + '">' +
        thumbNode(A.thumb(item.cover), "list-thumb", item.title || "", "list-thumb thumb-empty") +
        '<div class="list-info"><div class="venue-text-tittle ellipsis-2">' + esc(item.title || "") + "</div>" +
        '<div class="normal">' + esc(item.categoryName || item.classTypeName || "") + "</div>" +
        '<div class="event-bottom-row"><div class="event-price">￥' + esc(item.price == null ? "" : item.price) + "起</div>" +
        '<span class="event-btn">查看详情</span></div></div></a>';
    }
    if (kind === "event") {
      return '<a class="list-item" href="' + href + '" data-go="' + href + '">' +
        thumbNode(A.thumb(item.cover), "list-thumb", item.title || "", "list-thumb thumb-empty") +
        '<div class="list-info"><div class="event-name ellipsis-2">' + esc(item.title || "") + "</div>" +
        '<div class="event-bottom-row"><span class="event-date">' + esc(A.dateText(item.startAt)) + "起</span>" +
        '<span class="event-btn">查看详情</span></div></div></a>';
    }
    // 场地：小程序是大图卡 + 地址 + 场地详情
    return '<a class="venue-detail" href="' + href + '" data-go="' + href + '">' +
      '<div class="venue-image-box">' + thumbNode(A.thumbLarge(item.cover), "venue-image", item.title || "", "venue-noimg") + "</div>" +
      '<div class="venue-item"><div class="venue-info">' +
      '<div class="venue-head"><span class="venue-text-tittle">' + esc(item.title || "") + "</span>" +
      '<span class="venue-text">场地详情 ›</span></div>' +
      '<div class="venue-address">地址：' + esc(item.address || "—") + "</div>" +
      (item.price ? '<div class="price-row">¥' + esc(item.price) + "起</div>" : "") +
      "</div></div></a>";
  }
  function showError(box, err, retry) {
    box.innerHTML = "";
    box.appendChild(C.errorBox(err, retry));
  }

  // ---------------- 首页 ----------------
  function drawHome() {
    if (!homeNode) {
      homeNode = Home.render(data);
      Home.init(homeNode, data);
    }
    Home.applyState(homeNode, state);
    view.replaceChildren(homeNode);
  }
  function renderHome() {
    setChrome("home");
    if (data) { drawHome(); return; }
    view.innerHTML = skeleton("加载首页…");
    C.loadData().then(function (d) {
      data = d;
      if ((location.hash || "").indexOf("#/home") === 0 || !location.hash) drawHome();
    }).catch(function (err) {
      view.innerHTML = ""; view.appendChild(C.errorBox(err, function () { data = null; renderHome(); }));
    });
  }

  // ---------------- 场地预约（小程序 pages/site/list） ----------------
  function renderVenueList(q) {
    setChrome("venue", "场地预约");
    var ps = pageState.venue;
    if (q && q.get("tab")) ps.code = q.get("tab");
    var node = el('<div class="inner-page">' + searchBar("请输入场地名称") +
      '<div data-vtabs></div><div data-list>' + skeleton("加载场地…") + "</div></div>");
    view.replaceChildren(node);
    var tabs = node.querySelector("[data-vtabs]"), box = node.querySelector("[data-list]");
    tabs.innerHTML = skeleton("加载分类…");
    A.categories("xcx_cdyylx").catch(function () { return []; }).then(function (cats) {
      var items = [{ code: "", name: "全部" }].concat((cats || []).map(function (c) { return { code: c.code, name: c.name }; }));
      tabs.innerHTML = tabBar(items, ps.code, "data-vtab");
      loadVenues(box);
    });
    var kwInput = node.querySelector("[data-kw]");
    if (kwInput) kwInput.value = ps.kw || "";
  }
  function loadVenues(box) {
    var ps = pageState.venue;
    box.innerHTML = skeleton("加载场地…");
    var key = "venue|" + ps.code + "|" + ps.kw;
    var req = listCache[key] ? Promise.resolve(listCache[key]) : A.venueAll({ kw: ps.kw || "", category: ps.code || "", limit: 100 });
    req.then(function (rows) {
      listCache[key] = rows || [];
      box.innerHTML = "";
      if (!rows || !rows.length) { box.innerHTML = renderEmpty("暂无相关数据"); return; }
      box.innerHTML = '<div class="venue-list">' + rows.map(function (v) { return listCard(v, "venue"); }).join("") + "</div>";
    }).catch(function (err) { showError(box, err, function () { loadVenues(box); }); });
  }

  // ---------------- 课程培训（小程序 pages/course/index：一级 + 二级 tab） ----------------
  function renderCourseList(q) {
    setChrome("course", "课程培训");
    var ps = pageState.course;
    if (q && q.get("tab")) ps.code = q.get("tab");
    var node = el('<div class="inner-page">' + searchBar("请输入课程名称") +
      '<div data-ctabs></div><div data-subtabs></div><div data-list>' + skeleton("加载课程…") + "</div></div>");
    view.replaceChildren(node);
    var tabs = node.querySelector("[data-ctabs]"), subs = node.querySelector("[data-subtabs]"), box = node.querySelector("[data-list]");
    tabs.innerHTML = skeleton("加载分类…");
    Promise.all([
      A.categories("kcyylx").catch(function () { return []; }),
      A.categories("kclb").catch(function () { return []; }),
    ]).then(function (res) {
      var sports = [{ code: "", name: "全部" }].concat((res[0] || []).map(function (c) { return { code: c.code, name: c.name }; }));
      var classes = [{ code: "", name: "全部班型" }].concat((res[1] || []).map(function (c) { return { code: c.code, name: c.name }; }));
      tabs.innerHTML = tabBar(sports, ps.code, "data-vtab");
      subs.innerHTML = '<div class="sub-tab-bar">' + classes.map(function (c) {
        return '<button class="sub-tab-item ' + (String(c.code) === String(ps.sub) ? "active" : "") +
          '" data-subtab="' + esc(c.code) + '">' + esc(c.name) + "</button>";
      }).join("") + "</div>";
      loadCourses(box);
    });
    var kwInput = node.querySelector("[data-kw]");
    if (kwInput) kwInput.value = ps.kw || "";
  }
  function loadCourses(box) {
    var ps = pageState.course;
    box.innerHTML = skeleton("加载课程…");
    var key = "course|" + ps.code + "|" + ps.kw;
    var req = listCache[key] ? Promise.resolve(listCache[key]) : A.courses({ kw: ps.kw || "", category: ps.code || "", limit: 100 });
    req.then(function (rows) {
      listCache[key] = rows || [];
      var list = ps.sub ? (rows || []).filter(function (r) { return String(r.classType || r.classCode || "") === ps.sub; }) : (rows || []);
      box.innerHTML = list.length
        ? '<div class="course-list">' + list.map(function (c) { return listCard(c, "course"); }).join("") + "</div>"
        : renderEmpty("暂无相关数据");
    }).catch(function (err) { showError(box, err, function () { loadCourses(box); }); });
  }

  // ---------------- 赛事活动 ----------------
  function renderEventList() {
    setChrome("course", "赛事活动");
    var ps = pageState.event;
    var node = el('<div class="inner-page">' + searchBar("请输入赛事名称") +
      '<div class="tab_name inner-title">近期赛事</div><div data-list>' + skeleton("加载赛事…") + "</div></div>");
    view.replaceChildren(node);
    var box = node.querySelector("[data-list]");
    var kwInput = node.querySelector("[data-kw]");
    if (kwInput) kwInput.value = ps.kw || "";
    loadEvents(box);
  }
  function loadEvents(box) {
    var ps = pageState.event;
    box.innerHTML = skeleton("加载赛事…");
    var key = "event|" + ps.kw;
    var req = listCache[key] ? Promise.resolve(listCache[key]) : A.events({ kw: ps.kw || "", limit: 100 });
    req.then(function (rows) {
      listCache[key] = rows || [];
      box.innerHTML = (rows && rows.length)
        ? '<div class="event-list">' + rows.map(function (e) { return listCard(e, "event"); }).join("") + "</div>"
        : renderEmpty("暂无相关数据");
    }).catch(function (err) { showError(box, err, function () { loadEvents(box); }); });
  }

  // ---------------- 详情（课程 / 场地 / 赛事 / 关于我们） ----------------
  var DETAIL_TITLE = { course: "课程详情", venue: "场地详情", event: "赛事详情", company: "关于我们" };
  function detailFields(kind, v) {
    var rows = [];
    function add(label, val, icon) { if (val != null && val !== "" && val !== "[]") rows.push("<p>" + icon + " " + esc(label) + "：" + esc(val) + "</p>"); }
    if (kind === "course") {
      add("类型", v.categoryName, "🏷️"); add("班型", v.classTypeName, "👥");
      add("适合年龄", v.ageRange, "👶"); add("价格", v.price != null && v.price !== "" ? "¥" + v.price : "", "💰");
    } else if (kind === "venue") {
      add("地址", v.address, "📍"); add("开放时间", v.openTime, "⏰");
      add("收费", v.charges, "💰"); add("价格", v.price ? "¥" + v.price : "", "💰");
    } else if (kind === "event") {
      add("时间", (A.dateText(v.startAt) || "—") + (v.endAt ? " ~ " + A.dateText(v.endAt) : ""), "📅");
      add("地点", v.address, "📍"); add("联系", v.contact, "📞");
    }
    return rows.length ? '<div class="detail-block"><h3>基本信息</h3>' + rows.join("") + "</div>" : "";
  }
  function renderDetail(kind, id) {
    setChrome(kind === "company" ? "me" : kind, DETAIL_TITLE[kind] || "详情");
    var node = el('<div class="inner-page detail-page"><div data-detail>' + skeleton("加载详情…") + "</div></div>");
    view.replaceChildren(node);
    var box = node.querySelector("[data-detail]");

    // 先试声明式渲染：内容绑定的描述有 ui 就用它，没有就回退旧版式。
    // 灰度期靠这个分支兜底 —— 某个域没配描述时，行为与改造前完全一致。
    A.renderDetail(kind, id)
      .then(function (payload) {
        var meta = (payload && payload.meta) || {};
        if (meta.hasUi && window.H5Render) {
          var r = window.H5Render.render(payload, box);
          if (r && r.ok) return { done: true };
        }
        // 服务端在无描述时已把旧版数据一并返回，省掉第二次请求
        return { done: false, legacy: payload && payload.legacy };
      })
      .catch(function () { return { done: false }; })
      .then(function (res) { if (!res.done) legacyDetail(kind, id, box, res.legacy); });
  }

  /** 旧版式：字段与顺序写死在这里，作为「没有描述」时的兜底路径。 */
  function legacyDetail(kind, id, box, preloaded) {
    var req;
    if (preloaded) req = Promise.resolve(preloaded);
    else if (kind === "course") req = A.courseDetail(id);
    else if (kind === "venue") req = A.venueDetail(id);
    else if (kind === "event") req = A.eventDetail(id);
    else req = A.company(id);
    req.then(function (v) {
      if (!v) throw new Error("详情不存在");
      var gallery = (v.gallery && v.gallery.length) ? v.gallery : (v.cover ? [v.cover] : []);
      // 头图只铺一张，其余做成可点缩略图；小程序详情页不会把 5 张图纵向堆 1000px
      var coverEdit = C.editAttr(kind, v, "cover", "封面图");
      var hero = gallery.length
        ? '<div class="detail-hero"' + coverEdit + '>' + thumbNode(A.thumbLarge(gallery[0]), "hero-img", v.title || "", "hero-empty") + "</div>" +
          (gallery.length > 1 ? '<div class="detail-thumbs">' + gallery.slice(0, 5).map(function (g, i) {
            return '<img class="detail-thumb' + (i === 0 ? " is-active" : "") + '" data-detail-pic="' +
              esc(A.thumbLarge(g)) + '" src="' + esc(A.thumb(g)) + '" alt="图 ' + (i + 1) + '"' + coverEdit + '>';
          }).join("") + "</div>" : "")
        : "";
      var intro = v.summary || v.intro || "";
      var tags = C.safeTags(v.tags).filter(function (t) { return t && t !== "[]"; });
      var html = hero +
        '<div class="detail-block"><h2 class="detail-title"' + C.editAttr(kind, v, "title", "标题") + '>' +
        esc(v.title || DETAIL_TITLE[kind]) + "</h2>" +
        (intro ? "<p" + C.editAttr(kind, v, v.summary ? "summary" : "intro", "简介") + ">" + esc(intro) + "</p>" : "") +
        (tags.length ? '<div class="tags">' + tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" : "") +
        "</div>" + detailFields(kind, v);
      if (C.meaningful(v.content)) html += '<div class="detail-block"><h3>详情</h3><div class="rich"' +
        C.editAttr(kind, v, "content", "详情正文") + '>' + C.rich(v.content) + "</div></div>";
      var cta = kind === "course" ? '<button class="btn btn-primary" data-claim="报名咨询请联系前台或小程序">立即报名</button>'
        : kind === "venue" ? '<a class="btn btn-primary" href="#/card" data-go="#/card">预约 · 领停车券</a>' : "";
      if (cta) html += '<div class="detail-cta">' + cta + "</div>";
      box.innerHTML = html;
    }).catch(function (err) { showError(box, err, function () { renderDetail(kind, id); }); });
  }

  // ---------------- 停车券（小程序 pages/card/index：长图 + 底部领取按钮） ----------------
  function renderCard() {
    setChrome("card", "停车券");
    var node = el('<div class="card-page"><div data-card>' + skeleton("加载停车券…") + "</div>" +
      '<div class="footer-bar"><button class="footer-btn" data-claim="已领取，请到店出示核销">领取停车券</button></div></div>');
    view.replaceChildren(node);
    var box = node.querySelector("[data-card]");
    A.homeSlotsByType("09").catch(function () { return []; }).then(function (rows) {
      var c = (rows || [])[0];
      if (!c || !c.cover) { box.innerHTML = renderEmpty("暂未配置停车券"); return; }
      box.innerHTML = '<div class="card-title">' + esc(c.title || "停车优惠券") + "</div>" +
        img(A.filepath(c.cover), "long-img", c.title || "停车券海报");
    });
  }

  // ---------------- 我的（小程序 pages/my/my，非 tab，从首页头像进入） ----------------
  function renderMe() {
    setChrome("me", "我的");
    var node = el('<div class="inner-page me-page"><div data-me>' + skeleton("加载中…") + "</div></div>");
    view.replaceChildren(node);
    var box = node.querySelector("[data-me]");
    var token = "";
    try { token = localStorage.getItem("zzty_token") || ""; } catch (e) {}
    Promise.all([
      token ? A.me().catch(function () { return null; }) : Promise.resolve(null),
      A.homeSlotsByType("10").catch(function () { return []; }),
      A.company().catch(function () { return []; }),
    ]).then(function (res) {
      var user = res[0], phoneRows = res[1] || [], companyRows = res[2] || [];
      var phone = ((phoneRows[0] || {}).link) || "";
      if (!/^[\d\-+\s()]{6,}$/.test(String(phone))) phone = "";
      var companyId = companyRows[0] ? A.refId(companyRows[0]) : "";
      var name = (user && (user.nickname || user.name)) || "游客";
      var avatar = (user && user.avatar) || "";
      var menu = [
        { ic: "📅", label: "我的预约", go: "#/venue" },
        { ic: "🎫", label: "我的券包", go: "#/card" },
        { ic: "🏢", label: "关于我们", go: companyId ? "#/company/" + companyId : "" },
        { ic: "📞", label: "预约咨询", go: phone ? "tel:" + phone.replace(/\s/g, "") : "" },
      ];
      var html = '<div class="profile"><div class="avatar">' +
        (avatar ? '<img src="' + esc(avatar) + '" alt="头像">' : "😎") + "</div>" +
        '<div><div class="name">' + esc(name) + '</div><div class="role">' +
        (user ? "已登录会员" : "未登录 · 请在小程序内登录") + "</div></div></div>" +
        '<div class="menu">' + menu.map(function (m) {
          return m.go ? '<a class="row" href="' + esc(m.go) + '" data-go="' + esc(m.go) + '"><span class="ic">' + m.ic + "</span>" +
            esc(m.label) + '<span class="arrow">›</span></a>' : "";
        }).join("") + "</div>" +
        '<div class="me-note">网页端暂不支持微信登录，会员功能请在小程序内使用。</div>';
      box.innerHTML = html;
    });
  }

  // ---------------- 事件委托 ----------------
  view.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    var g = t.closest("[data-go]");
    if (g) { e.preventDefault(); go(g.getAttribute("data-go")); return; }
    var clear = t.closest("[data-clear]");
    if (clear) {
      var inp = clear.parentNode.querySelector("[data-kw]");
      if (inp) { inp.value = ""; inp.dispatchEvent(new Event("input", { bubbles: true })); }
      return;
    }
    var search = t.closest("[data-search]");
    if (search) {
      var si = search.parentNode.querySelector("[data-kw]");
      if (si) si.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }
    var claim = t.closest("[data-claim]");
    if (claim) { toast(claim.getAttribute("data-claim")); claim.textContent = "已领取 ✓"; return; }
    var pic = t.closest("[data-detail-pic]");
    if (pic) {
      var main = view.querySelector(".detail-hero .hero-img");
      if (main) main.src = pic.getAttribute("data-detail-pic");
      view.querySelectorAll(".detail-thumb").forEach(function (b) { b.classList.toggle("is-active", b === pic); });
      return;
    }
    var vt = t.closest("[data-vtab]");
    if (vt) {
      var code = vt.getAttribute("data-vtab");
      var name = (location.hash.indexOf("course") >= 0) ? "course" : "venue";
      pageState[name].code = code;
      vt.parentNode.querySelectorAll(".tab-bar-item").forEach(function (b) { b.classList.toggle("selected", b === vt); });
      var box = view.querySelector("[data-list]");
      if (name === "course") loadCourses(box); else loadVenues(box);
      return;
    }
    var st = t.closest("[data-subtab]");
    if (st) {
      pageState.course.sub = st.getAttribute("data-subtab");
      st.parentNode.querySelectorAll(".sub-tab-item").forEach(function (b) { b.classList.toggle("active", b === st); });
      loadCourses(view.querySelector("[data-list]"));
    }
  });
  view.addEventListener("input", function (e) {
    if (!e.target || !e.target.matches || !e.target.matches("[data-kw]")) return;
    var kw = e.target.value;
    if (debounce) clearTimeout(debounce);
    debounce = setTimeout(function () {
      var h = location.hash;
      var name = h.indexOf("course") >= 0 ? "course" : h.indexOf("venue") >= 0 ? "venue" : "event";
      pageState[name].kw = kw;
      var box = view.querySelector("[data-list]");
      if (!box) return;
      if (name === "course") loadCourses(box);
      else if (name === "venue") loadVenues(box);
      else loadEvents(box);
    }, 250);
  });
  backBtn.addEventListener("click", function () {
    // 详情页的「‹ 返回」固定回到该类型列表页，不跟浏览器历史走：
    // 深链直接打开详情时 history.back() 会退回任意上一页甚至离开站点。
    var h = normalizeHash(location.hash || "#/home");
    var name = h.replace(/^#\//, "").split(/[?/]/)[0];
    var parent = { course: "#/course", venue: "#/venue", event: "#/event", company: "#/me",
                   card: "#/home", me: "#/home", home: "#/home" }[name] || "#/home";
    go(parent);
  });
  tabbar.querySelectorAll(".tab").forEach(function (t) {
    t.addEventListener("click", function (e) { e.preventDefault(); go(t.getAttribute("data-route")); });
  });

  // ---------------- 路由 ----------------
  function normalizeHash(h) {
    // 兼容 #venue / #course 这类无斜杠深链（官网锚点式链接也会落到这里）
    if (/^#[a-z]/i.test(h) && h.indexOf("/") < 0) return "#/" + h.slice(1);
    return h;
  }
  var routeFn = function () {
    // 切页时清掉上一页遗留的 toast，避免浮层跟着路由走到详情页
    var oldToast = document.querySelector(".h5-toast");
    if (oldToast) oldToast.remove();
    var h = normalizeHash(location.hash || "#/home");
    if (h !== location.hash) history.replaceState(null, "", location.pathname + location.search + h);
    var raw = h.replace(/^#\//, "");
    var qi = raw.indexOf("?");
    var path = qi >= 0 ? raw.slice(0, qi) : raw;
    var q = new URLSearchParams(qi >= 0 ? raw.slice(qi + 1) : "");
    var parts = path.split("/");
    var name = parts[0] || "home";
    switch (name) {
      case "venue": parts[1] ? renderDetail("venue", parts[1]) : renderVenueList(q); break;
      case "course": parts[1] ? renderDetail("course", parts[1]) : renderCourseList(q); break;
      case "event": parts[1] ? renderDetail("event", parts[1]) : renderEventList(q); break;
      case "company": parts[1] ? renderDetail("company", parts[1]) : renderMe(); break;
      case "card": renderCard(); break;
      case "me": renderMe(); break;
      case "home": renderHome(); break;
      default: renderHome(); break;
    }
  };
  window.addEventListener("hashchange", routeFn);

  // ---------------- 启动：先渲染默认，再异步套用后台模板（不重建 DOM） ----------------
  C.applyTheme(state);
  document.documentElement.style.setProperty("--line-img", 'url("' + C.asset("line.png") + '")');
  if (!location.hash) history.replaceState(null, "", location.pathname + location.search + "#/home");
  routeFn();
  C.loadSiteTemplate().then(function (s) {
    state = s;
    C.applyTheme(state);
    if (homeNode) Home.applyState(homeNode, state);
  }).catch(function () { /* 接口不可用时保持内置默认 */ });
})();
