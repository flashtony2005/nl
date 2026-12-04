import { courseDetail, attachmentsOf, filepath, img, bannerOf, renderDetail } from '../../../api/api';
const renderer = require('../../render/index');
import rich from '../../../utils/rich';
const { baseURL } = require('../../../config/config');
var WxParse = require('../../wxParse/wxParse.js');

Page({
  data: {
    specIdx: 0,
    tabIdx: 0,
    priceText: '',
    course: {},
    specList: [],
    venueList: [],
    imageList: [],
    videoList: [],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    scrollViewTitle: ['课程介绍', '上课地点', '注意事项'],
    introHtml: '',
    noticeHtml: '',
    parsedTab: [false, false, false],
    parsingTab: [false, false, false],
    // 声明式渲染树；为空表示该内容没有绑描述，走旧版式
    tree: null,
  },

  // 声明式渲染的三个事件（模板里的 bindtap 指向它们）
  onNav: renderer.pageEvents.onNav,
  onCall: renderer.pageEvents.onCall,
  onTab: renderer.pageEvents.onTab,

  onLoad(options) {
    const id = options.id || '';
    console.log('课程ID：', id);
    // 先试声明式渲染：内容绑定的描述有 ui 就用渲染树，否则走旧版式。
    // 灰度期靠这个分支兜底 —— 没配描述的课程，行为与改造前完全一致。
    renderDetail('course', id)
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

  /** 旧版式：字段与顺序写死在这里，作为「没有描述」时的兜底路径。 */
  loadLegacy(id) {
    courseDetail(id)
      .then(res => {
        if (!res) return;
        // v2 详情直接返回实体，不再包一层 {zzab: {...}}
        this.setData({
          course: res,
          specList: (res.relations && res.relations.specs) || [],
          venueList: ((res.relations && res.relations.venues) || []).map(v => ({
            ...v,
            coverImg: img(v.cover),
          })),
          // 有规格就用规格价，没有就退回课程本身的起价，避免「价格」行空着
          priceText: ((res.relations && res.relations.specs) || [])[0]
            ? res.relations.specs[0].priceText
            : (Number(res.price) > 0 ? `¥${res.price}起` : ''),
          introHtml: rich.toHtml(res.content),
          noticeHtml: rich.toHtml(res.notice),
        });
        this.loadAttachments(res._articleId);
        setTimeout(() => this.getTabCardHeight(), 300);
        this.parseTabContent(0);
        setTimeout(() => this.parseTabContent(1), 800);
      })
      .catch(err => console.error('课程详情加载失败', err));
  },

  /**
   * 附件：一次取回全部，按 kind（image / video）分组。
   * 旧接口要分别请求 zzabImage / zzabVideo 两张表名，现在一个请求就够。
   */
  loadAttachments(ownerId) {
    if (!ownerId) return;
    attachmentsOf(ownerId)
      .then(rows => {
        const list = rows || [];
        this.setData({
          videoList: list.filter(x => x.kind === 'video').map(x => ({ ...x, url: imgLocal(x.url) })).filter(x => x.url),
          imageList: bannerOf(this.data.course, list),
        });
      })
      .catch(err => console.error('附件加载失败', err));
  },

  parseTabContent(idx) {
    const { parsedTab, parsingTab, introHtml, noticeHtml } = this.data;
    if (parsedTab[idx] || parsingTab[idx]) return;
    this.setData({ [`parsingTab.${idx}`]: true });

    let html = '';
    let key = '';
    if (idx === 0) {
      html = introHtml;
      key = 'introData';
    } else if (idx === 2) {
      html = noticeHtml;
      key = 'noticeData';
    }

    if (key) WxParse.wxParse(key, 'html', html, this, 5);
    this.setData({ [`parsedTab.${idx}`]: true, [`parsingTab.${idx}`]: false });
  },

  changeSpec(e) {
    const idx = Number(e.currentTarget.dataset.index);
    const list = this.data.specList || [];
    this.setData({
      specIdx: idx,
      priceText: list[idx] ? list[idx].priceText : '',
    });
  },

  changeTab(e) {
    const idx = Number(e.currentTarget.dataset.index);
    this.setData({ tabIdx: idx });
    this.parseTabContent(idx);
  },

  contact() {
    const phone = (this.data.course && this.data.course.contact) || '';
    if (phone) wx.makePhoneCall({ phoneNumber: phone });
  },

  goVenue(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pkg/pages/site/detail?id=' + id });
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
