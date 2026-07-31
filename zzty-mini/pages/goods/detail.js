import { zzafApi, filepath, filethumb512path, getFileList } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
var WxParse = require('../../wxParse/wxParse.js');

Page({
  data: {
    zzaf: {},
    imageList: [],
    videoList: [],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    zzaf04Data: '',
    tabIdx: 0,
    scrollViewTitle: ['详情介绍'],
  },

  onLoad(options) {
    const id = options.id;
    Promise.all([getFileList('zzafVideo', id), getFileList('zzafImage', id)]).then(([videoRes, imageRes]) => {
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
    zzafApi(id).then(res => {
      if (res) {
        const realPath = (res.zzaf05 || '').replace(/\\/g, '/');
        //res.coverImg = filethumbpath(realPath);
        var md = new MarkdownIt();
        // 重写图片输出规则
        /*  md.renderer.rules.image = function (tokens, idx) {
          const token = tokens[idx];
          const src = token.attrGet('src');
          const alt = token.content || '';
          return `<img src="${src}" alt="${alt}" style="max-width:100%;width:100%;height:auto;display:block;">`;
        }; */
        res.zzaf04 = md.render(util.formatRichText(res.zzaf04 || '')).replace(/\/api\/file\/download\//g, baseURL + download);
        let htmlStr = util.formatRichText(res.zzaf04 || '');
        /*  const imgStore = this.extractImgList(htmlStr); */
        WxParse.wxParse('zzaf04Data', 'html', htmlStr.replace(/\n/g, '<br/>'), this, 5);
        this.setData({
          zzaf: res,
          /* zzaf04Data: htmlStr,
          mdImgList: imgStore, // 存当前所有图片 */
        });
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
    const list = this.data.mdImgList;
    if (!list || list.length === 0) return;
    wx.previewImage({
      urls: list,
      current: list[0],
      showmenu: true,
    });
  },
  // 联系我们
  contact() {
    wx.makePhoneCall({
      phoneNumber: this.data.zzaf.zzaf02,
    });
  },
  toBuy() {
    const zzaf07 = this.data.zzaf.zzaf07;
    wx.setClipboardData({
      data: zzaf07,
      success: () => {
        wx.showToast({
          title: '复制成功，打开淘宝即可进入店铺',
          icon: 'none',
          duration: 2500,
        });
      },
      fail: () => {
        wx.showToast({
          title: '复制失败，请重试',
          icon: 'none',
        });
      },
    });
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
