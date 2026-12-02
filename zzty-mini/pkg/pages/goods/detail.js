import { gearDetail, attachmentsOf, filethumb512path, filepath, img, imgLocal, bannerOf } from '../../../../api/api';
import rich from '../../../../utils/rich';
const { baseURL } = require('../../../../config/config');
var WxParse = require('../../wxParse/wxParse.js');

Page({
  data: {
    gear: {},
    imageList: [],
    videoList: [],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    contentHtml: '',
    tabIdx: 0,
    scrollViewTitle: ['详情介绍'],
  },

  onLoad(options) {
    const id = options.id;
    gearDetail(id)
      .then(res => {
        if (!res) return;
        const contentHtml = rich.toHtml(res.content);
        this.setData({ gear: res, contentHtml });
        WxParse.wxParse('contentData', 'html', contentHtml, this, 5);
        this.loadAttachments(res._articleId);
        setTimeout(() => this.getTabCardHeight(), 300);
      })
      .catch(err => console.error('用品详情加载失败', err));
  },

  loadAttachments(ownerId) {
    if (!ownerId) return;
    attachmentsOf(ownerId)
      .then(rows => {
        const list = rows || [];
        this.setData({
          // 视频同样只保留包内确实有文件的（旧 store 的 mp4 本地不存在，
          // 直接当远端地址喂给 video 组件会黑屏 00:00）
          videoList: list.filter(x => x.kind === 'video').map(x => ({ ...x, url: imgLocal(x.url) })).filter(x => x.url),
          imageList: bannerOf(this.data.gear, list),
        });
      })
      .catch(err => console.error('附件加载失败', err));
  },

  contact() {
    const phone = (this.data.gear && this.data.gear.contact) || '';
    if (!phone) {
      wx.showToast({ title: '暂无联系方式', icon: 'none' });
      return;
    }
    wx.makePhoneCall({ phoneNumber: phone });
  },

  /** 原 zzaf07 购买链接 → buyUrl，复制到剪贴板后去淘宝打开 */
  toBuy() {
    const url = (this.data.gear && this.data.gear.buyUrl) || '';
    if (!url) {
      wx.showToast({ title: '暂无购买链接', icon: 'none' });
      return;
    }
    wx.setClipboardData({
      data: url,
      success: () => wx.showToast({ title: '复制成功，打开淘宝即可进入店铺', icon: 'none', duration: 2500 }),
      fail: () => wx.showToast({ title: '复制失败，请重试', icon: 'none' }),
    });
  },

  /** 只有一个 tab（详情介绍），这里保留方法是为了模板绑定不报错 */
  switchTab(e) {
    this.setData({ tabIdx: Number(e.currentTarget.dataset.index) || 0 });
  },

  onPageScroll(e) {
    this.setData({ scrollTop: e.scrollTop });
  },

  onReady() {
    this.getTabCardHeight();
  },

  getTabCardHeight() {
    const query = wx.createSelectorQuery();
    query.select('#tabCardWrap').boundingClientRect();
    query.selectViewport().scrollOffset();
    query.exec(res => {
      const rect = res[0];
      const scrollInfo = res[1];
      if (!rect || !scrollInfo) return;
      this.setData({ tabCardHeight: rect.top + scrollInfo.scrollTop });
    });
  },

  scrollToTop() {
    wx.pageScrollTo({ scrollTop: 0, duration: 300 });
  },

  previewGoodsDetailPic(e) {
    const previewUrl = e.currentTarget.dataset.src;
    wx.previewImage({ urls: [previewUrl], current: previewUrl, showmenu: true });
  },

  onShareAppMessage() {},
});
