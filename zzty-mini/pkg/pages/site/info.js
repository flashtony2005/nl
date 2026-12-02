import { constructionDetail, attachmentsOf, filethumb512path, filepath } from '../../../../api/api';
import rich from '../../../../utils/rich';
const { baseURL } = require('../../../../config/config');
var WxParse = require('../../wxParse/wxParse.js');

Page({
  data: {
    tabIdx: 0,
    construction: {},
    imageList: [],
    videoList: [],
    scrollViewTitle: ['球场建设', '工程展示'],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    contentHtml: '', // 原 zzaj06 → content
    showcaseHtml: '', // 原 zzaj07 → showcase
    parsedTab: [false, false],
    parsingTab: [false, false],
  },

  onLoad(options) {
    const id = options.id;
    constructionDetail(id)
      .then(res => {
        if (!res) return;
        this.setData({
          construction: res,
          contentHtml: rich.toHtml(res.content),
          showcaseHtml: rich.toHtml(res.showcase),
        });
        this.loadAttachments(res._articleId);
        setTimeout(() => this.getTabCardHeight(), 300);
        this.parseTabContent(0);
        setTimeout(() => this.parseTabContent(1), 600);
      })
      .catch(err => console.error('场地建设加载失败', err));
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

  parseTabContent(idx) {
    const { parsedTab, parsingTab, contentHtml, showcaseHtml } = this.data;
    if (parsedTab[idx] || parsingTab[idx]) return;
    this.setData({ [`parsingTab.${idx}`]: true });

    let html = '';
    let key = '';
    if (idx === 0) {
      html = contentHtml;
      key = 'contentData';
    } else if (idx === 1) {
      html = showcaseHtml;
      key = 'showcaseData';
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
    const c = this.data.construction || {};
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
    const phone = (this.data.construction && this.data.construction.contact) || '';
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
