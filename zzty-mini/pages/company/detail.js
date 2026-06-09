import { zzaiApi, filethumbpath, getFileList } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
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
    zzaiApi(id).then(res => {
      if (res) {
        var md = new MarkdownIt();
        const realPath = (res.zzai11 || '').replace(/\\/g, '/');
        res.coverImg = filethumbpath(realPath);
        res.zzai07 = md.render(util.formatRichText(res.zzai07)).replace(/\/api\/file\/download/g, baseURL + download);
        res.zzai08 = md.render(util.formatRichText(res.zzai08)).replace(/\/api\/file\/download/g, baseURL + download);
        res.zzai09 = md.render(util.formatRichText(res.zzai09)).replace(/\/api\/file\/download/g, baseURL + download);
        this.setData({
          zzai: res,
          zzai07Data: res && res.zzai07 ? util.formatRichText(res.zzai07) : {},
          zzai08Data: res && res.zzai08 ? util.formatRichText(res.zzai08) : {},
          zzai09Data: res && res.zzai09 ? util.formatRichText(res.zzai09) : {},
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
});
