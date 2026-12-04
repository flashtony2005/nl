import {venueDetail, attachmentsOf, filethumb512path, filepath, img, imgLocal, bannerOf, renderDetail } from '../../../api/api';
const renderer = require('../../render/index');
import rich from '../../../utils/rich';
const { baseURL } = require('../../../config/config');
var WxParse = require('../../wxParse/wxParse.js');

Page({
  data: {
    // 声明式渲染树；为空表示该内容没绑描述，走旧版式
    tree: null,
    tabIdx: 0,
    venue: {},
    imageList: [],
    videoList: [],
    scrollViewTitle: ['场地介绍', '收费标准', '注意事项'],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    detail_centre_2: baseURL + 'content/images/detail_centre_2.png',
    // 四段富文本统一在加载时准备好，切 tab 时只做 wxParse
    contentHtml: '', // 原 zzah06 → 顶部简介
    openTimeHtml: '', // 原 zzah07 → 开放时段
    introHtml: '', // 原 zzah08 → tab0 场地介绍
    chargesHtml: '', // 原 zzah09 → tab1 收费标准
    noticeHtml: '', // 原 zzah10 → tab2 注意事项
    isFold: true,
    needToggle: false,
    parsedTab: [false, false, false],
    parsingTab: [false, false, false],
  },

  onNav: renderer.pageEvents.onNav,
  onCall: renderer.pageEvents.onCall,
  onTab: renderer.pageEvents.onTab,

  onLoad(options) {
    const id = options.id || '';
    // 先试声明式渲染：内容绑定的描述有 ui 就用渲染树，否则走旧版式
    renderDetail('venue', id)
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
    venueDetail(id)
      .then(res => {
        if (!res) return;
        const contentHtml = rich.toHtml(res.content);
        const openTimeHtml = rich.toHtml(res.openTime);
        this.setData({
          venue: res,
          contentHtml,
          openTimeHtml,
          introHtml: rich.toHtml(res.intro),
          chargesHtml: rich.toHtml(res.charges),
          noticeHtml: rich.toHtml(res.notice),
        });
        // 简介与开放时段是常驻内容，立刻解析；三个 tab 延后按需解析
        WxParse.wxParse('openTimeData', 'html', openTimeHtml, this, 5);
        this.loadAttachments(res._articleId);
        setTimeout(() => this.getTabCardHeight(), 300);
        this.parseTabContent(0);
        setTimeout(() => this.parseTabContent(1), 800);
        setTimeout(() => this.parseTabContent(2), 1600);
      })
      .catch(err => console.error('场地详情加载失败', err));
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
          imageList: bannerOf(this.data.venue, list),
        });
      })
      .catch(err => console.error('附件加载失败', err));
  },

  parseTabContent(idx) {
    const { parsedTab, parsingTab, introHtml, chargesHtml, noticeHtml, contentHtml } = this.data;
    if (parsedTab[idx] || parsingTab[idx]) return;
    this.setData({ [`parsingTab.${idx}`]: true });

    let html = '';
    let key = '';
    if (idx === 0) {
      html = introHtml || contentHtml;
      key = 'introData';
    } else if (idx === 1) {
      html = chargesHtml;
      key = 'chargesData';
    } else if (idx === 2) {
      html = noticeHtml;
      key = 'noticeData';
    }

    if (key) WxParse.wxParse(key, 'html', html, this, 5);
    this.setData({ [`parsedTab.${idx}`]: true, [`parsingTab.${idx}`]: false });
  },

  switchTab(e) {
    const idx = Number(e.currentTarget.dataset.index);
    this.setData({ tabIdx: idx });
    this.parseTabContent(idx);
  },

  goNav() {
    const v = this.data.venue || {};
    // v2 直接给数值坐标，不再需要 parseFloat；validCoord=false 说明坐标是脏数据
    if (!v.validCoord) {
      wx.showToast({ title: '暂无有效坐标', icon: 'none' });
      return;
    }
    wx.openLocation({
      latitude: v.lat,
      longitude: v.lng,
      scale: 18,
      name: v.title || '',
      address: v.address || '',
    });
  },

  contact() {
    const phone = (this.data.venue && this.data.venue.contact) || '';
    if (!phone) {
      wx.showToast({ title: '暂无联系电话', icon: 'none' });
      return;
    }
    wx.makePhoneCall({ phoneNumber: phone });
  },

  onPageScroll(e) {
    this.setData({ scrollTop: e.scrollTop });
  },

  onReady() {
    this.getTabCardHeight();
    this.checkTextOver();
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

  checkTextOver() {
    setTimeout(() => {
      const query = wx.createSelectorQuery().in(this);
      query.select('#wrap').boundingClientRect();
      query.select('#txt').boundingClientRect();
      query.exec(res => {
        if (!res[0] || !res[1]) return;
        this.setData({ needToggle: res[1].height > res[0].height });
      });
    }, 300);
  },

  toggleText() {
    this.setData({ isFold: !this.data.isFold });
    setTimeout(() => this.getTabCardHeight(), 300);
  },

  previewGoodsDetailPic(e) {
    const previewUrl = e.currentTarget.dataset.src;
    wx.previewImage({ urls: [previewUrl], current: previewUrl, showmenu: true });
  },

  onShareAppMessage() {},
});
