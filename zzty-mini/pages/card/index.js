import { homeSlotsByType, filethumbpath } from '../../api/api';

Page({
  data: {
    coverImg: '',
    url: '',
  },

  previewImg() {
    if (!this.data.coverImg) return;
    wx.previewImage({ current: this.data.coverImg, urls: [this.data.coverImg] });
  },

  /** 领取停车券：展示位 slotType=09 的跳转链接指向目标小程序 */
  lqtcq() {
    if (!this.data.url) {
      wx.showToast({ title: '暂未配置领取入口', icon: 'none' });
      return;
    }
    wx.navigateToMiniProgram({ shortLink: this.data.url, envVersion: 'release' });
  },

  onLoad() {
    // 原 zzaaList(1,'09')：取停车券展示位的第一条
    homeSlotsByType('09')
      .then(rows => {
        const first = (rows || [])[0];
        if (!first) return;
        this.setData({
          coverImg: filethumbpath(first.cover),
          url: first.link || '',
        });
      })
      .catch(err => console.error('停车券加载失败', err));
  },

  onShareAppMessage() {},
});
