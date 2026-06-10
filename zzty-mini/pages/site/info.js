import { zzajApi, filethumbpath, getFileList } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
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
    zzaj07Data: {},
    zzaj06Data: {},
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
            url: filethumbpath(item.file),
          };
        });
      }
      let imageList = [];
      if (imageRes && imageRes.length) {
        imageList = imageRes.map(item => {
          return {
            ...item,
            url: filethumbpath(item.file),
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
        const realPath = (res.zzaj09 || '').replace(/\\/g, '/');
        res.coverImg = filethumbpath(realPath);
        res.zzaj07 = md.render(util.formatRichText(res.zzaj07)).replace(/\/api\/file\/download/g, baseURL + download);
        res.zzaj06 = md.render(util.formatRichText(res.zzaj06)).replace(/\/api\/file\/download/g, baseURL + download);
        this.setData({
          zzaj: res,
          zzaj07Data: res && res.zzaj07 ? util.formatRichText(res.zzaj07) : {},
          zzaj06Data: res && res.zzaj06 ? util.formatRichText(res.zzaj06) : {},
        });
        console.log(res);
      }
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
});
