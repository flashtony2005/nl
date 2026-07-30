import { getDict, zzadListApi, filethumb512path, filethumbpath } from '../../api/api';
Page({
  data: {
    list: [],
    zzad03: '',
  },

  onLoad(options) {
    this.getList();
  },
  getList() {
    zzadListApi(0, this.data.zzad03).then(res => {
      if (res) {
        console.log(res);
        if (res && res.length > 0) {
          for (let i = 0; i < res.length; i++) {
            const realPath = (res[i].zzad13 || '').replace(/\\/g, '/');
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
    this.setData({ zzad03: e.detail.value });
  },

  // 清空搜索
  clearSearch() {
    this.setData({
      zzad03: '',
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
    wx.navigateTo({ url: `/pages/train/detail?id=${id}` });
  },
  onShow() {},
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
});
