import { zzabApi, filepath, filethumbpath, filethumb512path, getFileList } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
var WxParse = require('../../wxParse/wxParse.js');
Page({
  data: {
    specIdx: 0,
    tabIdx: 0,
    priceText: '',
    zzab: { zzab03: '' },
    specList: [],
    zzahList: [],
    imageList: [],
    videoList: [],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    scrollViewTitle: ['课程介绍', '上课地点', '注意事项'],
    zzab09Data: '',
    zzab10Data: '',
    parsedTab: [false, false, false],
    parsingTab: [false, false, false],
  },

  onLoad(options) {
    let that = this;
    let id = options.id || '';
    console.log('课程ID：', id);
    Promise.all([getFileList('zzabVideo', id), getFileList('zzabImage', id)]).then(([videoRes, imageRes]) => {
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
      that.setData({
        videoList: videoList,
        imageList: imageList,
      });
    });
    zzabApi(id).then(res => {
      if (!res) return;
      if (res.zzab && res.zzab.zzab11) {
        const realPath = (res.zzab.zzab11 || '').replace(/\\/g, '/');
        res.zzab.coverImg = filepath(realPath);
      }
      if (res.zzahMapList && res.zzahMapList.length > 0) {
        for (let i = 0; i < res.zzahMapList.length; i++) {
          const realPath = (res.zzahMapList[i].zzah11 || '').replace(/\\/g, '/');
          res.zzahMapList[i].coverImg = filethumbpath(realPath);
        }
      }
      const list = res.specList || [];
      var md = new MarkdownIt();
      // 重写图片输出规则
      /* md.renderer.rules.image = function (tokens, idx) {
        const token = tokens[idx];
        const src = token.attrGet('src');
        const alt = token.content || '';
        return `<img src="${src}" alt="${alt}" style="max-width:100%;width:100%;height:auto;display:block;">`;
      }; */
      res.zzab.zzab09 = md.render(util.formatRichText(res.zzab.zzab09 || '')).replace(/\/api\/file\/download\//g, baseURL + download);
      res.zzab.zzab10 = md.render(util.formatRichText(res.zzab.zzab10 || '')).replace(/\/api\/file\/download\//g, baseURL + download);
      // 分别提取两段的图片数组
      /* const img09List = that.extractImgList(res.zzab.zzab09);
      const img10List = that.extractImgList(res.zzab.zzab10);  */
      //WxParse.wxParse('zzab09Data', 'html', res.zzab.zzab09.replace(/\n/g, '<br/>'), that, 5);
      //WxParse.wxParse('zzab10Data', 'html', res.zzab.zzab10.replace(/\n/g, '<br/>'), that, 5);
      that.setData({
        zzab: res.zzab || {},
        /*  zzab09Data: res.zzab.zzab09,
        zzab10Data: res.zzab.zzab10,
        img09List: img09List, // 课程介绍图片数组
        img10List: img10List, // 注意事项图片数组 */
        specList: list,
        zzahList: res.zzahMapList || [],
        priceText: list.length ? list[0].zzabSpec08 : '',
      });
      setTimeout(() => {
        that.getTabCardHeight();
      }, 300);
      this.parseTabContent(0);
      setTimeout(() => {
        this.parseTabContent(1);
      }, 2000);
    });
  },
  parseTabContent(idx) {
    const { parsedTab, parsingTab, zzab } = this.data;
    // 已解析 / 正在解析，直接返回
    if (parsedTab[idx] || parsingTab[idx]) return;

    this.setData({
      [`parsingTab.${idx}`]: true,
    });

    let htmlStr = '';
    let dataKey = '';
    if (idx === 0) {
      htmlStr = zzab.zzab09;
      dataKey = 'zzab09Data';
    } else if (idx === 2) {
      htmlStr = zzab.zzab10;
      dataKey = 'zzab10Data';
    }

    WxParse.wxParse(dataKey, 'html', htmlStr, this, 5);

    this.setData({
      [`parsedTab.${idx}`]: true,
      [`parsingTab.${idx}`]: false,
    });
  },

  // 通用提取html内所有图片src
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
    const list = this.data.img09List;
    if (!list || list.length === 0) return;
    wx.previewImage({
      urls: list,
      current: list[0],
      showmenu: true,
    });
  },
  previewMdImage2() {
    const list = this.data.img10List;
    if (!list || list.length === 0) return;
    wx.previewImage({
      urls: list,
      current: list[0],
      showmenu: true,
    });
  },
  changeSpec(e) {
    let idx = Number(e.currentTarget.dataset.index);
    const list = this.data.specList || [];
    this.setData({
      specIdx: idx,
      priceText: list[idx]?.zzabSpec08 || '',
    });
  },

  changeTab(e) {
    let idx = Number(e.currentTarget.dataset.index);
    this.setData({ tabIdx: idx });
    this.parseTabContent(idx);
  },

  contact() {
    const phone = this.data.zzab?.zzab13 || '';
    if (phone) wx.makePhoneCall({ phoneNumber: phone });
  },
  goZzah(e) {
    let id = e.currentTarget.dataset.id;
    console.log('id:' + id);
    wx.navigateTo({
      url: '/pages/site/detail?id=' + id,
    });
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
