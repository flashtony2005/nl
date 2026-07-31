import { zzaiApi, filepath, filethumb512path, getFileList } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
var WxParse = require('../../wxParse/wxParse.js');
Page({
  data: {
    tabIdx: 0, // 默认选中「收费标准」
    zzai: {},
    imageList: [],
    videoList: [],
    scrollViewTitle: ['企业介绍', '师资力量', '荣誉资质'],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    zzai07Data: {},
    zzai08Data: {},
    zzai09Data: {},
    parsedTab: [false, false, false],
    parsingTab: [false, false, false],
  },

  onLoad(options) {
    const id = options.id;
    console.log('ID：', id);
    Promise.all([getFileList('zzaiVideo', id), getFileList('zzaiImage', id)]).then(([videoRes, imageRes]) => {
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
    zzaiApi(id).then(res => {
      if (res) {
        var md = new MarkdownIt();
        // 重写图片输出规则
        /*  md.renderer.rules.image = function (tokens, idx) {
          const token = tokens[idx];
          const src = token.attrGet('src');
          const alt = token.content || '';
          return `<img src="${src}" alt="${alt}" style="max-width:100%;width:100%;height:auto;display:block;">`;
        }; */
        const realPath = (res.zzai11 || '').replace(/\\/g, '/');
        res.coverImg = filepath(realPath);
        res.zzai07 = md.render(util.formatRichText(res.zzai07 || '')).replace(/\/api\/file\/download\//g, baseURL + download);
        res.zzai08 = md.render(util.formatRichText(res.zzai08 || '')).replace(/\/api\/file\/download\//g, baseURL + download);
        res.zzai09 = md.render(util.formatRichText(res.zzai09 || '')).replace(/\/api\/file\/download\//g, baseURL + download);
        /* const imgList = this.extractImgList(res.zzai07);
        const imgList2 = this.extractImgList(res.zzai08);
        const imgList3 = this.extractImgList(res.zzai09); */
        WxParse.wxParse('zzai06Data', 'html', res.zzai06.replace(/\n/g, '<br/>'), this, 5);
        this.setData({
          zzai: res,
          /* imgList,
          imgList2,
          imgList3,
          zzai07Data: res && res.zzai07 ? res.zzai07 : {},
          zzai08Data: res && res.zzai08 ? res.zzai08 : {},
          zzai09Data: res && res.zzai09 ? res.zzai09 : {}, */
        });
        console.log(res);
        setTimeout(() => {
          this.getTabCardHeight();
        }, 300);
        this.parseTabContent(0);
        setTimeout(() => {
          this.parseTabContent(1);
        }, 2000);
        setTimeout(() => {
          this.parseTabContent(2);
        }, 4000);
      }
    });
  },

  /**
   * 按需解析tab富文本
   * idx 0企业介绍 1师资力量 2荣誉资质
   */
  parseTabContent(idx) {
    const { parsedTab, parsingTab, zzai } = this.data;
    // 已解析 / 正在解析，直接返回
    if (parsedTab[idx] || parsingTab[idx]) return;

    this.setData({
      [`parsingTab.${idx}`]: true,
    });

    let htmlStr = '';
    let dataKey = '';
    if (idx === 0) {
      htmlStr = zzai.zzai07;
      dataKey = 'zzai07Data';
    } else if (idx === 1) {
      htmlStr = zzai.zzai08;
      dataKey = 'zzai08Data';
    } else if (idx === 2) {
      htmlStr = zzai.zzai09;
      dataKey = 'zzai09Data';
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
  previewMdImage3() {
    const list = this.data.imgList3;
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
    // 未解析则触发解析
    this.parseTabContent(idx);
  },

  // 导航
  goNav() {
    var that = this;
    const obj = util.bd09ToGCJ02(this.data.zzai.zzai04, this.data.zzai.zzai03);
    wx.openLocation({
      latitude: obj.lat, // 纬度
      longitude: obj.lng,
      scale: 18, // 地图缩放级别，范围5-18，默认为18
      name: that.data.zzai.zzai05, // 位置名
      address: that.data.zzai.zzai05, // 地址的详细说明
    });
  },

  // 联系我们
  contact() {
    console.log(this.data.zzai.zzai10);
    wx.makePhoneCall({
      phoneNumber: this.data.zzai.zzai10,
    });
  },

  // 预约场地
  bookSite() {
    wx.showToast({ title: '预约提交成功', icon: 'success' });
  },
  //监听页面滚动
  onPageScroll: function (e) {
    //console.log(e.scrollTop+","+this.data.tabCardHeight);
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
