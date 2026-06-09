import { zzahApi, filethumbpath, getFileList } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');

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
    zzah08Data: {},
    zzah09Data: {},
    zzah10Data: {},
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
    zzahApi(id).then(res => {
      if (res) {
        const realPath = (res.zzah11 || '').replace(/\\/g, '/');
        res.coverImg = filethumbpath(realPath);
        var md = new MarkdownIt();
        res.zzah08 = md.render(util.formatRichText(res.zzah08)).replace(/\/api\/file\/download/g, baseURL + download);
        res.zzah09 = md.render(util.formatRichText(res.zzah09)).replace(/\/api\/file\/download/g, baseURL + download);
        res.zzah10 = md.render(util.formatRichText(res.zzah10)).replace(/\/api\/file\/download/g, baseURL + download);
        this.setData({
          zzah: res,
          zzah08Data: res && res.zzah08 ? util.formatRichText(res.zzah08) : {},
          zzah09Data: res && res.zzah09 ? util.formatRichText(res.zzah09) : {},
          zzah10Data: res && res.zzah10 ? util.formatRichText(res.zzah10) : {},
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
});
