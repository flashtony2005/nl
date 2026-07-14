import { zzaeApi, getFileList, filepath, filethumb512path, filepath } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
var WxParse = require('../../wxParse/wxParse.js');
Page({
  data: {
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    zzae: {},
    zzae11Data: '',
    imageList: [],
    videoList: [],
  },

  onLoad(options) {
    const id = options.id;
    Promise.all([getFileList('zzaeVideo', id), getFileList('zzaeImage', id)]).then(([videoRes, imageRes]) => {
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
    zzaeApi(id).then(res => {
      if (res) {
        const realPath = (res.zzad12 || '').replace(/\\/g, '/');
        //res.coverImg = filepath(realPath);
        var md = new MarkdownIt();
        // 重写图片输出规则
        /* md.renderer.rules.image = function (tokens, idx) {
          const token = tokens[idx];
          const src = token.attrGet('src');
          const alt = token.content || '';
          return `<img src="${src}" alt="${alt}" style="max-width:100%;width:100%;height:auto;display:block;">`;
        }; */
        res.zzae11 = md.render(util.formatRichText(res.zzae11 || '')).replace(/\/api\/file\/download/g, baseURL + download);
        if (res.zzae08) res.zzae08 = util.dateStrFormat(res.zzae08, 'YYYY-MM-DD');
        /* const imgList = this.extractImgList(res.zzae11); */
        WxParse.wxParse('zzae04Data', 'html', res.zzae04.replace(/ /g, '&nbsp;').replace(/\n/g, '<br/>'), this, 5);
        WxParse.wxParse('zzae11Data', 'html', res.zzae11.replace(/ /g, '&nbsp;').replace(/\n/g, '<br/>'), this, 5);
        this.setData({
          zzae: res,
          /* imgList,
          zzae11Data: res && res.zzae11 ? res.zzae11 : {}  */
        });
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
  goMiniProgram() {
    wx.navigateToMiniProgram({
      shortLink: this.data.zzae.zzae14,
      envVersion: 'release',
    });
  },
  contact() {
    wx.makePhoneCall({
      phoneNumber: this.data.zzae.zzae15,
    });
  },
  // 导航
  goNav() {
    var that = this;
    const obj = util.bd09ToGCJ02(this.data.zzae.zzae06, this.data.zzae.zzae05);
    wx.openLocation({
      latitude: obj.lat, // 纬度
      longitude: obj.lng,
      scale: 18, // 地图缩放级别，范围5-18，默认为18
      name: that.data.zzae.zzae07, // 位置名
      address: that.data.zzae.zzae07, // 地址的详细说明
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
