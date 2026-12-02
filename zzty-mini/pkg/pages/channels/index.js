import { categoriesOf, tutorials, filethumbpath, refId, img } from '../../../../api/api';
const { baseURL } = require('../../../../config/config');

Page({
  data: {
    teachingTypes: [],
    categoryCode: '',
    kw: '',
    tabIndex: 0,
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

  goCourseDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/channels/detail?id=' + id });
  },

  onLoad() {
    // 教学类型（原 zzak02，曾被误当作联系方式）现在是真的分类维度 jxlx
    categoriesOf('jxlx')
      .then(teachingTypes => {
        this.setData({
          teachingTypes: teachingTypes || [],
          tabIndex: 0,
          categoryCode: teachingTypes && teachingTypes[0] ? teachingTypes[0].code : '',
        });
        this.getList();
      })
      .catch(err => {
        console.log('教学类型加载异常', err);
        this.getList();
      });
  },

  getList() {
    tutorials({ category: this.data.categoryCode, kw: this.data.kw })
      .then(rows => {
        this.setData({
          // 白名单：列表卡片只留模板用到的字段，不把 content 富文本带进 setData
          list: (rows || []).map(item => ({
            _articleId: item._articleId,
            title: item.title,
            coverImg: img(item.cover),
            refId: refId(item),
          })),
        });
      })
      .catch(err => {
        console.error('视频号列表加载失败', err);
        this.setData({ list: [] });
      });
  },

  onShareAppMessage() {},
});
