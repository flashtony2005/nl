import utils from '../../../utils/utils';
import {
  channels,
  channelMarkers,
  markers,
  filepath,
  marker,
  router,
  routers,
  hots,
  articlehots,
  filethumb512path,
} from '../../../api/api';
import {
  twoPointDistance,
  getDistance2,
  getDistance,
  formatRichText,
  markdownToPlainText,
  markdownToPlainTextnopic,
} from '../../../utils/util';
// pages/index/marker/markerlist.js

let startPoint = 0;
let slipFlag = false;
Page({
  /**
   * 页面的初始数据
   */
  data: {
    markerimg1: '../../../images/内页/左步景点/1.png',
    markerimg2: utils.markerimg2,
    markerimg3: utils.markerimg3,
    currentlist: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let stop = false;
    let intervalID = setTimeout(() => {
      wx.offLocationChange();
      wx.stopLocationUpdate();
      stop = true;
      if (stop == true) {
        clearInterval(intervalID);
      }
    }, 2000);

    if (options.name) {
      wx.setNavigationBarTitle({
        title: options.name,
      });
    }
    if (options.type == '0') {
      var that = this;
      const eventChannel = that.getOpenerEventChannel();

      // 监听acceptDataFromOpenerPage事件，获取上一页面通过eventChannel传送到当前页面的数据
      eventChannel.on('acceptDataFromOpenerPage', function (data) {
        console.log('data', data);
        var nowlatitude = 0;
        var nowlongitude = 0;
        wx.startLocationUpdateBackground({
          success: res => {
            //console.log("res",res)

            //成功的逻辑
            wx.onLocationChange(res => {
              //获取实时的定位信息
              //console.log("reonLocationChanges",res)
              nowlatitude = res.latitude;
              nowlongitude = res.longitude;
            });
          },
          fail: res => {
            //console.log("failres",res)
          },
          complete: res => {
            console.log('complete', res);

            that.setData({
              currentlist: data.data.map(item => {
                // item.thumb =  item.photo&&filethumb512path(item.photo);
                // item.photo =  item.photo&&filepath(item.photo);
                // item.nameEn=  item.name_en ;
                // item.photoList =item.photoList&&filepath(item.photoList);
                // item.explaincn =  item.explain_cn&&filepath(item.explain_cn);
                // item.explainen = item.explain_en&&filepath(item.explain_en);
                // item.desc=  item.desc_cn ;
                // item.descEn =  item.desc_en ;
                // item.latitude= item.lat;
                // item.longitude= item.lng;

                item.distinct = getDistance(item.lat, item.lng, nowlatitude, nowlongitude);
                //console.log(item);
                return item;
              }),
            });

            wx.offLocationChange();
            wx.stopLocationUpdate();
          },
        });
      });
    }

    if (options.type == '1') {
      //   this.getmarkers();
      this.getchannelMarkers(options.type);
    }

    if (options.type == '2') {
      this.getchannelMarkers(options.type);
    }

    if (options.type == '3') {
      this.getchannelMarkers(options.type);
    }

    if (options.type == '4') {
      this.getchannelMarkers(options.type);
    }

    if (options.type == '5') {
      this.getchannelMarkers(options.type);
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

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},

  getmarkers() {
    var nowlatitude = 0;
    var nowlongitude = 0;
    markers().then(markerres => {
      //console.log(markerres);
      //console.log('...........markers........');

      //console.log("88888888888888")

      wx.startLocationUpdate({
        success: res => {
          //console.log("res",res)

          //成功的逻辑
          wx.onLocationChange(res => {
            //获取实时的定位信息
            //console.log("reonLocationChanges",res)
            nowlatitude = res.latitude;
            nowlongitude = res.longitude;
          });
        },
        fail(res) {
          console.log('开启后台定位失败', res);
          //授权失败后引导用户打开定位信息
          wx.getSetting({
            success: function (res) {
              var statu = res.authSetting;
              console.log(statu);
              if (!statu['scope.userLocation']) {
                wx.showModal({
                  title: '是否授权！',
                  content: '需要获取您的地理位置，请确认授权，否则地图功能将无法使用',
                  success: function (tip) {
                    if (tip.confirm) {
                      wx.openSetting({
                        success: function (data) {
                          if (data.authSetting['scope.userLocation'] === true) {
                          }
                        },
                      });
                    } else {
                      //console.log('用户拒绝打开设置界面')
                    }
                  },
                });
              }
            },
          });
        },
      });

      this.setData({
        currentlist: markerres.map(item => {
          console.log(item);
          //  let url = item.desc&&item.desc.replace(/.*!\[.*\)/, '');
          // console.log(url);
          //   console.log(markdownToPlainTextnopic(item.desc));
          //  console.log(markdownToPlainText(item.desc));
          item.photo = item.photo && filepath(item.photo);
          item.photoList = filepath(item.photoList);
          item.explaincn = item.explainCn && filepath(item.explainCn);
          item.explainen = item.explainEn && filepath(item.explainEn);
          item.latitude = item.lat;
          item.longitude = item.lng;
          item.distinct = 500;
          item.distinct = getDistance2(item.lat, item.lng, nowlatitude, nowlongitude);
          //console.log(item);
          return item;
        }),
      });

      wx.stopLocationUpdate();
      wx.offLocationChange();
    });
  },

  click: function (event) {
    var site = event.currentTarget.dataset;

    wx.navigateTo({
      url: '../../../pages/map/instruction/instruction', //页面路径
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
  },
  getchannelMarkers(id) {
    var nowlatitude = 0;
    var nowlongitude = 0;
    channelMarkers(id).then(markerres => {
      console.log('markerres', markerres);
      wx.startLocationUpdateBackground({
        success: res => {
          //console.log("res",res)

          //成功的逻辑
          wx.onLocationChange(res => {
            //获取实时的定位信息
            //console.log("reonLocationChanges",res)
            nowlatitude = res.latitude;
            nowlongitude = res.longitude;
          });
        },
        fail: res => {
          //console.log("failres",res)
        },
      });

      this.setData({
        currentlist: markerres.map(item => {
          console.log(item);
          item.descnopic = markdownToPlainTextnopic(item.descCn);
          item.thumb = item.photo && filethumb512path(item.photo);
          item.photo = item.photo && filepath(item.photo);
          item.photoList = filepath(item.photoList);
          item.explaincn = item.explainCn && filepath(item.explainCn);
          item.explainen = item.explainEn && filepath(item.explainEn);
          item.latitude = item.lat;
          item.longitude = item.lng;
          item.distinct = 500;
          item.distinct = getDistance(item.lat, item.lng, nowlatitude, nowlongitude);
          //console.log(item);
          return item;
        }),
      });
    });
  },

  myTouchStart(e) {
    // ---------------------记录滑动事件信息---------------------
    //开启滑动事件
    slipFlag = true;
    //记录触摸点的坐标信息
    startPoint = e.touches[0];
    //---------------------记录滑动事件信息end---------------------
  },

  myTouchMove(e) {
    // ----------------监听手势左右滑事件----------------
    if (startPoint.clientX - e.touches[e.touches.length - 1].clientX > 80 && slipFlag) {
      console.log('左滑事件');

      return;
    } else if (startPoint.clientX - e.touches[e.touches.length - 1].clientX < -80 && slipFlag) {
      console.log('右滑事件');

      slipFlag = false;
      return;
    }
    // ----------------监听手势左右滑事件end----------------
  },
});
