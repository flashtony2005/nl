import { zzahApi, filepath, filethumbpath, filethumb512path, getFileList } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
var WxParse = require('../../wxParse/wxParse.js');

Page({
  data: {
    tabIdx: 0, // 默认选中「收费标准」
    zzah: {},
    imageList: [],
    videoList: [],
    scrollViewTitle: ['场地介绍', '收费标准', '注意事项'],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    detail_centre_2: baseURL + 'content/images/detail_centre_2.png',
    zzah08Data: '',
    zzah09Data: '',
    zzah10Data: '',
    isFold: true, // 是否折叠
    needToggle: false, // 是否需要显示展开按钮
    parsedTab: [false, false, false],
    parsingTab: [false, false, false],
  },

  onLoad(options) {
    const id = options.id;
    console.log('场地ID：', id);
    Promise.all([getFileList('zzahVideo', id), getFileList('zzahImage', id)]).then(([videoRes, imageRes]) => {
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
    zzahApi(id).then(res => {
      if (res) {
        const realPath = (res.zzah11 || '').replace(/\\/g, '/');
        res.coverImg = filethumbpath(realPath);
        let text = res.zzah09;
        var md = new MarkdownIt();
        // 重写图片输出规则
        /*  md.renderer.rules.image = function (tokens, idx) {
          const token = tokens[idx];
          const src = token.attrGet('src');
          const alt = token.content || '';
          return `<img src="${src}" alt="${alt}" style="max-width:100%;width:100%;height:auto;display:block;">`;
        }; */
        res.zzah08 = md.render(util.formatRichText(res.zzah08 || '')).replace(/\/api\/file\/download\//g, baseURL + download);
        res.zzah09 = md.render(util.formatRichText(res.zzah09 || '')).replace(/\/api\/file\/download\//g, baseURL + download);
        res.zzah10 = md.render(util.formatRichText(res.zzah10 || '')).replace(/\/api\/file\/download\//g, baseURL + download);
        /* const imgList = this.extractImgList(res.zzah08);
        const imgList2 = this.extractImgList(res.zzah09);
        const imgList3 = this.extractImgList(res.zzah10); */
        WxParse.wxParse('zzah06Data', 'html', (res.zzah06 || '').replace(/\n/g, '<br/>'), this, 5);
        WxParse.wxParse('zzah07Data', 'html', (res.zzah07 || '').replace(/\n/g, '<br/>'), this, 5);
        //WxParse.wxParse('zzah08Data', 'html', res.zzah08.replace(/\n/g, '<br/>'), this, 5);
        //WxParse.wxParse('zzah09Data', 'html', res.zzah09.replace(/\n/g, '<br/>'), this, 5);
        //WxParse.wxParse('zzah10Data', 'html', res.zzah10.replace(/\n/g, '<br/>'), this, 5);
        this.setData({
          zzah: res,
          /* imgList,
          imgList2,
          imgList3, */
          //zzah08Data: res && res.zzah08 ? res.zzah08 : '',
          //zzah09Data: res && res.zzah09 ? res.zzah09 : '',
          //zzah10Data: res && res.zzah10 ? res.zzah10 : ',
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

  parseTabContent(idx) {
    const { parsedTab, parsingTab, zzah } = this.data;
    // 已解析 / 正在解析，直接返回
    if (parsedTab[idx] || parsingTab[idx]) return;

    this.setData({
      [`parsingTab.${idx}`]: true,
    });

    let htmlStr = '';
    let dataKey = '';
    if (idx === 0) {
      htmlStr = zzah.zzah08;
      dataKey = 'zzah08Data';
    } else if (idx === 1) {
      htmlStr = zzah.zzah09;
      dataKey = 'zzah09Data';
    } else if (idx === 2) {
      htmlStr = zzah.zzah10;
      dataKey = 'zzah10Data';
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
    this.parseTabContent(idx);
  },

  // 导航
  goNav() {
    var that = this;
    const obj = util.bd09ToGCJ02(this.data.zzah.zzah04, this.data.zzah.zzah03);
    wx.openLocation({
      latitude: obj.lat, // 纬度
      longitude: obj.lng,
      scale: 18, // 地图缩放级别，范围5-18，默认为18
      name: that.data.zzah.zzah05, // 位置名
      address: that.data.zzah.zzah05, // 地址的详细说明
    });
  },

  // 联系我们
  contact() {
    wx.makePhoneCall({
      phoneNumber: this.data.zzah.zzah13,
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
    this.checkTextOver();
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

  // 判断文字是否超出限制行数
  checkTextOver() {
    setTimeout(() => {
      const query = wx.createSelectorQuery().in(this);
      query.select('#wrap').boundingClientRect();
      query.select('#txt').boundingClientRect();
      query.exec(res => {
        const wrapH = res[0].height;
        const txtH = res[1].height;
        if (txtH > wrapH) {
          this.setData({ needToggle: true });
        } else {
          this.setData({ needToggle: false });
        }
      });
    }, 100);
  },
  // 切换展开收起
  toggleText() {
    this.setData({
      isFold: !this.data.isFold,
    });
    setTimeout(() => {
      this.getTabCardHeight();
    }, 300);
  },
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
});
