import {eventDetail, attachmentsOf, filethumb512path, filepath, img, imgLocal, bannerOf, renderDetail } from '../../../api/api';
const renderer = require('../../render/index');
import { fmtDateCHN } from '../../../utils/time_helper';
import rich from '../../../utils/rich';
const { baseURL } = require('../../../config/config');
var WxParse = require('../../wxParse/wxParse.js');

Page({
  data: {
    // 声明式渲染树；为空表示该内容没绑描述，走旧版式
    tree: null,
    tabIdx: 0,
    event: {},
    imageList: [],
    videoList: [],
    scrollViewTitle: ['详情介绍', '成绩查询', '往期精彩'],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    // 原 zzag08/09/10
    contentHtml: '',
    scoreQueryHtml: '',
    pastHighlightsHtml: '',
    startText: '',
    endText: '',
    statusText: '',
    statusClass: '',
    parsedTab: [false, false, false],
    parsingTab: [false, false, false],
  },

  onNav: renderer.pageEvents.onNav,
  onCall: renderer.pageEvents.onCall,
  onTab: renderer.pageEvents.onTab,

  onLoad(options) {
    const id = options.id || '';
    // 先试声明式渲染：内容绑定的描述有 ui 就用渲染树，否则走旧版式
    renderDetail('event', id)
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
    eventDetail(id)
      .then(res => {
        if (!res) return;
        const now = Date.now();
        // startAt / endAt 是 `YYYY-MM-DD`；结束日按当天 23:59:59 算
        const startTime = res.startAt ? new Date(res.startAt).getTime() : 0;
        const endDate = res.endAt ? new Date(res.endAt) : null;
        const endTime = endDate ? endDate.setHours(23, 59, 59, 999) : 0;

        let statusText = '待定';
        let statusClass = 'status-report';
        if (startTime) {
          if (now < startTime) {
            statusText = '未开始';
            statusClass = 'status-report';
          } else if (now <= endTime) {
            statusText = '进行中';
            statusClass = 'status-ing';
          } else {
            statusText = '已结束';
            statusClass = 'status-end';
          }
        }

        const contentHtml = rich.toHtml(res.content);
        const scoreQueryHtml = rich.toHtml(res.scoreQuery);
        const pastHighlightsHtml = rich.toHtml(res.pastHighlights);
        this.setData({
          event: res,
          contentHtml,
          scoreQueryHtml,
          pastHighlightsHtml,
          startText: res.startAt ? fmtDateCHN(res.startAt) : '',
          endText: res.endAt ? fmtDateCHN(res.endAt) : '',
          statusText,
          statusClass,
        });
        this.loadAttachments(res._articleId);
        setTimeout(() => this.getTabCardHeight(), 300);
        this.parseTabContent(0);
        setTimeout(() => this.parseTabContent(1), 800);
        setTimeout(() => this.parseTabContent(2), 1600);
      })
      .catch(err => console.error('赛事详情加载失败', err));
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
          imageList: bannerOf(this.data.event, list),
        });
      })
      .catch(err => console.error('附件加载失败', err));
  },

  parseTabContent(idx) {
    const { parsedTab, parsingTab, contentHtml, scoreQueryHtml, pastHighlightsHtml } = this.data;
    if (parsedTab[idx] || parsingTab[idx]) return;
    this.setData({ [`parsingTab.${idx}`]: true });

    let html = '';
    let key = '';
    if (idx === 0) {
      html = contentHtml;
      key = 'contentData';
    } else if (idx === 1) {
      html = scoreQueryHtml;
      key = 'scoreQueryData';
    } else if (idx === 2) {
      // 旧实现这里错写成 zzag09Data，导致「往期精彩」显示的是「成绩查询」的内容
      html = pastHighlightsHtml;
      key = 'pastHighlightsData';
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
    const ev = this.data.event || {};
    if (!ev.validCoord) {
      wx.showToast({ title: '暂无有效坐标', icon: 'none' });
      return;
    }
    wx.openLocation({
      latitude: ev.lat,
      longitude: ev.lng,
      scale: 18,
      name: ev.title || '',
      address: ev.address || '',
    });
  },

  contact() {
    const phone = (this.data.event && this.data.event.contact) || '';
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
