// pages/article/artdetail.js
import { channels, channelMarkers, markers, filepath, marker, router, routers, hots, article } from '../../api/api';
import utils from '../../utils/utils';
import util from '../../utils/util';
const { baseURL, exUrl, download } = require('../../config/config');
var MarkdownIt = require('../../utils/markdown-it.min');
Page({
  /**
   * 页面的初始数据
   */
  data: {
    articledata: {},
    title: '',
    summary: '',
    time: '',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    options.name &&
      wx.setNavigationBarTitle({
        title: options.name,
      });

    this.getarticlehots(options.id);
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {},

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {},

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {},

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
  getarticlehots(id) {
    //console.log('............0000000000000.......',id);

    article(id).then(res => {
      var md = new MarkdownIt();
      //console.log(  res );

      //console.log('............0000000000000.......',id);

      // 'https://zb.infosys-cn.com/file/api/download'
      res.thumbnail = filepath(res.thumbnail);
      res.content = md.render(util.formatRichText(res.content)).replace(/\/api\/file\/download\//g, baseURL + download);
      //console.log(  res.content);

      //console.log(util.formatRichText( res.content));
      this.setData({ title: res.title, summary: res.summary, articledata: util.formatRichText(res.content) });
    });
  },
});
