// 首页 — 与线上「真珠体育」小程序版式与图片完全一致。
// 图片全部来自 rust 后台 home_slot 展示位，已下载到 images/online/ 用本地相对路径引用，
// 不依赖自签 HTTPS 证书（微信 image 组件对自签证书会拒载导致裂图）。
//
// 结构：搜索栏 → Banner(轮播) → 功能导航(8宫格) → 推荐内容(课程预约/场地/建设) → 课程列表(线上正式版样式) → 赛事活动

import { courses, refId, courseCover } from '../../api/api';

// 本地图片路径（images/online/），与 rust 后台展示位一一对应
const IMG = {
  bannerZhenzhu: '/images/online/banner_zhenzhu.webp', // 真珠体育品牌墙 banner（截图首图）
  bannerCompany: '/images/online/banner_company.webp',
  banner2: '/images/online/banner_2.webp',
  banner3: '/images/online/banner_3.webp',
  banner5: '/images/online/banner_5.webp',
  // 8 个 3D 功能导航图标
  navTennis: '/images/online/nav_tennis.png',
  navPickleball: '/images/online/nav_pickleball.png',
  navFitness: '/images/online/nav_fitness.png',
  navFarm: '/images/online/nav_farm.png',
  navTeam: '/images/online/nav_team.png',
  navBuddy: '/images/online/nav_buddy.png',
  navGear: '/images/online/nav_gear.png',
  navEvent: '/images/online/nav_event.png',
  // 服务入口实景图
  cardCourse: '/images/online/card_course.webp',
  cardVenue: '/images/online/card_venue.webp',
  cardBuild: '/images/online/card_build.webp',
  cardInvest: '/images/online/card_invest.webp',
  cardShop: '/images/online/card_shop.webp',
  cardParking: '/images/online/card_parking.webp',
  cardMatch: '/images/online/card_match.webp',
  cardTeach: '/images/online/card_teach.webp',
};

// 轮播 Banner：与线上一致，真珠体育品牌墙为首图
const BANNERS = [
  // 与线上轮播一致：品牌墙→体育用品商城；公司简介→公司页；教学频道→教学视频；
  // 夏令营→赛事活动；荣誉展示柜→公司页（荣誉资质）
  { id: 'b0', imageUrl: IMG.bannerZhenzhu, url: '/pkg/pages/goods/detail?id=1' },
  { id: 'b1', imageUrl: IMG.bannerCompany, url: '/pkg/pages/company/detail?id=1' },
  { id: 'b2', imageUrl: IMG.banner2, url: '/pkg/pages/channels/index' },
  { id: 'b3', imageUrl: IMG.banner3, url: '/pkg/pages/event/index' },
  { id: 'b4', imageUrl: IMG.banner5, url: '/pkg/pages/company/detail?id=1' },
];

// 功能导航 8 宫格：完全按线上截图（图标 + 名称 + 跳转），图标用 rust 后台 3D 图
const NAV_ITEMS = [
  { name: '网球培训', icon: IMG.navTennis, url: '/pages/course/index?code=01' },
  { name: '匹克球培训', icon: IMG.navPickleball, url: '/pages/course/index?code=02' },
  { name: '体能训练', icon: IMG.navFitness, url: '/pages/course/index?code=03' },
  { name: '农场研学', icon: IMG.navFarm, url: '/pages/site/list?code=05' },
  { name: '团建活动', icon: IMG.navTeam, url: '/pages/site/list?code=04' },
  { name: '找搭子', icon: IMG.navBuddy, url: '/pkg/pages/partner/index' },
  { name: '体育用品', icon: IMG.navGear, url: '/pkg/pages/goods/detail?id=1' },
  { name: '赛事活动', icon: IMG.navEvent, url: '/pkg/pages/event/index' },
];

// 推荐内容：线上版式——左侧大卡「课程预约」占两行，右侧上下两小卡「场地预约 / 场地建设」
const RECOMMEND_MAIN = {
  id: 'r1', title: '课程预约', imageUrl: IMG.cardCourse, url: '/pages/course/index',
};

const RECOMMEND_SUB = [
  {
    id: 'r2', title: '场地预约', color: 'green',
    subtitle: '室内1号｜标准场｜硬地', btnText: '点击预约',
    imageUrl: IMG.cardVenue, url: '/pages/site/list',
  },
  {
    id: 'r3', title: '场地建设', color: 'orange',
    subtitle: '一站式体育场地解决方案', btnText: '点击联系我们',
    // 线上「场地建设」进的是工程部（中山市恩耀体育工程部），不是公司简介
    imageUrl: IMG.cardBuild, url: '/pkg/pages/site/info?id=n179436867460',
  },
];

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
    banners: BANNERS,
    navList: NAV_ITEMS.map((n, i) => Object.assign({ id: 'nav_' + i, isImage: true }, n)),
    recommendMain: RECOMMEND_MAIN,
    recommendSub: RECOMMEND_SUB,
    investImage: IMG.cardInvest,
    shopImage: IMG.cardShop,
    teachImage: IMG.cardTeach,
    companyVideoPoster: '/images/online/company_video_poster.webp',
    courseTab: 'tennis',
    courseList: [],
    allCourses: { tennis: [], pickleball: [], fitness: [] },
  },

  onLoad() {
    this.loadCourses();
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

  goToBannerDetail(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) return;
    wx.navigateTo({ url });
  },

  goToNav(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) return;
    const [path, query] = url.split('?');
    // tabBar 页面用 switchTab（不能带参数），分类 code 交给目标页 onShow 从 storage 消费
    const tabPages = ['/pages/course/index', '/pages/site/list', '/pkg/pages/event/index', '/pkg/pages/study/index'];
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

  goToContentDetail(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) return;
    const tabPages = ['/pages/course/index', '/pages/site/list'];
    if (tabPages.indexOf(url) >= 0) wx.switchTab({ url });
    else wx.navigateTo({ url });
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
