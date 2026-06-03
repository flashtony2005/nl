import { zzagApi, filethumbpath } from '../../api/api';
import { fmtDateCHN } from '../../utils/time_helper';

Page({
  data: {
    tabIdx: 0, // 默认选中「收费标准」
    zzag: {},
  },

  onLoad(options) {
    const id = options.id;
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
    wx.openLocation({
      latitude: parseFloat(that.data.zzag.zzag03), // 纬度
      longitude: parseFloat(that.data.zzag.zzag04),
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
