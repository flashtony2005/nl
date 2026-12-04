import {studyDetail, attachmentsOf, filethumb512path, filepath, img, imgLocal, bannerOf, renderDetail } from '../../../api/api';
const renderer = require('../../render/index');
import rich from '../../../utils/rich';
const { baseURL } = require('../../../config/config');
var WxParse = require('../../wxParse/wxParse.js');

Page({
  data: {
    // 声明式渲染树；为空表示该内容没绑描述，走旧版式
    tree: null,
    tabIdx: 0,
    study: {},
    imageList: [],
    videoList: [],
    scrollViewTitle: ['行程安排', '亮点介绍', '安全保障'],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    // 原 zzac09/10/11
    itineraryHtml: '',
    highlightsHtml: '',
    safetyHtml: '',
  },

  onNav: renderer.pageEvents.onNav,
  onCall: renderer.pageEvents.onCall,
  onTab: renderer.pageEvents.onTab,

  onLoad(options) {
    const id = options.id || '';
    // 先试声明式渲染：内容绑定的描述有 ui 就用渲染树，否则走旧版式
    renderDetail('study', id)
      .then(payload => {
        const tree = payload && payload.meta && payload.meta.hasUi
          ? renderer.buildTree(payload)
          : null;
        if (tree) {
          this.setData({ tree });
          return true;
        }
        return false;
      })
      .catch(() => false)
      .then(done => { if (!done) this.loadLegacy(id); });
  },

  /** 旧版式：没有描述时走这里，行为与改造前一致 */
  loadLegacy(id) {
    studyDetail(id)
      .then(res => {
        if (!res) return;
        const itineraryHtml = rich.toHtml(res.itinerary);
        const highlightsHtml = rich.toHtml(res.highlights);
        const safetyHtml = rich.toHtml(res.safety);
        this.setData({ study: res, itineraryHtml, highlightsHtml, safetyHtml });
        WxParse.wxParse('itineraryData', 'html', itineraryHtml, this, 5);
        WxParse.wxParse('highlightsData', 'html', highlightsHtml, this, 5);
        WxParse.wxParse('safetyData', 'html', safetyHtml, this, 5);
        this.loadAttachments(res._articleId);
        setTimeout(() => this.getTabCardHeight(), 300);
      })
      .catch(err => console.error('研学详情加载失败', err));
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
          imageList: bannerOf(this.data.study, list),
        });
      })
      .catch(err => console.error('附件加载失败', err));
  },

  switchTab(e) {
    const idx = Number(e.currentTarget.dataset.index);
    this.setData({ tabIdx: idx });
  },

  goNav() {
    const s = this.data.study || {};
    if (!s.validCoord) {
      wx.showToast({ title: '暂无有效坐标', icon: 'none' });
      return;
    }
    wx.openLocation({
      latitude: s.lat,
      longitude: s.lng,
      scale: 18,
      name: s.title || '',
      address: s.address || '',
    });
  },

  contact() {
    const phone = (this.data.study && this.data.study.contact) || '';
    if (!phone) {
      wx.showToast({ title: '暂无联系电话', icon: 'none' });
      return;
    }
    wx.makePhoneCall({ phoneNumber: phone });
  },

  bookSite() {
    wx.showToast({ title: '预约提交成功', icon: 'success' });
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
