import { venues, filethumbpath, refId } from '../../../api/api';

// 说明：`pages/site/list` 才是 tabBar 上的场地预约页（带 5 个分类 tab）。
// 这一页保留为「全部场地」的纯列表入口（可被分享/深链直达），只查 venue 一类。
Page({
  data: {
    kw: '',
    list: [],
  },

  onLoad() {
    this.getList();
  },

  getList() {
    venues({ kw: this.data.kw })
      .then(rows => {
        this.setData({
          // 白名单：只留卡片模板用到的字段，列表吃 512 档封面
          list: (rows || []).map(item => ({
            _articleId: item._articleId,
            title: item.title,
            categoryName: item.categoryName,
            address: item.address || '',
            coverImg: filethumbpath(item.cover),
            refId: refId(item),
          })),
        });
      })
      .catch(err => {
        console.error('场地列表加载失败', err);
        this.setData({ list: [] });
      });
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

  goSiteDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pkg/pages/site/detail?id=${id}` });
  },

  onShareAppMessage() {},
});
