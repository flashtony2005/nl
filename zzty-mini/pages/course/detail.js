import { zzabApi, filethumbpath, getFileList } from '../../api/api';
Page({
  data: {
    specIdx: 0,
    tabIdx: 0,
    priceText: '',
    zzab: {},
    specList: [],
    zzahList: [],
    fileList: [],
  },

  onLoad(options) {
    let id = options.id || '';
    console.log('课程ID：', id);
    getFileList('zzab', id).then(res => {
      console.log(res);
    });
    zzabApi(id).then(res => {
      if (!res) return;
      if (res.zzab && res.zzab.zzab11) {
        const realPath = (res.zzab.zzab11 || '').replace(/\\/g, '/');
        res.zzab.coverImg = filethumbpath(realPath);
      }
      if (res.zzahMapList && res.zzahMapList.length > 0) {
        for (let i = 0; i < res.zzahMapList.length; i++) {
          const realPath = (res.zzahMapList[i].zzah11 || '').replace(/\\/g, '/');
          res.zzahMapList[i].coverImg = filethumbpath(realPath);
        }
      }
      const list = res.specList || [];
      this.setData({
        zzab: res.zzab || {},
        specList: list,
        zzahList: res.zzahMapList || [],
        priceText: list.length ? list[0].zzabSpec08 : '',
      });
    });
  },

  changeSpec(e) {
    let idx = Number(e.currentTarget.dataset.index);
    const list = this.data.specList || [];
    this.setData({
      specIdx: idx,
      priceText: list[idx]?.zzabSpec08 || '',
    });
  },

  changeTab(e) {
    let idx = Number(e.currentTarget.dataset.index);
    this.setData({ tabIdx: idx });
  },

  contact() {
    const phone = this.data.zzab?.zzab08 || '';
    if (phone) wx.makePhoneCall({ phoneNumber: phone });
  },

  buy() {
    wx.showToast({
      title: '已提交咨询',
      icon: 'none',
    });
  },
});
