import { zzacApi, filethumbpath, getFileList } from '../../api/api';
import { bd09ToGCJ02 } from '../../utils/util';
Page({
  data: {
    tabIdx: 0, // 默认选中「收费标准」
    zzac: {},
    imageList: [],
    videoList: [],
  },

  onLoad(options) {
    const id = options.id;
    console.log('场地ID：', id);
    Promise.all([getFileList('zzacVideo', id), getFileList('zzacImage', id)]).then(([videoRes, imageRes]) => {
      let videoList = [];
      if (videoRes && videoRes.length) {
        videoList = videoRes.map(item => {
          return {
            ...item,
            url: filethumbpath(item.file),
          };
        });
      }
      let imageList = [];
      if (imageRes && imageRes.length) {
        imageList = imageRes.map(item => {
          return {
            ...item,
            url: filethumbpath(item.file),
          };
        });
      }
      this.setData({
        videoList: videoList,
        imageList: imageList,
      });
    });
    zzacApi(id).then(res => {
      if (res && res.zzac) {
        const realPath = (res.zzac.zzac12 || '').replace(/\\/g, '/');
        res.zzac.coverImg = filethumbpath(realPath);
        this.setData({ zzac: res.zzac });
        console.log(res.zzac);
      }
    });
  },

  // 切换标签
  switchTab(e) {
    const idx = Number(e.currentTarget.dataset.index);
    this.setData({ tabIdx: idx });
  },

  // 导航
  goNav() {
    var that = this;
    const obj = bd09ToGCJ02(this.data.zzac.zzac05, this.data.zzac.zzac04);
    wx.openLocation({
      latitude: obj.lat, // 纬度
      longitude: obj.lng,
      scale: 18, // 地图缩放级别，范围5-18，默认为18
      name: that.data.zzac.zzac06, // 位置名
      address: that.data.zzac.zzac06, // 地址的详细说明
    });
  },

  // 联系我们
  contact() {
    console.log(this.data.zzac.zzac14);
    wx.makePhoneCall({
      phoneNumber: this.data.zzac.zzac14,
    });
  },

  // 预约场地
  bookSite() {
    wx.showToast({ title: '预约提交成功', icon: 'success' });
  },
});
