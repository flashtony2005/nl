// 首页 — 与线上「真珠体育」小程序版式与图片完全一致。
// 所有展示位内容（图片 / 标题 / 跳转 / 顺序）都来自 rust 后台 home_slot 展示位，
// 图片经 img() 映射到包内 .webp 副本（规避微信 image 组件对自签 HTTPS 证书拒载）。
// 品牌墙首图也是后台 home_slot_30（sort=0），无任何本地硬编码兜底。
//
// 结构：搜索栏 → Banner(轮播) → 功能导航(8宫格) → 推荐内容(课程预约/场地/建设) → 课程列表(线上正式版样式) → 赛事活动

import { courses, refId, courseCover, homeSlots, img, imgLocal, siteTemplate } from '../../api/api';

// 后台 slotType → 展示位分组（码表见字典 sytpsplx / content_types.field_schema）
const SLOT = {
  BANNER: '01', NAV: '02', INVEST: '03', SHOP: '04', VIDEO: '05',
  REC_MAIN: '06', REC_SUB1: '07', REC_SUB2: '08',
};

// 推荐位文案：图片/标题/跳转走后台，副标题/按钮文案是版式固定文案（后台无此字段）
const SUB_COPY = {
  [SLOT.REC_SUB1]: { color: 'green', subtitle: '室内1号｜标准场｜硬地', btnText: '点击预约' },
  [SLOT.REC_SUB2]: { color: 'orange', subtitle: '一站式体育场地解决方案', btnText: '点击联系我们' },
};

/** 后台 link 里的 ?tab=XX 统一转成前端 goToNav 消费的 ?code=XX */
function navUrl(link) {
  return String(link || '').replace(/([?&])tab=/g, '$1code=');
}

/** 按 slotType 分组、按 sortOrder 排序，返回摊平后的后台行 */
function groupSlots(rows) {
  const by = {};
  (rows || [])
    .filter(r => r && r.status !== 'draft')
    .forEach(r => {
      const t = String(r.slotType || '');
      (by[t] = by[t] || []).push(r);
    });
  Object.keys(by).forEach(t => by[t].sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0)));
  return by;
}

/** 后台展示位行 → 首页卡片数据（图片一律经 img() 映射本地副本） */
function toBanner(r, i) {
  return { id: 'b' + i, imageUrl: img(r.cover), url: navUrl(r.link) };
}
function toNav(r, i) {
  return { id: 'nav_' + i, isImage: true, name: r.title || '', icon: img(r.cover), url: navUrl(r.link) };
}
function toRec(r) {
  return { id: r._articleId || r.title, title: r.title || '', imageUrl: img(r.cover), url: navUrl(r.link) };
}

