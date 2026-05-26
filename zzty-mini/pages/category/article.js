// pages/article/article.js
import { channels, channelMarkers, markers, filepath, marker, router, routers, hots, articlehots, filethumbpath } from '../../api/api';
import utils from '../../utils/utils';

Page({
  /**
   * 页面的初始数据
   */
  data: {
    articledata: [],
    album: [],
    albumid: 0,
    hots: 0,
    more: 0,
    title: '',
    type: '',
    introduces: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log(options);
    console.log(options.type);

    if (options.name) {
      wx.setNavigationBarTitle({
        title: options.name,
      });
    }
    this.setData({
      title: options.name,
      albumid: options.album,
      hots: options.hots,
      more: options.more,
      type: options.type,
    });

    this.getalbum(options.album);
    if (options.type == 'marker') {
      this.getintroduce(options.hots);
    } else {
      this.getarticlehots(options.hots);
    }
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
  //轮播图
  getalbum(id) {
    articlehots(id).then(res => {
      this.setData({
        album: res.map(item => {
          item.thumb = filepath(item.thumbnail);
          return item.thumb;
        }),
      });
    });
  },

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

  getintroduce(id) {
    hots(id).then(res => {
      console.log(res);
      console.log('111111111');
      this.setData({
        introduces: res.map(item => {
          item.thumb = filethumbpath(item.photo);
          item.photo = filepath(item.photo);
          item.nameen = item.name_en;
          item.photoList = filepath(item.photoList);
          item.explaincn = filepath(item.explain_cn);
          item.explainen = filepath(item.explain_en);
          item.desc = item.desc_cn;
          item.descen = item.desc_en;
          item.latitude = item.lat;
          item.longitude = item.lng;

          return item;
        }),
      });
    });
  },

  click: function (event) {
    console.log(event.currentTarget.id);
    wx.navigateTo({
      url: '../article/artdetail?id=' + event.currentTarget.id + '&name=特色美食',
    });

    console.log(event);
  },

  clickmarker: function (event) {
    var site = event.currentTarget.dataset;
    console.log(site);

    wx.navigateTo({
      url: '../../pages/map/instruction/instruction?name=必游景点', //页面路径
      fail: function (res) {
        // console.log(res)
        // console.log('......失败......')
      },
      acceptDataFromOpenedPage: function (data) {
        // console.log(data)
      },
      someEvent: function (data) {
        // console.log(data)
      },
      success: function (res) {
        // 通过eventChannel向被打开页面传送数据
        res.eventChannel.emit('acceptDataFromOpenerPage', { data: site });
      },
    });
  },
  more: function (event) {
    this.getarticlehots(this.data.more);
  },
});
