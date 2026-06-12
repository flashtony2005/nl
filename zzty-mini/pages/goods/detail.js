import { zzafApi, filethumbpath, getFileList } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');

Page({
  data: {
    zzaf: {},
    imageList: [],
    videoList: [],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    zzaf04Data: {},
    tabIdx: 0,
    scrollViewTitle: ['详情介绍'],
  },

  onLoad(options) {
    const id = options.id;
    Promise.all([getFileList('zzaeVideo', id), getFileList('zzaeImage', id)]).then(([videoRes, imageRes]) => {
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
    zzafApi(id).then(res => {
      if (res) {
        const realPath = (res.zzaf05 || '').replace(/\\/g, '/');
        res.coverImg = filethumbpath(realPath);
        var md = new MarkdownIt();
        res.zzaf04 = md.render(util.formatRichText(res.zzaf04)).replace(/\/api\/file\/download/g, baseURL + download);
        this.setData({
          zzaf: res,
          zzaf04Data: res && res.zzaf04 ? util.formatRichText(res.zzaf04) : {},
        });
      }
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
});
