import { zzacApi, filethumbpath, getFileList } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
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
    zzac09Data: {},
    zzac10Data: {},
    zzac11Data: {},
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
    zzacApi(id).then(res => {
      if (res && res.zzac) {
        const realPath = (res.zzac.zzac12 || '').replace(/\\/g, '/');
        res.zzac.coverImg = filethumbpath(realPath);
        var md = new MarkdownIt();
        res.zzac.zzac09 = md.render(util.formatRichText(res.zzac.zzac09)).replace(/\/api\/file\/download/g, baseURL + download);
        res.zzac.zzac10 = md.render(util.formatRichText(res.zzac.zzac10)).replace(/\/api\/file\/download/g, baseURL + download);
        res.zzac.zzac11 = md.render(util.formatRichText(res.zzac.zzac11)).replace(/\/api\/file\/download/g, baseURL + download);
        this.setData({
          zzac: res.zzac,
          zzac09Data: res.zzac && res.zzac.zzac09 ? util.formatRichText(res.zzac.zzac09) : {},
          zzac10Data: res.zzac && res.zzac.zzac10 ? util.formatRichText(res.zzac.zzac10) : {},
          zzac11Data: res.zzac && res.zzac.zzac11 ? util.formatRichText(res.zzac.zzac11) : {},
        });
        console.log(res.zzac);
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
    const obj = util.bd09ToGCJ02(this.data.zzac.zzac05, this.data.zzac.zzac04);
    wx.openLocation({
      latitude: obj.lat, // 纬度
      longitude: obj.lng,
      scale: 18, // 地图缩放级别，范围5-18，默认为18
      name: that.data.zzac.zzac06, // 位置名
      address: that.data.zzac.zzac06, // 地址的详细说明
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
});
