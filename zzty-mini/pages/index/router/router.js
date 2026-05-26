// pages/index/router/router.js
import { channels, markers, router, routers, filepath, hots, articlehots } from '../../../api/api';
Page({
  /**
   * 页面的初始数据
   */
  data: {
    routerdata: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getrouter();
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
  onHide() {
    wx.offLocationChange();
    wx.stopLocationUpdate();
  },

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
  click: function (event) {
    //console.log(event.currentTarget.id)
    wx.navigateTo({
      url: '../routerdetail/routerdetail?id=' + event.currentTarget.id,
    });
    //console.log('click')
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
  getrouter() {
    routers().then(res => {
      //console.log(res);
      //console.log('...................');
      this.setData({
        routerdata: res.map(item => {
          item.photo = filepath(item.photoList);
          //console.log(item);
          return item;
        }),
      });
    });
  },
});
