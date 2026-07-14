import { zzacApi, filepath, filethumbpath, filethumb512path, getFileList } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
var WxParse = require('../../wxParse/wxParse.js');
Page({
  data: {
    tabIdx: 0, // 默认选中「收费标准」
    zzac: {},
    imageList: [],
    videoList: [],
    scrollViewTitle: ['行程安排', '亮点介绍', '安全保障'],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    zzac09Data: '',
    zzac10Data: '',
    zzac11Data: '',
  },

  onLoad(options) {
    const id = options.id;
    console.log('场地ID：', id);
    Promise.all([getFileList('zzacVideo', id), getFileList('zzacImage', id)]).then(([videoRes, imageRes]) => {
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
    zzacApi(id).then(res => {
      if (res && res.zzac) {
        const realPath = (res.zzac.zzac12 || '').replace(/\\/g, '/');
        // res.zzac.coverImg = filethumbpath(realPath);
        var md = new MarkdownIt();
        // 重写图片输出规则
        /* md.renderer.rules.image = function (tokens, idx) {
          const token = tokens[idx];
          const src = token.attrGet('src');
          const alt = token.content || '';
          return `<img src="${src}" alt="${alt}" style="max-width:100%;width:100%;height:auto;display:block;">`;
        }; */
        res.zzac.zzac09 = md.render(util.formatRichText(res.zzac.zzac09 || '')).replace(/\/api\/file\/download/g, baseURL + download);
        res.zzac.zzac10 = md.render(util.formatRichText(res.zzac.zzac10 || '')).replace(/\/api\/file\/download/g, baseURL + download);
        res.zzac.zzac11 = md.render(util.formatRichText(res.zzac.zzac11 || '')).replace(/\/api\/file\/download/g, baseURL + download);
        WxParse.wxParse('zzac09Data', 'html', res.zzac.zzac09.replace(/ /g, '&nbsp;').replace(/\n/g, '<br/>'), this, 5);
        WxParse.wxParse('zzac10Data', 'html', res.zzac.zzac10.replace(/ /g, '&nbsp;').replace(/\n/g, '<br/>'), this, 5);
        WxParse.wxParse('zzac11Data', 'html', res.zzac.zzac11.replace(/ /g, '&nbsp;').replace(/\n/g, '<br/>'), this, 5);
        /* const imgList = this.extractImgList(res.zzac.zzac09);
        const imgList2 = this.extractImgList(res.zzac.zzac10);
        const imgList3 = this.extractImgList(res.zzac.zzac11); */
        this.setData({
          zzac: res.zzac,
          /* imgList,
          imgList2,
          imgList3,
          zzac09Data: res.zzac && res.zzac.zzac09 ? res.zzac.zzac09 : {},
          zzac10Data: res.zzac && res.zzac.zzac10 ? res.zzac.zzac10 : {},
          zzac11Data: res.zzac && res.zzac.zzac11 ? res.zzac.zzac11 : {}, */
        });
        console.log(res.zzac);
        setTimeout(() => {
          this.getTabCardHeight();
        }, 300);
      }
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
  },

  // 导航
  goNav() {
    var that = this;
    const obj = util.bd09ToGCJ02(this.data.zzac.zzac05, this.data.zzac.zzac04);
    wx.openLocation({
      latitude: obj.lat, // 纬度
      longitude: obj.lng,
      scale: 18, // 地图缩放级别，范围5-18，默认为18
      name: that.data.zzac.zzac06, // 位置名
      address: that.data.zzac.zzac06, // 地址的详细说明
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
  // 联系我们
  contact() {
    console.log(this.data.zzac.zzac14);
    wx.makePhoneCall({
      phoneNumber: this.data.zzac.zzac14,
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
});
