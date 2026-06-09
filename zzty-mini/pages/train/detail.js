import { zzadApi, filethumbpath, getFileList } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');

Page({
  data: {
    tabIdx: 0, // 默认选中「收费标准」
    zzad: { zzad02: '' },
    imageList: [],
    videoList: [],
    scrollViewTitle: ['流程安排', '服务说明', '注意事项'],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    zzad10Data: {},
    zzad11Data: {},
    zzad12Data: {},
  },

  onLoad(options) {
    const id = options.id;
    console.log('场地ID：', id);
    Promise.all([getFileList('zzadVideo', id), getFileList('zzadImage', id)]).then(([videoRes, imageRes]) => {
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
    zzadApi(id).then(res => {
      if (res && res.zzad) {
        const realPath = (res.zzad.zzad13 || '').replace(/\\/g, '/');
        res.zzad.coverImg = filethumbpath(realPath);
        var md = new MarkdownIt();
        res.zzad.zzad10 = md.render(util.formatRichText(res.zzad.zzad10)).replace(/\/api\/file\/download/g, baseURL + download);
        res.zzad.zzad11 = md.render(util.formatRichText(res.zzad.zzad11)).replace(/\/api\/file\/download/g, baseURL + download);
        res.zzad.zzad12 = md.render(util.formatRichText(res.zzad.zzad12)).replace(/\/api\/file\/download/g, baseURL + download);
        this.setData({
          zzad: res.zzad,
          zzad10Data: res.zzad && res.zzad.zzad10 ? util.formatRichText(res.zzad.zzad10) : {},
          zzad11Data: res.zzad && res.zzad.zzad11 ? util.formatRichText(res.zzad.zzad11) : {},
          zzad12Data: res.zzad && res.zzad.zzad12 ? util.formatRichText(res.zzad.zzad12) : {},
        });
        console.log(res.zzad);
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
    const obj = util.bd09ToGCJ02(this.data.zzad.zzad05, this.data.zzad.zzad04);
    wx.openLocation({
      latitude: obj.lat, // 纬度
      longitude: obj.lng,
      scale: 18, // 地图缩放级别，范围5-18，默认为18
      name: that.data.zzad.zzad06, // 位置名
      address: that.data.zzad.zzad06, // 地址的详细说明
    });
  },

  // 联系我们
  contact() {
    console.log(this.data.zzad.zzad14);
    wx.makePhoneCall({
      phoneNumber: this.data.zzad.zzad14,
    });
  },

  // 预约场地
  bookSite() {
    wx.showToast({ title: '预约提交成功', icon: 'success' });
  },
});
