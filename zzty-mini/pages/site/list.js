import {
  categoriesOf,
  venues,
  venueAll,
  teambuildings,
  studies,
  refId,
  img,
} from '../../api/api';
const { baseURL } = require('../../config/config');

// 各 kind 的详情页与展示文案。旧接口把这三类在服务端 UNION 成同一个 DTO，
// 现在后端返回的是各自完整实体，页面自己按 kind 分流（信息量更大）。
const DETAIL_PAGE = {
  venue: '/pkg/pages/site/detail',
  teambuilding: '/pkg/pages/train/detail',
  study: '/pkg/pages/study/detail',
};
const KIND_LABEL = {
  venue: '',
  teambuilding: '团建活动',
  study: '农场研学',
};

Page({
  data: {
    tabIndex: 0,
    tabCode: '01',
    list: [],
    kw: '',
    categoryList: [],
    select_line: baseURL + 'content/images/line.png',
    now_right_0: baseURL + 'content/images/now_right_0.png',
  },

  onLoad(options) {
    // 场地页 tab 用的是「小程序场地预约类型」这一维度（01 网球场 … 05 农场研学），
    // 和 venue 自己的 category（球场类型）不是同一套，注意别混。
    // options.code 支持从首页 8 宫格直达某个分类（04 团建活动 / 05 农场研学）。
    const wantCode = options && options.code ? String(options.code) : '';
    categoriesOf('xcx_cdyylx')
      .then(categoryList => {
        const list = categoryList || [];
        let idx = 0;
        if (wantCode) {
          const i = list.findIndex(c => String(c.code) === wantCode);
          if (i >= 0) idx = i;
        }
        const cur = list[idx];
        this.setData({
          categoryList: list,
          tabIndex: idx,
          tabCode: cur ? cur.code : '01',
        });
        this.getList();
      })
      .catch(err => {
        console.log('分类加载异常', err);
        this.getList();
      });
  },

  getList() {
    const { tabCode, kw } = this.data;
    let req;
    if (tabCode === '00') {
      // 全部：venue + teambuilding + study 一次查回（后端 kind IN，不再是三表 UNION）
      req = venueAll({ kw });
    } else if (tabCode === '04') {
      req = teambuildings({ kw });
    } else if (tabCode === '05') {
      req = studies({ kw });
    } else {
      req = venues({ category: tabCode, kw });
    }

    req
      .then(rows => {
        this.setData({ list: (rows || []).map(item => this.toCard(item)) });
      })
      .catch(err => {
        console.error('场地列表加载失败', err);
        this.setData({ list: [] });
      });
  },

  /** 实体 → 列表卡片：只剩展示需要的字段 */
  toCard(item) {
    const kind = item.kind || 'venue';
    const label = KIND_LABEL[kind] || '';
    const extra =
      kind === 'teambuilding' ? item.headcount || '' : kind === 'study' ? item.audience || '' : '';
    // 白名单：卡片模板只消费这些字段，不再 ...item 把 content 富文本带进 setData
    return {
      _articleId: item._articleId,
      title: item.title,
      coverImg: img(item.cover),
      detailUrl: DETAIL_PAGE[kind] || DETAIL_PAGE.venue,
      refId: refId(item),
      tagText: label || item.categoryName || '',
      tagExtra: extra,
      address: item.address || '',
      price: item.price,
    };
  },

  onSearchInput(e) {
    this.setData({ kw: e.detail.value });
  },

  clearSearch() {
    this.setData({ kw: '' });
  },

  doSearch() {
    this.setData({ tabIndex: -1, tabCode: '00' });
    this.getList();
  },

  switchTab(e) {
    const index = parseInt(e.currentTarget.dataset.index);
    const code = e.currentTarget.dataset.code;
    this.setData({ tabIndex: index, tabCode: code });
    this.getList();
  },

  goSiteDetail(e) {
    const url = e.currentTarget.dataset.url;
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `${url}?id=${id}` });
  },

  onShow() {
    const active = wx.getStorageSync('site_tab');
    if (active) {
      const index = this.data.categoryList.findIndex(item => item.code == active);
      this.setData({ tabIndex: index < 0 ? 0 : index, tabCode: active });
      this.getList();
      wx.removeStorageSync('site_tab');
    }
  },

  onShareAppMessage() {},
});
