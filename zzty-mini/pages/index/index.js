const pageHelper = require('../../utils/page_helper.js');
const app = getApp();
import { homeSlots, hotCourses, events, filethumbpath, filethumb512path, filepath, dictList } from '../../api/api';
import { groupBy, take } from '../../utils/dto';
import { getUrlParams } from '../../utils/util';
const { baseURL } = require('../../config/config');

// 首页展示位分组码表来自字典 sytpsplx（01 轮播 02 功能菜单 … 11 视频号入口），
// 由 loadSlots 动态取回，页面不再写死，字典增删展示位时首页不会漏分组。

/**
 * 展示位图片地址。
 * PNG 基本都是带 alpha 的 3D 小图标（首页 8 宫格）：缩略图统一转 JPEG 会把
 * 透明背景压成黑色圆形底，线上是透明底彩色图标。PNG 素材只有几十 KB，直接
 * 取原图既保留透明，也避开历史黑底缩略图的缓存。JPEG 仍走 1024 档缩略图。
 */
function pictureUrl(rel) {
  if (!rel) return '';
  return /\.png$/i.test(rel) ? filepath(rel) : filethumb512path(rel);
}

/** 展示位 → 轮播组件要的结构（type/url/poster/previewUrl/path/isTab） */
function toSlide(slot) {
  const mode = slot.openMode || 'image';
  const isVideo = mode === 'video';
  const raw = isVideo ? slot.video : slot.cover;
  return {
    text: slot.title || '',
    type: mode,
    url: raw ? (isVideo ? filepath(raw) : pictureUrl(raw)) : '',
    previewUrl: raw && !isVideo ? filepath(raw) : '',
    poster: isVideo && slot.cover ? pictureUrl(slot.cover) : '',
    path: slot.link || '',
    isTab: mode === 'tabPage',
  };
}

Page({
  data: {
    logoSrc: baseURL + 'content/images/mini_logo.png',
    index_bg: `${baseURL}content/images/index_bg.png?v=2`,
    main_01: [],
    main_02: [],
    main_03: [],
    main_04: [],
    main_05: [],
    main_06: [],
    main_07: [],
    main_08: [],
    main_09: [],
    main_10: [],
    main_11: [],
    tabList: [], // 热销课程按运动类型分组的 tab
    currentTabIndex: 0,
    currentList: [],
    eventList: [],
    select_line: baseURL + 'content/images/line.png',
    statueHeight: 0,
  },

  onLoad() {
    this.setData({ statueHeight: app.globalData.statusBarHeight });
    this.loadSlots();
    this.loadHotCourses();
    this.loadEvents();
  },

  /**
   * 展示位：一次拉全量 + 字典码表，再按 slotType 分组。
   *
   * 旧实现是 9 次 `zzaaList(10, '01')…` 并发，每次一个 HTTP 往返；
   * v2 的列表接口本来就支持整表取回，前端分组比打 9 个请求快得多。
   * 分组码表也从 sytpsplx 字典动态取，字典增删展示位后首页不会漏分组。
   */
  loadSlots() {
    Promise.all([homeSlots(), dictList('sytpsplx').catch(() => [])])
      .then(([rows, types]) => {
        const codes = (types || [])
          .map(t => String((t && (t.code != null ? t.code : t.value)) || ''))
          .filter(Boolean);
        // 字典异常时退回数据里实际出现的 slotType，避免首页整页空白
        const slotCodes = codes.length
          ? codes
          : Array.from(new Set((rows || []).map(r => String(r.slotType || '')))).filter(Boolean);
        const patch = {};
        const groups = groupBy(rows || [], 'slotType');
        slotCodes.forEach(code => {
          const hit = groups.find(g => String(g.key) === code);
          patch['main_' + code] = hit ? hit.list.map(toSlide) : [];
        });
        this.setData(patch);
      })
      .catch(err => console.error('首页展示位加载失败', err));
  },

  /** 热销课程：一次取 featured=1，按运动类型分组，每组取 5 条（原 getHotCourse 的后端分组挪到前端） */
  loadHotCourses() {
    hotCourses()
      .then(rows => {
        const tabList = groupBy(rows || [], 'category').map(g => ({
          code: g.key,
          name: g.list[0].categoryName || g.key || '其他',
          // 白名单：卡片只留模板用到的字段，不把 content 富文本带进 setData
          list: take(g.list, 5).map(item => ({
            _articleId: item._articleId,
            legacyId: item.legacyId,
            title: item.title,
            classTypeName: item.classTypeName,
            price: item.price,
            imageUrl: filethumbpath(item.cover),
          })),
        }));
        this.setData({
          tabList,
          currentList: tabList[0] ? tabList[0].list : [],
          currentTabIndex: 0,
        });
      })
      .catch(err => console.error('热销课程加载失败', err));
  },

  /** 赛事活动：取最近 5 条 */
  loadEvents() {
    events({ limit: 5 })
      .then(rows => {
        this.setData({
          // 白名单：卡片只留模板用到的字段，不把 content 富文本带进 setData
          eventList: (rows || []).map(item => ({
            _articleId: item._articleId,
            legacyId: item.legacyId,
            title: item.title,
            startAt: item.startAt,
            endAt: item.endAt,
            imageUrl: filethumbpath(item.cover),
          })),
        });
      })
      .catch(err => console.error('赛事活动加载失败', err));
  },

  switchTab(e) {
    const index = parseInt(e.currentTarget.dataset.index);
    const tab = this.data.tabList[index];
    this.setData({
      currentTabIndex: index,
      currentList: tab ? tab.list : [],
    });
  },

  url(e) {
    pageHelper.url(e, this);
  },

  // 页面跳转（通用方法）
  goPage(e) {
    const menu = e.currentTarget.dataset.menu;
    if (!menu || !menu.path) {
      wx.showToast({ title: '暂未配置跳转', icon: 'none' });
      return;
    }
    if (menu.isTab) {
      const params = getUrlParams(menu.path);
      if (params && params.tab) {
        let key = '';
        if (menu.path.indexOf('course') !== -1) {
          key = 'course';
        } else if (menu.path.indexOf('site') !== -1) {
          key = 'site';
        }
        if (key) wx.setStorageSync(key + '_tab', params.tab);
      }
      wx.switchTab({ url: menu.path.split('?')[0] });
    } else {
      wx.navigateTo({ url: menu.path });
    }
  },

  goCourseList() {
    wx.switchTab({ url: '/pages/course/index' });
  },
  goCourseDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/course/detail?id=${id}` });
  },
  goEventList() {
    wx.navigateTo({ url: '/pages/event/index' });
  },
  goEventDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/event/detail?id=${id}` });
  },

  toMap(e) {
    wx.switchTab({ url: e.currentTarget.dataset.url });
  },

  onShareAppMessage() {},
});
