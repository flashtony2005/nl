import { zzaeApi, filethumbpath } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
Page({
  data: {
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    zzae: {},
    zzae11Data: {},
  },

  onLoad(options) {
    const id = options.id;
    zzaeApi(id).then(res => {
      if (res) {
        const realPath = (res.zzad12 || '').replace(/\\/g, '/');
        res.coverImg = filethumbpath(realPath);
        var md = new MarkdownIt();
        res.zzae.zzae11 = md.render(util.formatRichText(res.zzae.zzae11)).replace(/\/api\/file\/download/g, baseURL + download);
        if (res.zzae08) res.zzae08 = util.dateStrFormat(res.zzae08, 'YYYY-MM-DD');
        this.setData({ zzae: res, zzae11Data: res.zzae && res.zzae.zzae11 ? util.formatRichText(res.zzae.zzae11) : {} });
      }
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
});
