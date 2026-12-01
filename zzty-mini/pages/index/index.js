// 首页 — 与线上「真珠体育」小程序版式与图片完全一致。
// 图片全部来自 rust 后台 home_slot 展示位，已下载到 images/online/ 用本地相对路径引用，
// 不依赖自签 HTTPS 证书（微信 image 组件对自签证书会拒载导致裂图）。
//
// 结构：搜索栏 → Banner(轮播) → 功能导航(8宫格) → 推荐内容(课程预约/场地/建设) → 热门课程 → 赛事活动

import {
  homeSlots, courses, studies, teambuildings, events,
  refId,
} from '../../api/api';

// 本地图片路径（images/online/），与 rust 后台展示位一一对应
const IMG = {
  bannerZhenzhu: '/images/online/banner_zhenzhu.jpg', // 真珠体育品牌墙 banner（截图首图）
  bannerCompany: '/images/online/banner_company.jpg',
  banner2: '/images/online/banner_2.jpg',
  banner3: '/images/online/banner_3.jpg',
  banner5: '/images/online/banner_5.jpg',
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
  cardCourse: '/images/online/card_course.jpg',
  cardVenue: '/images/online/card_venue.jpg',
  cardBuild: '/images/online/card_build.jpg',
  cardInvest: '/images/online/card_invest.jpg',
  cardShop: '/images/online/card_shop.jpg',
  cardParking: '/images/online/card_parking.jpg',
  cardMatch: '/images/online/card_match.jpg',
  cardTeach: '/images/online/card_teach.jpg',
};

// 轮播 Banner：与线上一致，真珠体育品牌墙为首图
const BANNERS = [
  { id: 'b0', imageUrl: IMG.bannerZhenzhu, url: '/pages/company/detail?id=1' },
  { id: 'b1', imageUrl: IMG.bannerCompany, url: '/pages/company/detail?id=1' },
  { id: 'b2', imageUrl: IMG.banner2, url: '/pages/channels/index' },
  { id: 'b3', imageUrl: IMG.banner3, url: '/pages/course/index' },
  { id: 'b4', imageUrl: IMG.banner5, url: '/pages/event/index' },
];

// 功能导航 8 宫格：完全按线上截图（图标 + 名称 + 跳转），图标用 rust 后台 3D 图
const NAV_ITEMS = [
  { name: '网球培训', icon: IMG.navTennis, url: '/pages/course/index' },
  { name: '匹克球培训', icon: IMG.navPickleball, url: '/pages/course/index' },
  { name: '体能训练', icon: IMG.navFitness, url: '/pages/study/index' },
  { name: '农场研学', icon: IMG.navFarm, url: '/pages/study/index' },
  { name: '团建活动', icon: IMG.navTeam, url: '/pages/partner/index' },
  { name: '找搭子', icon: IMG.navBuddy, url: '/pages/partner/index' },
  { name: '体育用品', icon: IMG.navGear, url: '/pages/goods/detail?id=1' },
  { name: '赛事活动', icon: IMG.navEvent, url: '/pages/event/index' },
];

// 推荐内容：课程预约 / 场地预约 / 场地建设（与线上截图一致）
const RECOMMEND = [
  { id: 'r1', title: '课程预约', typeName: '预约', imageUrl: IMG.cardCourse, url: '/pages/course/index' },
  { id: 'r2', title: '场地预约', typeName: '场地', imageUrl: IMG.cardVenue, url: '/pages/site/list' },
  { id: 'r3', title: '场地建设', typeName: '建设', imageUrl: IMG.cardBuild, url: '/pages/company/detail?id=1' },
];

const CARD_COLORS = [
  'linear-gradient(135deg, #c8e6c9 0%, #81c784 100%)',
  'linear-gradient(135deg, #dcedc8 0%, #aed581 100%)',
  'linear-gradient(135deg, #f9fbe7 0%, #c5e1a5 100%)',
  'linear-gradient(135deg, #e8f5e9 0%, #a5d6a7 100%)',
];
const CARD_ICONS = ['🎾', '⚡', '🏆', '⌚'];
const ACT_COLORS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
];
const ACT_ICONS = ['🏆', '🎯', '🎪'];

function stripHtml(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

function toCourse(item, idx, kind) {
  // v2 读层已把「分」换算成「元」返回，前端直接用。
  const price = item.price != null && Number(item.price) > 0 ? String(item.price) : '';
  const desc = stripHtml(item.summary || item.content || '').slice(0, 20);
  return {
    id: refId(item), kind,
    title: item.title || '', desc, price,
    tag: item.classTypeName || item.categoryName || '热门',
    icon: CARD_ICONS[idx % CARD_ICONS.length],
    bgColor: CARD_COLORS[idx % CARD_COLORS.length],
  };
}

function toActivity(item, idx) {
  return {
    id: refId(item),
    title: item.title || '',
    time: String(item.startAt || '').slice(0, 10) || '待定',
    location: item.address || '',
    status: '进行中',
    icon: ACT_ICONS[idx % ACT_ICONS.length],
    bgColor: ACT_COLORS[idx % ACT_COLORS.length],
  };
}

Page({
  data: {
    banners: BANNERS,
    navList: NAV_ITEMS.map((n, i) => Object.assign({ id: 'nav_' + i, isImage: true }, n)),
    recommendContents: RECOMMEND,
    currentTab: 'tennis',
    courseList: [],
    allCourses: {},
    activities: [],
  },

  onLoad() {
    this.loadCourses();
    this.loadActivities();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
  },

  /** 热门课程：一次取三类，缓存到 allCourses，tab 纯前端切换 */
  loadCourses() {
    Promise.all([
      courses({ limit: 100 }).catch(() => []),
      studies({ limit: 100 }).catch(() => []),
      teambuildings({ limit: 100 }).catch(() => []),
    ])
      .then(([tennis, study, team]) => {
        const allCourses = {
          tennis: (tennis || []).map((it, i) => toCourse(it, i, 'course')),
          fitness: (study || []).concat(team || []).map((it, i) => toCourse(it, i, it.kind || 'study')),
          pickleball: (tennis || []).map((it, i) => toCourse(it, i, 'course')),
        };
        this.setData({ allCourses, courseList: allCourses.tennis || [] });
      })
      .catch(err => console.error('课程加载失败', err));
  },

  loadActivities() {
    events({ limit: 5 })
      .then(rows => this.setData({ activities: (rows || []).map(toActivity) }))
      .catch(err => console.error('赛事加载失败', err));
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
    // tabBar 页面用 switchTab
    const tabPages = ['/pages/course/index', '/pages/site/list', '/pages/event/index', '/pages/study/index'];
    if (tabPages.indexOf(url.split('?')[0]) >= 0) wx.switchTab({ url: url.split('?')[0] });
    else wx.navigateTo({ url });
  },

  goToContentDetail(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) return;
    const tabPages = ['/pages/course/index', '/pages/site/list'];
    if (tabPages.indexOf(url) >= 0) wx.switchTab({ url });
    else wx.navigateTo({ url });
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab, courseList: this.data.allCourses[tab] || [] });
  },

  goToCourseDetail(e) {
    const { id, kind } = e.currentTarget.dataset;
    if (!id) return;
    const k = kind === 'study' ? '/pages/study/detail' : '/pages/course/detail';
    wx.navigateTo({ url: `${k}?id=${id}` });
  },

  goToActivityDetail(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/pages/event/detail?id=${id}` });
  },

  onShareAppMessage() {
    return { title: '真珠体育 - 专业网球培训平台', path: '/pages/index/index' };
  },
});
