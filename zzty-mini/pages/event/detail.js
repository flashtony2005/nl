import { zzagApi, filethumbpath, getFileList } from '../../api/api';
import { fmtDateCHN } from '../../utils/time_helper';
import { bd09ToGCJ02 } from '../../utils/util';

Page({
  data: {
    tabIdx: 0, // 默认选中「收费标准」
    zzag: {},
    imageList: [],
    videoList: [],
  },

  onLoad(options) {
    const id = options.id;
    Promise.all([getFileList('zzagVideo', id), getFileList('zzagImage', id)]).then(([videoRes, imageRes]) => {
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
    zzagApi(id).then(res => {
      if (res) {
        const realPath = (res.zzag11 || '').replace(/\\/g, '/');
        res.coverImg = filethumbpath(realPath);
        res.zzag06 = fmtDateCHN(res.zzag06);
        res.zzag07 = fmtDateCHN(res.zzag07);
        this.setData({ zzag: res });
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
    const obj = bd09ToGCJ02(this.data.zzag.zzag04, this.data.zzag.zzag03);
    wx.openLocation({
      latitude: obj.lat, // 纬度
      longitude: obj.lng,
      scale: 18, // 地图缩放级别，范围5-18，默认为18
      name: that.data.zzag.zzag05, // 位置名
      address: that.data.zzag.zzag05, // 地址的详细说明
    });
  },

  // 联系我们
  contact() {
    wx.makePhoneCall({
      phoneNumber: this.data.zzag.zzag13,
    });
  },

  // 预约场地
  bookSite() {
    wx.showToast({ title: '预约提交成功', icon: 'success' });
  },
});
