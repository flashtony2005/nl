import { getDict, zzahListApi, filethumbpath, filethumb512path } from '../../api/api';
Page({
  data: {
    tabIndex: 0,
    list: [],
    zzah02: '',
  },

  onLoad(options) {
    this.getList();
  },
  getList() {
    zzahListApi(0, '', this.data.zzah02).then(res => {
      if (res) {
        console.log(res);
        if (res && res.length > 0) {
          for (let i = 0; i < res.length; i++) {
            const realPath = (res[i].img || '').replace(/\\/g, '/');
            res[i].coverImg = filethumb512path(realPath);
          }
        }
        this.setData({ list: res });
      }
    });
  },
  // 搜索输入
  onSearchInput(e) {
    console.log('搜索关键词：', e.detail.value);
    this.setData({ zzah02: e.detail.value });
  },

  // 清空搜索
  clearSearch() {
    this.setData({
      zzah02: '',
      // list: [] // 如果你想清空时清空列表，打开这句
    });
  },
  // 执行搜索
  doSearch() {
    this.getList();
  },

  // 跳转到场地详情
  goSiteDetail(e) {
    const id = e.currentTarget.dataset.id;
    console.log(id);
    wx.navigateTo({ url: `/pages/site/detail?id=${id}` });
  },
  onShow() {},
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
});
