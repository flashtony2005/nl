// pages/article/article.js
import { channels, channelMarkers, markers, filepath, marker, router, routers, hots, articlehots } from '../../api/api';
import utils from '../../utils/utils';

Page({
  /**
   * 页面的初始数据
   */
  data: {
    articledata: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log(utils.noticeid);
    this.getarticlehots(utils.noticeid);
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
    console.log('............0000000000000.......', id);
    articlehots(id).then(res => {
      this.setData({
        articledata: res.map(item => {
          item.thumbnail = filepath(item.thumbnail);
          console.log(item);
          return item;
        }),
      });
    });
  },

  click: function (event) {
    console.log(event.currentTarget.id);
    wx.navigateTo({
      url: '../article/artdetail?id=' + event.currentTarget.id,
    });

    console.log(event);
  },
});
