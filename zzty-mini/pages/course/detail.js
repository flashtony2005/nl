import { zzabApi, filethumbpath, getFileList } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
Page({
  data: {
    specIdx: 0,
    tabIdx: 0,
    priceText: '',
    zzab: { zzab03: '' },
    specList: [],
    zzahList: [],
    imageList: [],
    videoList: [],
    phoneImage: baseURL + 'content/images/phone.png',
    addressImage: baseURL + 'content/images/address.png',
    select_line: baseURL + 'content/images/line.png',
    scrollViewTitle: ['课程介绍', '上课地点', '注意事项'],
    zzab09Data: {},
    zzab10Data: {},
  },

  onLoad(options) {
    let id = options.id || '';
    console.log('课程ID：', id);
    Promise.all([getFileList('zzabVideo', id), getFileList('zzabImage', id)]).then(([videoRes, imageRes]) => {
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
    zzabApi(id).then(res => {
      if (!res) return;
      if (res.zzab && res.zzab.zzab11) {
        const realPath = (res.zzab.zzab11 || '').replace(/\\/g, '/');
        res.zzab.coverImg = filethumbpath(realPath);
      }
      if (res.zzahMapList && res.zzahMapList.length > 0) {
        for (let i = 0; i < res.zzahMapList.length; i++) {
          const realPath = (res.zzahMapList[i].zzah11 || '').replace(/\\/g, '/');
          res.zzahMapList[i].coverImg = filethumbpath(realPath);
        }
      }
      const list = res.specList || [];
      var md = new MarkdownIt();
      res.zzab.zzab09 = md.render(util.formatRichText(res.zzab.zzab09)).replace(/\/api\/file\/download/g, baseURL + download);
      res.zzab.zzab10 = md.render(util.formatRichText(res.zzab.zzab10)).replace(/\/api\/file\/download/g, baseURL + download);
      this.setData({
        zzab: res.zzab || {},
        zzab09Data: res.zzab && res.zzab.zzab09 ? util.formatRichText(res.zzab.zzab09) : {},
        zzab10Data: res.zzab && res.zzab.zzab10 ? util.formatRichText(res.zzab.zzab10) : {},
        specList: list,
        zzahList: res.zzahMapList || [],
        priceText: list.length ? list[0].zzabSpec08 : '',
      });
    });
  },

  changeSpec(e) {
    let idx = Number(e.currentTarget.dataset.index);
    const list = this.data.specList || [];
    this.setData({
      specIdx: idx,
      priceText: list[idx]?.zzabSpec08 || '',
    });
  },

  changeTab(e) {
    let idx = Number(e.currentTarget.dataset.index);
    this.setData({ tabIdx: idx });
  },

  contact() {
    const phone = this.data.zzab?.zzab08 || '';
    if (phone) wx.makePhoneCall({ phoneNumber: phone });
  },
  goZzah(e) {
    let id = e.currentTarget.dataset.id;
    console.log('id:' + id);
    wx.navigateTo({
      url: '/pages/site/detail?id=' + id,
    });
  },
});
