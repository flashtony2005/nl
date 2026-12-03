import { teambuildings, filethumbpath, refId } from '../../../api/api';

Page({
  data: {
    list: [],
    kw: '',
  },

  onLoad() {
    this.getList();
  },

  getList() {
    teambuildings({ kw: this.data.kw })
      .then(rows => {
        this.setData({
          // 白名单：只留卡片模板用到的字段，列表吃 512 档封面
          list: (rows || []).map(item => ({
            _articleId: item._articleId,
            title: item.title,
            address: item.address || '',
            categoryName: item.categoryName,
            headcount: item.headcount,
            price: item.price,
            coverImg: filethumbpath(item.cover),
            refId: refId(item),
          })),
        });
      })
      .catch(err => {
        console.error('团建列表加载失败', err);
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
    wx.navigateTo({ url: `/pkg/pages/train/detail?id=${id}` });
  },

  onShareAppMessage() {},
});
