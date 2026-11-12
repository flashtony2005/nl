import { categoriesOf, courses, filethumbpath } from '../../api/api';
const { baseURL } = require('../../config/config');

Page({
  data: {
    // 一级 Tab：运动类型（分类维度 kcyylx）
    sportTypes: [],
    // 二级 Tab：课程类别（分类维度 kclb）
    classTypes: [],
    categoryCode: '0',
    classTypeCode: '0',
    kw: '',
    tabIndex: 0,
    subTabIndex: 0,
    list: [],
    select_line: baseURL + 'content/images/line.png',
  },

  onSearchInput(e) {
    this.setData({ kw: e.detail.value });
  },

  clearSearch() {
    this.setData({ kw: '' });
  },

  doSearch() {
    this.getList();
  },

  switchTab(e) {
    this.setData({
      tabIndex: parseInt(e.currentTarget.dataset.index),
      categoryCode: e.currentTarget.dataset.code,
    });
    this.getList();
  },

  switchSubTab(e) {
    this.setData({
      subTabIndex: parseInt(e.currentTarget.dataset.index),
      classTypeCode: e.currentTarget.dataset.code,
    });
    this.getList();
  },

  goCourseDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/course/detail?id=' + id });
  },

  onLoad() {
    // 筛选项来自 category 表（不是 dictionary）—— 列表过滤走的就是这张表的 scope+code
    Promise.all([categoriesOf('kcyylx'), categoriesOf('kclb')])
      .then(([sportTypes, classTypes]) => {
        this.setData({
          sportTypes: sportTypes || [],
          classTypes: classTypes || [],
          tabIndex: 0,
          subTabIndex: 0,
          categoryCode: sportTypes && sportTypes[0] ? sportTypes[0].code : '0',
          classTypeCode: classTypes && classTypes[0] ? classTypes[0].code : '0',
        });
        this.getList();
      })
      .catch(err => {
        console.log('分类加载异常', err);
        this.getList();
      });
  },

  getList() {
    const { categoryCode, classTypeCode, kw } = this.data;
    // code 为 '0' 表示「不限」——不传该参数，后端就不会加这个条件
    courses({
      category: categoryCode === '0' ? '' : categoryCode,
      classType: classTypeCode === '0' ? '' : classTypeCode,
      kw,
    })
      .then(rows => {
        this.setData({
          // 白名单：只把卡片模板真正用到的字段送进 setData，
          // 不再 ...item 把 content 等富文本整包带进来
          list: (rows || []).map(item => ({
            _articleId: item._articleId,
            legacyId: item.legacyId,
            title: item.title,
            price: item.price,
            coverImg: filethumbpath(item.cover),
          })),
        });
      })
      .catch(err => {
        console.error('课程列表加载失败', err);
        this.setData({ list: [] });
      });
  },

  onShow() {
    const active = wx.getStorageSync('course_tab');
    if (active) {
      const index = this.data.sportTypes.findIndex(item => item.code == active);
      this.setData({ tabIndex: index < 0 ? 0 : index, categoryCode: active });
      this.getList();
      wx.removeStorageSync('course_tab');
    }
  },

  onShareAppMessage() {},
});
