import { tutorialDetail, attachmentsOf, filethumb512path, filepath } from '../../../../api/api';
import rich from '../../../../utils/rich';
const { baseURL } = require('../../../../config/config');
var WxParse = require('../../wxParse/wxParse.js');

Page({
  data: {
    tutorial: {},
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
    tutorialDetail(id)
      .then(res => {
        if (!res) return;
        const contentHtml = rich.toHtml(res.content);
        this.setData({ tutorial: res, contentHtml });
        WxParse.wxParse('contentData', 'html', contentHtml, this, 5);
        this.loadAttachments(res._articleId);
        setTimeout(() => this.getTabCardHeight(), 300);
      })
      .catch(err => console.error('视频号详情加载失败', err));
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
          imageList: list
            .filter(x => x.kind !== 'video')
            .map(x => ({ ...x, url: filethumb512path(x.url) })),
        });
      })
      .catch(err => console.error('附件加载失败', err));
  },

  /**
   * 联系方式：原 zzak02 实际是教学类型码，不是电话，这里不再拿它拨号。
   * 需要电话时用 common 的 contact 字段（本域目前为空）。
   */
  contact() {
    const phone = (this.data.tutorial && this.data.tutorial.contact) || '';
    if (!phone) {
      wx.showToast({ title: '暂无联系电话', icon: 'none' });
      return;
    }
    wx.makePhoneCall({ phoneNumber: phone });
  },

  /** 复制视频号 feed token，方便运营在别处复用 */
  toBuy() {
    const token = (this.data.tutorial && this.data.tutorial.feedToken) || '';
    if (!token) {
      wx.showToast({ title: '暂无 feed token', icon: 'none' });
      return;
    }
    wx.setClipboardData({
      data: token,
      success: () => wx.showToast({ title: '已复制 feed token', icon: 'none', duration: 2000 }),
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
