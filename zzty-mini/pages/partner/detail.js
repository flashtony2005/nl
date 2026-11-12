import { buddyDetail, attachmentsOf, filethumb512path, filepath } from '../../api/api';
import rich from '../../utils/rich';
const { baseURL } = require('../../config/config');
var WxParse = require('../../wxParse/wxParse.js');

Page({
  data: {
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    buddy: {},
    contentHtml: '',
    imageList: [],
    videoList: [],
  },

  onLoad(options) {
    const id = options.id;
    buddyDetail(id)
      .then(res => {
        if (!res) return;
        const contentHtml = rich.toHtml(res.content);
        this.setData({ buddy: res, contentHtml });
        WxParse.wxParse('contentData', 'html', contentHtml, this, 5);
        this.loadAttachments(res._articleId);
      })
      .catch(err => console.error('找搭子详情加载失败', err));
  },

  loadAttachments(ownerId) {
    if (!ownerId) return;
    attachmentsOf(ownerId)
      .then(rows => {
        const list = rows || [];
        this.setData({
          videoList: list.filter(x => x.kind === 'video').map(x => ({ ...x, url: filepath(x.url) })),
          imageList: list
            .filter(x => x.kind !== 'video')
            .map(x => ({ ...x, url: filethumb512path(x.url) })),
        });
      })
      .catch(err => console.error('附件加载失败', err));
  },

  /** 原 zzae14 跳转链接 → link；小程序短链直接 navigateToMiniProgram */
  goMiniProgram() {
    const link = (this.data.buddy && this.data.buddy.link) || '';
    if (!link) {
      wx.showToast({ title: '暂未配置跳转', icon: 'none' });
      return;
    }
    wx.navigateToMiniProgram({ shortLink: link, envVersion: 'release' });
  },

  contact() {
    const phone = (this.data.buddy && this.data.buddy.contact) || '';
    if (!phone) {
      wx.showToast({ title: '暂无联系电话', icon: 'none' });
      return;
    }
    wx.makePhoneCall({ phoneNumber: phone });
  },

  goNav() {
    const b = this.data.buddy || {};
    if (!b.validCoord) {
      wx.showToast({ title: '暂无有效坐标', icon: 'none' });
      return;
    }
    wx.openLocation({
      latitude: b.lat,
      longitude: b.lng,
      scale: 18,
      name: b.address || b.title || '',
      address: b.address || '',
    });
  },

  previewGoodsDetailPic(e) {
    const previewUrl = e.currentTarget.dataset.src;
    wx.previewImage({ urls: [previewUrl], current: previewUrl, showmenu: true });
  },

  onShareAppMessage() {},
});
