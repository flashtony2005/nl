import { zzajApi, filepath, getFileList, filethumb512path } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
var WxParse = require('../../wxParse/wxParse.js');
Page({
  data: {
    tabIdx: 0, // 默认选中「收费标准」
    zzaj: {},
    imageList: [],
    videoList: [],
    scrollViewTitle: ['球场建设', '工程展示'],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    zzaj07Data: '',
    zzaj06Data: '',
    parsedTab: [false, false, false],
    parsingTab: [false, false, false],
  },

  onLoad(options) {
    const id = options.id;
    console.log('ID：', id);
    Promise.all([getFileList('zzajVideo', id), getFileList('zzajImage', id)]).then(([videoRes, imageRes]) => {
      let videoList = [];
      if (videoRes && videoRes.length) {
        videoList = videoRes.map(item => {
          return {
            ...item,
            url: filepath(item.file),
          };
        });
      }
      let imageList = [];
      if (imageRes && imageRes.length) {
        imageList = imageRes.map(item => {
          return {
            ...item,
            url: filethumb512path(item.file),
          };
        });
      }
      this.setData({
        videoList: videoList,
        imageList: imageList,
      });
    });
    zzajApi(id).then(res => {
      if (res) {
        var md = new MarkdownIt();
        // 重写图片输出规则
        /* md.renderer.rules.image = function (tokens, idx) {
          const token = tokens[idx];
          const src = token.attrGet('src');
          const alt = token.content || '';
          return `<img src="${src}" alt="${alt}" style="max-width:100%;width:100%;height:auto;display:block;">`;
        }; */
        const realPath = (res.zzaj09 || '').replace(/\\/g, '/');
        //res.coverImg = filethumbpath(realPath);
        res.zzaj07 = md.render(util.formatRichText(res.zzaj07 || '')).replace(/\/api\/file\/download\//g, baseURL + download);
        res.zzaj06 = md.render(util.formatRichText(res.zzaj06 || '')).replace(/\/api\/file\/download\//g, baseURL + download);
        // WxParse.wxParse('zzaj07Data', 'html', res.zzaj07.replace(/\n/g, '<br/>'), this, 5);
        //WxParse.wxParse('zzaj06Data', 'html', res.zzaj06.replace(/\n/g, '<br/>'), this, 5);
        /*  const imgList = this.extractImgList(res.zzaj06);
        const imgList2 = this.extractImgList(res.zzaj07); */
        this.setData({
          zzaj: res,
          /* imgList,
          imgList2,
          zzaj07Data: res && res.zzaj07 ? util.formatRichText(res.zzaj07) : {},
          zzaj06Data: res && res.zzaj06 ? util.formatRichText(res.zzaj06) : {}, */
        });
        console.log(res);
        setTimeout(() => {
          this.getTabCardHeight();
        }, 300);
        this.parseTabContent(0);
        setTimeout(() => {
          this.parseTabContent(1);
        }, 2000);
      }
    });
  },

  parseTabContent(idx) {
    const { parsedTab, parsingTab, zzaj } = this.data;
    // 已解析 / 正在解析，直接返回
    if (parsedTab[idx] || parsingTab[idx]) return;

    this.setData({
      [`parsingTab.${idx}`]: true,
    });

    let htmlStr = '';
    let dataKey = '';
    if (idx === 0) {
      htmlStr = zzaj.zzaj06;
      dataKey = 'zzaj06Data';
    } else if (idx === 1) {
      htmlStr = zzaj.zzaj07;
      dataKey = 'zzaj07Data';
    }

    WxParse.wxParse(dataKey, 'html', htmlStr, this, 5);

    this.setData({
      [`parsedTab.${idx}`]: true,
      [`parsingTab.${idx}`]: false,
    });
  },
  extractImgList(html) {
    if (!html) return [];
    const reg = /<img.*?src=["']([^"']+)["']/gi;
    const arr = [];
    let match;
    while ((match = reg.exec(html)) !== null) {
      arr.push(match[1]);
    }
    return arr;
  },
  previewMdImage() {
    const list = this.data.imgList;
    if (!list || list.length === 0) return;
    wx.previewImage({
      urls: list,
      current: list[0],
      showmenu: true,
    });
  },
  previewMdImage2() {
    const list = this.data.imgList2;
    if (!list || list.length === 0) return;
    wx.previewImage({
      urls: list,
      current: list[0],
      showmenu: true,
    });
  },
  // 切换标签
  switchTab(e) {
    const idx = Number(e.currentTarget.dataset.index);
    this.setData({ tabIdx: idx });
    this.parseTabContent(idx);
  },

  // 导航
  goNav() {
    var that = this;
    const obj = util.bd09ToGCJ02(this.data.zzaj.zzaj04, this.data.zzaj.zzaj03);
    wx.openLocation({
      latitude: obj.lat, // 纬度
      longitude: obj.lng,
      scale: 18, // 地图缩放级别，范围5-18，默认为18
      name: that.data.zzaj.zzaj05, // 位置名
      address: that.data.zzaj.zzaj05, // 地址的详细说明
    });
  },

  // 联系我们
  contact() {
    console.log(this.data.zzaj.zzaj08);
    wx.makePhoneCall({
      phoneNumber: this.data.zzaj.zzaj08,
    });
  },

  // 预约场地
  bookSite() {
    wx.showToast({ title: '预约提交成功', icon: 'success' });
  },
  //监听页面滚动
  onPageScroll: function (e) {
    const top = e.scrollTop;
    this.setData({
      scrollTop: top,
      // currentIndex:top>1250?'2':top>1050?'1':'0'
    });
  },
  onReady() {
    // 页面初次渲染完成获取高度
    this.getTabCardHeight();
  },

  // 获取tab-card高度方法
  getTabCardHeight() {
    const query = wx.createSelectorQuery();
    // 获取tab-card位置
    query.select('#tabCardWrap').boundingClientRect();
    // 获取当前页面滚动距离
    query.selectViewport().scrollOffset();
    query.exec(res => {
      const rect = res[0];
      const scrollInfo = res[1];
      if (!rect) return;
      // rect.top：当前tab-card距离可视窗口顶部
      // scrollInfo.scrollTop：页面已经向上滚动了多少
      // 相加 = 页面最顶部到tab-card顶部的固定总高度
      const totalTop = rect.top + scrollInfo.scrollTop;
      this.setData({
        tabCardHeight: totalTop,
      });
    });
  },
  // 点击回到顶部
  scrollToTop() {
    wx.pageScrollTo({
      scrollTop: 0,
      duration: 300,
    });
  },
  previewGoodsDetailPic(e) {
    console.log(e);
    const previewUrl = e.currentTarget.dataset.src;
    const idx = e.currentTarget.dataset.idx;
    wx.previewImage({
      urls: [previewUrl],
      current: previewUrl,
      showmenu: true,
    });
  },
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
});
