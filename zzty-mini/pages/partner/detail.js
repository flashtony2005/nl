import { zzaeApi, filethumbpath } from '../../api/api';
import { dateStrFormat, bd09ToGCJ02 } from '../../utils/util';
Page({
  data: {
    detail: {
      title: '标题标题',
      desc: '发起人填写的简短介绍（三行左右）发起人填写的简短介绍（三行左右）发起人填写的简短介绍（三行左右）',
      place: '场地名称场地名称',
      time: '2026.10.11 10:00-12:00',
      person: '3~4人',
      type: '网球',
      level: '1',
      notice: '内容：文字介绍或贴图',
    },
    zzae: {},
  },

  onLoad(options) {
    const id = options.id;
    zzaeApi(id).then(res => {
      if (res) {
        const realPath = (res.zzad12 || '').replace(/\\/g, '/');
        res.coverImg = filethumbpath(realPath);
        if (res.zzae08) res.zzae08 = dateStrFormat(res.zzae08, 'YYYY-MM-DD');
        this.setData({ zzae: res });
      }
    });
  },

  contact() {
    wx.makePhoneCall({
      phoneNumber: '13800138000',
    });
  },
  // 导航
  goNav() {
    var that = this;
    const obj = bd09ToGCJ02(this.data.zzae.zzae06, this.data.zzae.zzae05);
    wx.openLocation({
      latitude: obj.lat, // 纬度
      longitude: obj.lng,
      scale: 18, // 地图缩放级别，范围5-18，默认为18
      name: that.data.zzae.zzae07, // 位置名
      address: that.data.zzae.zzae07, // 地址的详细说明
    });
  },
});
