import { teambuildingDetail, attachmentsOf, filethumb512path, filepath } from '../../../../api/api';
import rich from '../../../../utils/rich';
const { baseURL } = require('../../../../config/config');
var WxParse = require('../../wxParse/wxParse.js');

Page({
  data: {
    tabIdx: 0,
    teambuilding: {},
    imageList: [],
    videoList: [],
    scrollViewTitle: ['流程安排', '服务说明', '注意事项'],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    // 原 zzad10/11/12
    flowHtml: '',
    serviceHtml: '',
    noticeHtml: '',
    parsedTab: [false, false, false],
    parsingTab: [false, false, false],
  },

  onLoad(options) {
    const id = options.id;
    console.log('团建ID：', id);
    teambuildingDetail(id)
      .then(res => {
        if (!res) return;
        const flowHtml = rich.toHtml(res.flow);
        const serviceHtml = rich.toHtml(res.service);
        const noticeHtml = rich.toHtml(res.notice);
        this.setData({
          teambuilding: res,
          flowHtml,
          serviceHtml,
          noticeHtml,
        });
        this.loadAttachments(res._articleId);
        setTimeout(() => this.getTabCardHeight(), 300);
        this.parseTabContent(0);
        setTimeout(() => this.parseTabContent(1), 600);
        setTimeout(() => this.parseTabContent(2), 1200);
      })
      .catch(err => console.error('团建详情加载失败', err));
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

  parseTabContent(idx) {
    const { parsedTab, parsingTab, flowHtml, serviceHtml, noticeHtml } = this.data;
    if (parsedTab[idx] || parsingTab[idx]) return;
    this.setData({ [`parsingTab.${idx}`]: true });

    let html = '';
    let key = '';
    if (idx === 0) {
      html = flowHtml;
      key = 'flowData';
    } else if (idx === 1) {
      html = serviceHtml;
      key = 'serviceData';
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
    const t = this.data.teambuilding || {};
    if (!t.validCoord) {
      wx.showToast({ title: '暂无有效坐标', icon: 'none' });
      return;
    }
    wx.openLocation({
      latitude: t.lat,
      longitude: t.lng,
      scale: 18,
      name: t.title || '',
      address: t.address || '',
    });
  },

  contact() {
    const phone = (this.data.teambuilding && this.data.teambuilding.contact) || '';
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

  previewGoodsDetailPic(e) {
    const previewUrl = e.currentTarget.dataset.src;
    wx.previewImage({ urls: [previewUrl], current: previewUrl, showmenu: true });
  },

  onShareAppMessage() {},
});
