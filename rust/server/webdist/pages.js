/* ============================================================
   pages.js —— 官网自己的内容页（列表 / 详情）
   目的：主页点「查看全部」或卡片时，留在本站用桌面版式展示，
   不再把访客送去移动 H5。数据仍取 /zb/api/v2，与后台同源。

   路由（hash）：
     #/course           课程列表（分类筛选 + 关键词）
     #/course/<id>      课程详情
     #/venue  #/event  #/construction  #/company  #/card
   ============================================================ */
(function () {
  "use strict";
  var NS = (window.ZZTY = window.ZZTY || {});
  var C = NS.core, A = C.API;
  var esc = C.esc, el = C.el, img = C.img;

  var KINDS = {
    course: {
      label: "课程培训", en: "COURSE",
      desc: "按运动类型浏览在售课程，含班型、适龄与价格，可直接致电报名。",
      cat: "kcyylx",
    },
    venue: {
      label: "场地预约", en: "VENUE",
      desc: "网球、羽毛球、团建与研学场地，含地址、开放时间与收费标准。",
      cat: "xcx_cdyylx",
    },
    event: {
      label: "赛事活动", en: "EVENT",
      desc: "近期赛事与活动安排，按开始时间排序。",
    },
    construction: {
      label: "场地建设", en: "PROJECTS",
      desc: "场馆新建与翻新工程档案：工期、验收标准与现场要点。",
    },
    buddy: {
      label: "找搭子", en: "PARTNER",
      desc: "正在招募的运动搭子：项目、时间、地点一目了然。",
    },
    gear: {
      label: "体育用品", en: "GEAR",
      desc: "在售装备与器材，含价格与咨询方式。",
    },
    tutorial: {
      label: "视频号教学", en: "TUTORIAL",
      desc: "教学短视频，点开可在本站查看完整内容。",
    },
    company: { label: "关于我们", en: "ABOUT" },
    card: { label: "停车福利", en: "PARKING" },
  };

  function skeleton(text) {
    return '<div class="page-loading">' + esc(text || "加载中…") + "</div>";
  }
  function emptyBox(text) { return '<div class="empty">' + esc(text) + "</div>"; }

  function crumb(kind, tail) {
    var k = KINDS[kind] || {};
    return '<nav class="crumb"><a href="#top">首页</a><span class="crumb-sep">/</span>' +
      (tail ? '<a href="#/' + esc(kind) + '">' + esc(k.label || kind) + "</a><span class=\"crumb-sep\">/</span>" +
        "<span>" + esc(tail) + "</span>" : "<span>" + esc(k.label || kind) + "</span>") + "</nav>";
  }

  function pageHead(kind, count, extra) {
    var k = KINDS[kind] || {};
    return '<header class="page-head"><div class="page-kicker">' + esc(k.en || "") + "</div>" +
      '<div class="page-head-row"><h1 class="page-title">' + esc(k.label || kind) + "</h1>" +
      (count != null ? '<span class="page-count">' + count + " 条</span>" : "") + "</div>" +
      (k.desc ? '<p class="page-desc">' + esc(k.desc) + "</p>" : "") +
      (extra || "") + "</header>";
  }

  function cover(it) {
    return A.coverOf(it) || "";
  }

  function priceHtml(it, suffix) {
    return (it.price != null && it.price !== "")
      ? '<span class="pcard-price">¥<b>' + esc(it.price) + "</b>" + esc(suffix || "") + "</span>"
      : "";
  }

  function metaLine(kind, it) {
    if (kind === "course") return esc(it.classTypeName || it.categoryName || "");
    if (kind === "event") {
      var s = A.dateText(it.startAt);
      return s ? esc(s) + (it.endAt ? " – " + esc(A.dateText(it.endAt)) : "") : "";
    }
    if (kind === "construction") {
      var p = A.dateText(it.startAt);
      return p ? "工期 " + esc(p) + (it.endAt ? " – " + esc(A.dateText(it.endAt)) : "") : "";
    }
    if (kind === "gear") return it.price != null && it.price !== "" ? "¥" + esc(it.price) : esc(it.address || "");
    if (kind === "buddy") return esc(A.dateText(it.startAt) || it.address || "");
    if (kind === "tutorial") return esc(C.plain(it.summary).slice(0, 24));
    return esc(it.address || "");
  }

  function badge(kind, it) {
    if (kind === "course") return esc(it.categoryName || "课程");
    if (kind === "venue") return esc(it.categoryName || it.kindLabel || "场地");
    if (kind === "event") return "赛事";
    if (kind === "construction") return "工程";
    if (kind === "buddy") return "搭子";
    if (kind === "gear") return "装备";
    if (kind === "tutorial") return "教学";
    return "";
  }

  function listCard(kind, it) {
    var id = A.refId(it);
    var pic = cover(it);
    var desc = it.summary ? C.plain(it.summary).slice(0, 70) : "";
    return '<a class="pcard" href="#/' + esc(kind) + "/" + esc(id) + '">' +
      '<div class="pcard-pic">' +
      (pic ? img(pic, "pcard-img", it.title || "") : '<span class="pcard-noimg">' + esc(badge(kind, it)) + "</span>") +
      '<span class="pcard-badge">' + badge(kind, it) + "</span></div>" +
      '<div class="pcard-body">' +
      '<h3 class="pcard-title">' + esc(it.title || "") + "</h3>" +
      (desc ? '<p class="pcard-desc">' + esc(desc) + "</p>" : "") +
      '<div class="pcard-foot"><span class="pcard-meta">' + metaLine(kind, it) + "</span>" +
      (kind === "course" ? priceHtml(it, " 起") : "") + "</div>" +
      "</div></a>";
  }

  function grid(items, kind) {
    if (!items.length) return emptyBox("没有匹配的内容，换个关键词或分类试试");
    return '<div class="page-grid">' + items.map(function (it) { return listCard(kind, it); }).join("") + "</div>";
  }

  // ---------- 列表页 ----------
  function listPage(kind, initialTab) {
    var k = KINDS[kind];
    var catP = k.cat ? A.categories(k.cat).catch(function () { return []; }) : Promise.resolve([]);
    var listP = kind === "course" ? A.courses({ limit: 200 })
      : kind === "venue" ? A.venueAll({ limit: 200 })
        : A.list(kind, { limit: 200 });
    return Promise.all([listP.catch(function () { return []; }), catP]).then(function (res) {
      var items = res[0] || [], cats = res[1] || [];
      var tabHit = cats.some(function (c) { return String(c.code) === String(initialTab || ""); })
        ? String(initialTab) : "";
      var chip = function (code, name, on) {
        return '<button class="chip' + (on ? " is-active" : "") + '" data-chip="' + esc(code) + '">' + esc(name) + "</button>";
      };
      var chips = chip("", "全部", !tabHit) + cats.map(function (c) {
        return chip(c.code, c.name, String(c.code) === tabHit);
      }).join("");
      var node = el('<section class="page"><div class="wrap">' + crumb(kind) +
        pageHead(kind, items.length) +
        '<div class="page-tools"><div class="chips">' + chips + "</div>" +
        '<label class="page-search"><input type="search" placeholder="搜索' + esc(k.label) + '…" data-q /></label>' +
        "</div>" +
        '<div class="page-list">' + grid(items, kind) + "</div>" +
        "</div></section>");

      var active = tabHit;
      var q = "";
      var listBox = node.querySelector(".page-list");

      function match(it) {
        if (active) {
          var val = kind === "course" ? it.category : (it.category || it.categoryCode);
          if (String(val || "") !== active) return false;
        }
        if (!q) return true;
        var hay = [it.title, it.summary, it.address, it.content].map(function (v) {
          return String(v || "").replace(/<[^>]+>/g, "");
        }).join(" ").toLowerCase();
        return hay.indexOf(q) >= 0;
      }
      function apply() {
        var rows = items.filter(match);
        listBox.innerHTML = grid(rows, kind);
        var cnt = node.querySelector(".page-count");
        if (cnt) cnt.textContent = rows.length + " 条";
      }
      node.addEventListener("click", function (e) {
        var chip = e.target.closest("[data-chip]");
        if (!chip) return;
        active = chip.getAttribute("data-chip") || "";
        node.querySelectorAll("[data-chip]").forEach(function (b) {
          b.classList.toggle("is-active", b === chip);
        });
        apply();
      });
      node.addEventListener("input", function (e) {
        if (!e.target.matches("[data-q]")) return;
        q = String(e.target.value || "").trim().toLowerCase();
        apply();
      });
      return node;
    });
  }

  // ---------- 详情页 ----------
  function specRows(kind, it) {
    var rows = [];
    var push = function (k, v) { if (v != null && String(v).trim() !== "") rows.push([k, String(v)]); };
    if (kind === "course") {
      push("运动类型", it.categoryName);
      push("班型", it.classTypeName);
      push("适龄", it.ageRange);
      push("教练", it.coach);
      push("课时", it.classHours || it.lessonCount);
    } else if (kind === "venue") {
      push("地址", it.address);
      push("开放时间", it.openTime);
      push("收费", it.charges);
      push("咨询电话", it.contact);
    } else if (kind === "event") {
      push("开始", A.dateText(it.startAt));
      push("结束", A.dateText(it.endAt));
      push("地点", it.address);
      push("报名 / 咨询", it.contact);
    } else if (kind === "construction") {
      push("工期", [A.dateText(it.startAt), A.dateText(it.endAt)].filter(Boolean).join(" – "));
      push("地址", it.address);
      push("工程咨询", it.contact);
    }
    if (!rows.length) return "";
    return '<dl class="spec">' + rows.map(function (r) {
      return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";
    }).join("") + "</dl>";
  }

  // 场地页把 venue / teambuilding / study 三类合在一起，详情要按 id 逐个域回退
  function venueDetail(id) {
    return A.venueDetail(id)
      .catch(function () { return A.get("/teambuilding/" + encodeURIComponent(id)); })
      .catch(function () { return A.get("/study/" + encodeURIComponent(id)); });
  }

  function detailPage(kind, id) {
    var fetcher = kind === "course" ? A.courseDetail
      : kind === "venue" ? venueDetail
        : function (x) { return A.detail(kind, x); };
    return fetcher(id).then(function (it) {
      var gallery = (it.gallery && it.gallery.length) ? it.gallery : (it.cover ? [it.cover] : []);
      var hero = gallery.length
        ? '<div class="detail-media">' + img(A.thumbLarge(gallery[0]), "detail-img", it.title || "") +
          (gallery.length > 1 ? '<div class="detail-thumbs">' + gallery.slice(1, 6).map(function (g) {
            return img(A.thumb(g), "detail-thumb", it.title || "");
          }).join("") + "</div>" : "") + "</div>"
        : '<div class="detail-media is-empty"><span>暂无图片 · ' + esc(KINDS[kind].label) + "</span></div>";

      var tel = /^[\d\-+\s()]{6,}$/.test(String(it.contact || "")) ? String(it.contact).replace(/\s/g, "") : "";
      var price = (it.price != null && it.price !== "")
        ? '<div class="detail-price"><span>¥</span><b>' + esc(it.price) + "</b><small> 起</small></div>" : "";
      var cta = tel
        ? '<a class="btn btn-primary" href="tel:' + esc(tel) + '">电话咨询 ' + esc(tel) + "</a>"
        : '<a class="btn btn-primary" href="#top">返回首页</a>';

      var body = "";
      if (kind === "construction" && C.meaningful(it.showcase)) {
        body += '<div class="detail-showcase">' + C.rich(it.showcase) + "</div>";
      }
      if (C.meaningful(it.content)) {
        body += '<article class="detail-rich rich">' + C.rich(it.content) + "</article>";
      }
      if (gallery.length > 1) {
        body += '<div class="detail-gallery">' + gallery.slice(1).map(function (g) {
          return img(A.thumbLarge(g), "", it.title || "");
        }).join("") + "</div>";
      }

      return el('<section class="page detail-page"><div class="wrap">' +
        crumb(kind, it.title || "详情") +
        '<div class="detail-grid">' + hero +
        '<aside class="detail-info">' +
        '<div class="page-kicker">' + esc(KINDS[kind].en || "") + "</div>" +
        "<h1 class=\"detail-title\">" + esc(it.title || "") + "</h1>" +
        (C.meaningful(it.summary) ? '<p class="detail-lede">' + esc(C.plain(it.summary)) + "</p>" : "") +
        specRows(kind, it) + price + '<div class="detail-cta">' + cta + "</div>" +
        '<a class="detail-back" href="#/' + esc(kind) + '">← 返回' + esc(KINDS[kind].label) + "</a>" +
        "</aside></div>" +
        (body ? '<div class="detail-body">' + body + "</div>" : "") +
        "</div></section>");
    });
  }

  // ---------- 关于我们 ----------
  function companyPage() {
    return A.company().catch(function () { return []; }).then(function (rows) {
      var it = (rows || [])[0];
      if (!it) return el('<section class="page"><div class="wrap">' + crumb("company") +
        pageHead("company") + emptyBox("暂未配置企业简介") + "</div></section>");
      return el('<section class="page"><div class="wrap">' + crumb("company") +
        pageHead("company") +
        '<article class="detail-rich rich company-rich">' +
        (C.meaningful(it.content) ? C.rich(it.content) : esc(it.summary || "暂无内容")) +
        "</article></div></section>");
    });
  }

  // ---------- 停车福利 ----------
  function cardPage(data) {
    var g = (data && data.groups) || {};
    var c = (g["09"] || [])[0], tel = (g["10"] || [])[0];
    var phone = tel && /^[\d\-+\s()]{6,}$/.test(String(tel.link || "")) ? String(tel.link).replace(/\s/g, "") : "";
    var cover = c && c.cover ? A.thumbLarge(c.cover) : "";
    return el('<section class="page"><div class="wrap">' + crumb("card") + pageHead("card") +
      '<div class="card-hero">' +
      (cover ? img(cover, "card-hero-img", (c && c.title) || "停车券") : "") +
      '<div class="card-hero-body"><h2>' + esc((c && c.title) || "停车优惠券") + "</h2>" +
      '<p>' + esc((c && c.summary) || "到店出示即可抵扣停车费，详情可咨询前台。") + "</p>" +
      (phone ? '<a class="btn btn-primary" href="tel:' + esc(phone) + '">拨打 ' + esc(phone) + "</a>" : "") +
      "</div></div></div></section>");
  }

  function notFound(route) {
    return el('<section class="page"><div class="wrap"><nav class="crumb"><a href="#top">首页</a>' +
      '<span class="crumb-sep">/</span><span>未找到</span></nav>' +
      '<header class="page-head"><h1 class="page-title">没有这个页面</h1>' +
      '<p class="page-desc">地址 #' + esc(route) + " 不存在，可能内容已下线。</p></header>" +
      '<a class="btn btn-primary" href="#top">回首页</a></div></section>');
  }

  function render(route, data) {
    var raw = String(route || "");
    var tab = (raw.match(/[?&]tab=([^&#]+)/) || [])[1] || "";
    raw = raw.split("?")[0];
    var parts = raw.replace(/^\//, "").split("/");
    var kind = parts[0], id = parts[1];
    if (!KINDS[kind]) return Promise.resolve(notFound(route));
    if (kind === "card") return Promise.resolve(cardPage(data));
    if (kind === "company") return companyPage();
    if (id) return detailPage(kind, id).catch(function (err) {
      return el('<section class="page"><div class="wrap">' + crumb(kind) +
        '<header class="page-head"><h1 class="page-title">内容不存在或已下线</h1>' +
        '<p class="page-desc">' + esc(err && err.message || err) + "</p></header>" +
        '<a class="btn btn-primary" href="#/' + esc(kind) + '">返回列表</a></div></section>');
    });
    return listPage(kind, tab);
  }

  NS.pages = { render: render, KINDS: KINDS };
})();
