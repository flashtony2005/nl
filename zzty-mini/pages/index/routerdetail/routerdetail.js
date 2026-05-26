// pages/index/routerdetail/routerdetail.js
import { channels, markers, routerMarkers, router, routers, filepath, hots, articlehots, filethumbpath } from '../../../api/api';
import { markdownToPlainTextnopic } from '../../../utils/util';
Page({
  /**
   * 页面的初始数据
   */
  data: {
    router: {},
    markers: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    //console.log(options.id)
    this.getrouter(options.id);
    this.getrouterMarkers(options.id);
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
  getrouter(id) {
    router(id).then(res => {
      //console.log(res);
      res.photo = filepath(res.photo);

      var markercount = JSON.parse(res.markerList);

      res.count = markercount.length;
      //console.log('...................');
      //console.log(res);
      this.setData({ router: res });
    });
  },
  clickdw: function (event) {
    var site = event.currentTarget.dataset;
    //console.log(site)
    wx.navigateTo({
      url: '../../../pages/map/instruction/instruction?name=景点', //页面路径
      fail: function (res) {
        //console.log(res)
        //console.log('......失败......')
      },
      acceptDataFromOpenedPage: function (data) {
        //console.log(data)
      },
      someEvent: function (data) {
        //console.log(data)
      },
      success: function (res) {
        // 通过eventChannel向被打开页面传送数据
        res.eventChannel.emit('acceptDataFromOpenerPage', { data: site });
      },
    });
    //console.log('click')
  },

  getrouterMarkers(id) {
    routerMarkers(id).then(res => {
      //console.log(res);

      this.setData({
        markers: res.map(item => {
          console.log(item);
          item.descnopic = markdownToPlainTextnopic(item.descCn);
          item.thumb = filethumbpath(item.photo);
          item.photo = filepath(item.photo);
          item.explaincn = filepath(item.explainCn);
          item.explainen = filepath(item.explainEn);
          //console.log(item);
          return item;
        }),
      });

      //console.log(this.data.markers);
    });
  },
});