function stripHtml(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

/** 分类 → 首页 tab 键（网球课 / 匹克球 / 体能训练） */
function courseTabOf(categoryName) {
  const c = String(categoryName || '');
  if (c.indexOf('匹克球') >= 0) return 'pickleball';
  if (c.indexOf('体能') >= 0) return 'fitness';
  return 'tennis';
}

/** 后端 course 无 cover 字段，封面按「分类 + 课名」映射到包内图（与线上一致） */
function toCourse(item, idx, kind) {
  // v2 读层已把「分」换算成「元」返回，前端直接用。
  const price = item.price != null && Number(item.price) > 0 ? Number(item.price) : null;
  const priceNum = price == null ? '' : (Number.isInteger(price) ? String(price) : price.toFixed(1));
  return {
    id: refId(item),
    kind,
    title: item.title || '',
    tag: item.classTypeName || item.categoryName || '',
    priceNum,
    cover: courseCover(item.title, item.categoryName),
  };
}

Page({
  data: {
    banners: [],
    navList: [],
    recommendMain: null,
    recommendSub: [],
    investImage: '',
    shopImage: '',
    teachImage: '',
    companyVideoPoster: '/images/online/company_video_poster.webp',
    courseTab: 'tennis',
    courseList: [],
    allCourses: { tennis: [], pickleball: [], fitness: [] },
    // 区块显隐：默认全开，模板接口回来后按 surfaces.mini 覆盖
    show: {
      search: true, hero: true, menu: true, venue: true,
      ad03: true, course: true, ad04: true, ad11: true, video: true,
    },
  },

  onLoad() {
    this.loadHomeSlots();
    this.loadCourses();
    this.loadTemplate();
  },

  /**
   * 首页模板：surfaces.mini 决定这一端显示哪些区块。
   * 顺序仍按 WXML 固定（小程序区块结构静态），这里只做显隐，避免整页重排。
   */
  loadTemplate() {
    siteTemplate()
      .then(tpl => {
        const surfaces = (tpl && tpl.surfaces) || {};
        const list = Array.isArray(surfaces.mini) ? surfaces.mini : null;
        const sections = (tpl && tpl.sections) || {};
        const show = {};
        ['search', 'hero', 'menu', 'venue', 'ad03', 'course', 'ad04', 'ad11', 'video'].forEach(k => {
          const inSurface = list ? list.indexOf(k) >= 0 : true;
          show[k] = inSurface && sections[k] !== 0;
        });
        this.setData({ show });
      })
      .catch(() => {
        // 模板接口不可用时保持全显示，不能让首页因为配置拉不到而空掉
      });
  },

  /** 首页展示位：一次拉全 home_slot，按 slotType 分组渲染（标题/图/跳转/顺序全走后台） */
  loadHomeSlots() {
    homeSlots()
      .then(rows => {
        const g = groupSlots(rows);
        const pick = t => (g[t] || [])[0];

        // 轮播：全部来自后台 01（home_slot_30 品牌墙 sort=0 排首图）。线上共 5 张，取前 5 条；
        // home_slot_29「真珠体育用品」虽被标 01，实际已用于用品入口，排在末尾不进轮播
        const banners = (g[SLOT.BANNER] || []).slice(0, 5).map(toBanner);

        // 8 宫格导航：后台 02
        const navList = (g[SLOT.NAV] || []).map(toNav);

        // 推荐大卡：后台 06
        const main = pick(SLOT.REC_MAIN);
        const recommendMain = main ? toRec(main) : null;

        // 推荐小卡：后台 07 / 08，副标题与按钮文案是版式固定值
        const recommendSub = [SLOT.REC_SUB1, SLOT.REC_SUB2].map(t => {
          const r = pick(t);
          if (!r) return null;
          return Object.assign(toRec(r), SUB_COPY[t] || {});
        }).filter(Boolean);

        // 单图入口：赛事招商 03 / 体育用品 04 / 教学 11，视频封面 05 取 gallery[0]
        const invest = pick(SLOT.INVEST);
        const shop = pick(SLOT.SHOP);
        const teach = pick('11');
        const video = pick(SLOT.VIDEO);
        const videoCover = video && ((video.gallery || [])[0] || video.cover);

        this.setData({
          banners,
          navList,
          recommendMain,
          recommendSub,
          investImage: invest ? img(invest.cover) : '',
          shopImage: shop ? img(shop.cover) : '',
          teachImage: teach ? img(teach.cover) : '',
          companyVideoPoster: imgLocal(videoCover) || this.data.companyVideoPoster,
        });
      })
      .catch(err => console.error('首页展示位加载失败', err));
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
  },

  /** 课程列表：与线上正式版一致（私教一对一 → 课后班 → 周末班，按价格升序） */
  loadCourses() {
    // 首页只展示推荐课程（与线上一致：网球 3 门 / 匹克球 4 门 / 体能 1 门），全量在课程列表页
    courses({ featured: 1, limit: 100 })
      .then(rows => {
        const all = { tennis: [], pickleball: [], fitness: [] };
        (rows || []).forEach((it, i) => {
          all[courseTabOf(it.categoryName)].push(toCourse(it, i, 'course'));
        });
        Object.keys(all).forEach(k => {
          all[k].sort((a, b) => (Number(a.priceNum) || 0) - (Number(b.priceNum) || 0));
        });
        this.setData({ allCourses: all, courseList: all[this.data.courseTab] || [] });
      })
      .catch(err => console.error('课程加载失败', err));
  },

  /** 热销课程 tab：网球课 / 匹克球 / 体能训练 */
  switchCourseTab(e) {
    const tab = e.currentTarget.dataset.tab;
    if (!tab || tab === this.data.courseTab) return;
    this.setData({ courseTab: tab, courseList: this.data.allCourses[tab] || [] });
  },


  handleSearchTap() {
    wx.navigateTo({ url: '/pages/course/index' });
  },

  /** 统一跳转：tabBar 页用 switchTab（参数存 storage），其余用 navigateTo */
  navigateByUrl(url) {
    if (!url) return;
    const [path, query] = String(url).split('?');
    const tabPages = ['/pages/course/index', '/pages/site/list'];
    if (tabPages.indexOf(path) >= 0) {
      const m = (query || '').match(/code=([^&]+)/);
      if (m) {
        const code = decodeURIComponent(m[1]);
        // 课程页和场地页各用各的 storage key，别写串
        wx.setStorageSync(path === '/pages/course/index' ? 'course_tab' : 'site_tab', code);
      }
      wx.switchTab({ url: path });
    } else {
      wx.navigateTo({ url });
    }
  },

  goToBannerDetail(e) {
    this.navigateByUrl(e.currentTarget.dataset.url);
  },

  goToNav(e) {
    this.navigateByUrl(e.currentTarget.dataset.url);
  },

  goToContentDetail(e) {
    this.navigateByUrl(e.currentTarget.dataset.url);
  },

  goToCourseDetail(e) {
    const { id, kind } = e.currentTarget.dataset;
    if (!id) return;
    const k = kind === 'study' ? '/pkg/pages/study/detail' : '/pkg/pages/course/detail';
    wx.navigateTo({ url: `${k}?id=${id}` });
  },


  onShareAppMessage() {
    return { title: '真珠体育 - 专业网球培训平台', path: '/pages/index/index' };
  },
});
