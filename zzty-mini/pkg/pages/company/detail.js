import { companyDetail, attachmentsOf, filethumb512path, filepath, img, imgLocal, bannerOf } from '../../../../api/api';
import rich from '../../../../utils/rich';
const { baseURL } = require('../../../../config/config');
var WxParse = require('../../wxParse/wxParse.js');

Page({
  data: {
    tabIdx: 0,
    company: {},
    imageList: [],
    videoList: [],
    scrollViewTitle: ['企业介绍', '师资力量', '荣誉资质'],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    // 原 zzai06/07/08/09
    sloganHtml: '',
    contentHtml: '',
    facultyHtml: '',
    honorsHtml: '',
    parsedTab: [false, false, false],
    parsingTab: [false, false, false],
  },

  onLoad(options) {
    const id = options.id;
    console.log('企业ID：', id);
    companyDetail(id)
      .then(res => {
        if (!res) return;
        const sloganHtml = rich.toHtml(res.slogan);
        this.setData({
          company: res,
          sloganHtml,
          contentHtml: rich.toHtml(res.content),
          facultyHtml: rich.toHtml(res.faculty),
          honorsHtml: rich.toHtml(res.honors),
        });
        // 顶部宣传语常驻，立刻解析
        WxParse.wxParse('sloganData', 'html', sloganHtml, this, 5);
        this.loadAttachments(res._articleId);
        setTimeout(() => this.getTabCardHeight(), 300);
        this.parseTabContent(0);
        setTimeout(() => this.parseTabContent(1), 800);
        setTimeout(() => this.parseTabContent(2), 1600);
      })
      .catch(err => console.error('企业详情加载失败', err));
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
          imageList: bannerOf(this.data.company, list),
        });
      })
      .catch(err => console.error('附件加载失败', err));
  },

  parseTabContent(idx) {
    const { parsedTab, parsingTab, contentHtml, facultyHtml, honorsHtml } = this.data;
    if (parsedTab[idx] || parsingTab[idx]) return;
    this.setData({ [`parsingTab.${idx}`]: true });

    let html = '';
    let key = '';
    if (idx === 0) {
      html = contentHtml;
      key = 'contentData';
    } else if (idx === 1) {
      html = facultyHtml;
      key = 'facultyData';
    } else if (idx === 2) {
      html = honorsHtml;
      key = 'honorsData';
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
    const c = this.data.company || {};
    if (!c.validCoord) {
      wx.showToast({ title: '暂无有效坐标', icon: 'none' });
      return;
    }
    wx.openLocation({
      latitude: c.lat,
      longitude: c.lng,
      scale: 18,
      name: c.title || '',
      address: c.address || '',
    });
  },

  contact() {
    const phone = (this.data.company && this.data.company.contact) || '';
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

  onShareAppMessage() {},
});
