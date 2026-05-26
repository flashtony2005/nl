// pages/map/map.js
var utils = require('../../utils/utils');
import { channels, markers, routers, filepath, routerMarkers, marker, filethumbpath } from '../../api/api';
import util, { twoPointDistance, getDistance2, getLocation } from '../../utils/util';

let locatininterval;

let startPoint = 0;
let slipFlag = false;
let _mapctx = wx.createMapContext('map');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    miniprogram_name: utils.miniprogram_name,
    blue_location: utils.maplocation,
    red_location: utils.red_location,
    location: utils.location,
    curlocation: utils.mapcurlocation,
    map_bottom: utils.map_bottom,
    minus_arrow: utils.minus_arrow,
    windowHeight: 400,
    windowWidth: 400,
    minusHeight: 135,
    category: 1,
    site: 0,
    category_tem: 0,
    is_at_ranger: false,
    sitedata: utils.sitedata,
    //默认地点所在的category
    default_category: 1,
    markers: [],
    channels: [],
    routers: [],
    routersdetail: false,
    markerdetail: true,
    currentlist: [],
    mylocationmarkers: {
      id: 999,
      iconPath: utils.red_location,
      latitude: utils.latitude,
      longitude: utils.longitude,
      width: 30,
      height: 30,
      callout: {
        content: '左步村',
        display: 'ALWAYS',
        padding: 1,
        bgColor: 'transparent',
        color: '#f00',
      },
    },
    polyline: [],
    customCalloutMarkerIds: [],
    currentId: 1,
    fullscreen: false,

    mylocation: '我的位置',

    category_begin: 0,
    site_begin: 0,
    category_end: 0,
    site_end: 0,
    subKey: utils.mapKey,
    latitude: utils.latitude,
    longitude: utils.longitude,
    scale: 19,
    minscale: 16,
    maxscale: 21,
    showLocation: true,
    enablepoi: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */

  onLoad: function (options) {
    this.map();
    this.getmarkers();
    this.getchannels();
    this.getrouters();

    var that = this;

    /*   wx.getLocation({
            type: 'gcj02',
            success: function (res) {
                var nowlatitude = res.latitude
                var nowlongitude = res.longitude

                //暂时 用左步村 位置
                //  nowlatitude =  22.503792315015517 
                //  nowlongitude = 113.55190538988806
                 //console.log(nowlatitude,nowlongitude)
                 //console.log("............nowlatitude...nowlongitude...................")
                 
                
                if ((nowlatitude < utils.range_latmax) && (nowlatitude > utils.range_latmin) && (nowlongitude < utils.range_longmax) && (nowlongitude > utils.range_longmin)) {

 

                    that.setData({
            
                        mylocationmarkers:{  id: 999,
                            iconPath: utils.red_location,
                            latitude:  nowlatitude,
                            longitude: nowlongitude,
                            width:30,
                            height: 30,
                            callout: {
                                content: "我的位置",
                                display: 'ALWAYS',
                                padding: 2,
                                borderColor: '',  //边框颜色
                                  bgColor: '#6495ed',  //背景色
                                  color: '#fff',  //文本颜色
                                  borderRadius: 3,  //边框圆角
                    
                                        }},

                        is_at_ranger: true,
                        category_begin: 0,
                        site_begin: 0,
                    })
                    that.changeCategory(begin)
                } else {
                    that.setData({
                    
                        category_begin: that.data.default_category,
                        site_begin: 1,
                    })
                    that.changeCategory(begin)
                    wx.showToast({
                        title: '当前位置不在景区内\n',
                        icon: 'none',
                        duration: 2000
                    })
            
                    that.setData({
           
                        mylocationmarkers:{  id: 999,
                            iconPath: utils.red_location,
                            latitude:    22.503792315015517 ,
                            longitude:  113.55190538988806,
                            width:30,
                            height: 30,
                            callout: {
                                content: "我的位置",
                                display: 'ALWAYS',
                                padding: 2,
                                borderColor: '',  //边框颜色
                                  bgColor: '#6495ed',  //背景色
                                  color: '#fff',  //文本颜色
                                  borderRadius: 3,  //边框圆角
                    
                                        }},

                        is_at_ranger: true,
                        category_begin: 0,
                        site_begin: 0,
                    })

                    wx.stopLocationUpdate();


                }
            }
        });   */
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    var that = this;
    wx.getSystemInfo({
      success: function (res) {
        that.setData({
          windowHeight: res.windowHeight,
          windowWidth: res.windowWidth,
        });
      },
    });

    let intervalID = setTimeout(() => {
      //console.log('0000000000000000',InnerAudioContext.duration); // 401.475918
      let begin = {
        type: 'tap',
        currentTarget: {
          id: '1',
          offsetLeft: 77,
          offsetTop: 0,
        },
      };
      that.changeCategory(begin);
      clearInterval(intervalID);
    }, 500);
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // let pages = getCurrentPages();      // 获取小程序的页面栈
    // let currentPage = pages[pages.length-1];    // 数组中索引最大的页面--当前页面
    //  console.log(currentPage.options)

    var that = this;
    var value = wx.getStorageSync('change');

    console.log('value', value);
    if (value == 'ok') {
      this.location();
      wx.clearStorageSync();
    }

    const site_end = wx.getStorageSync('site_end');
    const category_end = wx.getStorageSync('category_end');
    console.log(site_end);
    console.log(category_end);
    if (site_end && category_end) {
      this.setData({
        category_end: category_end,
        site_end: site_end,
      });
      wx.clearStorageSync();
    }
  },

  onHide() {
    locatininterval && clearInterval(locatininterval);
    wx.offLocationChange();
    wx.stopLocationUpdate();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},

  /**
   * 用户点击右上角分享到朋友圈
   */
  onShareTimeline: function (res) {},

  map() {
    var that = this;
    this.mapCtx = wx.createMapContext('map');

    let allpoints = [];
    _mapctx = this.mapCtx;

    _mapctx.initMarkerCluster({
      enableDefaultStyle: false,
      zoomOnClick: true,
      gridSize: 30,
      complete(res) {
        console.log('initMarkerCluster', res);
      },
    });

    _mapctx.on('markerClusterCreate', res => {
      console.log('clusterCreate', res);
      const clusters = res.clusters;
      const markers = clusters.map(cluster => {
        console.log('cluster', cluster);
        const { center, clusterId, markerIds } = cluster;

        console.log('markerIds', markerIds[0]);

        let clustername =
          this.data.markers.filter(item => {
            return item.id == markerIds[0];
          }) || ' ';
        /*   let aa  ='';
  let allname='';
    markerIds.map((itemi) =>{
    aa =  this.data.markers.filter((itemj) =>{ return itemj.id == itemi})[0].name 
    console.log("aa",aa)
      if   (allname.length ==0){
        allname =  aa ;
      }else 
      {
          allname = aa+ "," +allname
      }
      console.log("allname",allname)
 
    }) 

mapCtx.includePoints({
      padding: [ 70,],
      points: [{
        latitude: that.data.from_latitude,
        longitude: that.data.from_longitude
      }, {
        latitude: that.data.to_latitude,
        longitude: that.data.to_longitude
      }]
    })

     */

        allpoints = this.data.markers.map((item, inndex) => {
          if (inndex < 3) {
            return { latitude: item.latitude, longitude: item.longitude };
          }
        });

        console.log('points', allpoints);

        return {
          ...center,
          width: 0,
          height: 0,
          clusterId, // 必须
          label: {
            content: clustername[0].name + '(' + markerIds.length + ')',

            color: '#4d321a',
            fontSize: 18,
            borderRadius: 5,
            bgColor: '#fffbf3',
            borderWidth: 1,
            borderColor: '#4d321a',
            textAlign: 'center',
            anchorX: 0,
            anchorY: -60,
          },
        };
      });

      _mapctx.addMarkers({
        markers,
        clear: false,
        complete(res) {
          console.log('addMarkers', res);
        },
      });

      _mapctx.includePoints({
        padding: [50, 50, 50, 50],
        points: allpoints,
      });
    });

    let timeout = setTimeout(function () {
      _mapctx.addGroundOverlay({
        id: 999,
        src: that.data.map_bottom,

        bounds: {
          southwest: {
            //西南角
            latitude: utils.range_latmin,
            longitude: utils.range_longmin,
          },
          northeast: {
            //东北角
            latitude: utils.range_latmax,
            longitude: utils.range_longmax,
          },
        },
        visible: true,
        zIndex: 1,
        opacity: 0.8,
        success(res) {
          console.log('wp', res);
        },
        fail(err) {
          console.log('wperr', err);
        },
      });
      clearTimeout(timeout);
      timeout = null;
    }, 500);

    /*   this.mapCtx.addGroundOverlay({
            id: 999,
            src: this.data.map_bottom,
         
            bounds: {
                southwest: { //西南角
                    latitude: utils.range_latmin,
                    longitude: utils.range_longmin,
                },
                northeast: { //东北角
                    latitude: utils.range_latmax,
                    longitude:  utils.range_longmax,
                }
            },  
            visible: true,
            zIndex: 1,
            opacity: 0.7,
            success(res) {
               console.log('wp', res)
            },
            fail(err) {
                console.log('wperr', err)
            }
        }) */
    this.mapCtx.setBoundary({
      southwest: {
        //西南角
        latitude: utils.range_latmin,
        longitude: utils.range_longmin,
      },
      northeast: {
        //东北角
        latitude: utils.range_latmax,
        longitude: utils.range_longmax,
      },
    });
  },

  getmarkers() {
    markers().then(res => {
      this.setData({
        markers: res.map(item => {
          item.thumb = item.photo && filethumbpath(item.photo);
          item.photo = item.photo && filepath(item.photo);

          item.photoList = filepath(item.photoList);
          item.explaincn = item.explainCn && filepath(item.explainCn);
          item.explainen = item.explainEn && filepath(item.explainEn);
          item.latitude = item.lat;
          item.longitude = item.lng;
          //console.log(item);
          return item;
        }),
      });
    });
  },
  getchannels() {
    channels().then(res => {
      let data = res.map(item => {
        item.thumb = filethumbpath(item.photo);
        item.photo = filepath(item.photo);

        //console.log(item);
        return item;
      });

      //console.log('...........datachannels........')
      this.setData({ channels: data });

      //console.log(this.data.channels);
    });
  },
  getrouters() {
    routers().then(res => {
      //console.log(res);

      let data = res.map(item => {
        item.thumb = filethumbpath(item.photo);
        item.photo = filepath(item.photo);
        //console.log(item);
        return item;
      });
      //console.log('..........routers.........');
      this.setData({ routers: data });
    });
  },

  curlocation() {
    locatininterval && clearInterval(locatininterval);

    getLocation().then(res => {
      console.log('当前所在位置的经纬度为：', res);
      this.mapCtx.moveToLocation({ latitude: res.latitude, longitude: res.longitude });
    });

    // wx.startLocationUpdate({
    //     success:(res)=>{

    //      //console.log(res)
    //         wx.onLocationChange( (res) =>
    //           {

    //             console.log(res);
    //             this.mapCtx.moveToLocation( { latitude:  res.latitude ,
    //                 longitude:  res.longitude})
    //                 wx.offLocationChange( )
    //                 wx.stopLocationUpdate()

    //      })
    //     },
    //       fail(res) {
    //         console.log('开启后台定位失败', res);
    //         //授权失败后引导用户打开定位信息
    //         wx.getSetting({
    //           success: function (res) {
    //             var statu = res.authSetting;
    //             console.log(statu)
    //             if (!statu["scope.userLocation"]) {
    //               wx.showModal({
    //                 title: "是否使用小程序时授权 ！",
    //                 content: "需要获取您的地理位置，请确认授权，否则地图功能将无法使用",
    //                 success: function (tip) {
    //                   if (tip.confirm) {
    //                     wx.openSetting({
    //                       success: function (data) {
    //                         if (data.authSetting["scope.userLocation"] === true) {
    //                             console.log('  scope.userLocation ')
    //                         }
    //                       }
    //                     });
    //                   } else {
    //                      console.log('用户拒绝打开设置界面')
    //                   }
    //                 }
    //               });
    //             }}
    //         })
    //     }
    // })
  },
  location() {
    var that = this;
    this.setData({ listdist: [] });

    if (that.data.markers.length == 0) {
      let begin = {
        type: 'tap',
        currentTarget: {
          id: '1',
          offsetLeft: 77,
          offsetTop: 0,
        },
      };
      that.changeCategory(begin);
    }

    getLocation().then(res => {
      console.log('当前所在位置的经纬度为：', res);

      that._locationChangeFn2(res);
    });

    locatininterval = setInterval(function () {
      getLocation().then(res => {
        console.log('当前所在位置的经纬度为：', res);
        that._locationChangeFn2(res);
      });
    }, 4000);

    /*       
     wx.getLocation({
            type: 'gcj02',
            success: function (res) {
                var nowlatitude = res.latitude
                var nowlongitude = res.longitude
                //console.log( res.latitude, res.longitude)
                const speed = res.speed
                const accuracy = res.accuracy
                //console.log( res )

                if ((nowlatitude < utils.range_latmax) && (nowlatitude > utils.range_latmin) && (nowlongitude < utils.range_longmax) && (nowlongitude > utils.range_longmin)) {
                    that.setData({
                        longitude: res.longitude,
                        latitude: res.latitude,
                        is_at_ranger: true,
                        category_begin: 0,
                        site_begin: 0,
                    })
                    //console.log(that.data.category_begin)
                    //console.log(that.data.site_begin)
              } else {
                    wx.showModal({
                        title: '提示',
                        content: '请到景区再定位吧',
                        confirmText: '知道了',
                        showCancel: false,
                        success(res) {
                            if (res.confirm) {
                                //console.log('用户点击确定')
                            }
                        }
                    })
                }  
            }
        })  */

    // wx.startLocationUpdate({
    //     success:(res)=>{

    //      //console.log(res)
    //         wx.onLocationChange( (res) =>
    //         {
    //       this._locationChangeFn2(res) })
    //      },
    //       fail(res) {
    //         console.log('开启后台定位失败', res);
    //         //授权失败后引导用户打开定位信息
    //         wx.getSetting({
    //           success: function (res) {
    //             var statu = res.authSetting;
    //             console.log(statu)
    //             if (!statu["scope.userLocation"]) {
    //               wx.showModal({
    //                 title: "是否使用小程序时授权 ！",
    //                 content: "需要获取您的地理位置，请确认授权，否则地图功能将无法使用",
    //                 success: function (tip) {
    //                   if (tip.confirm) {
    //                     wx.openSetting({
    //                       success: function (data) {
    //                         if (data.authSetting["scope.userLocation"] === true) {
    //                             console.log('  scope.userLocation ')
    //                         }
    //                       }
    //                     });
    //                   } else {
    //                      console.log('用户拒绝打开设置界面')
    //                   }
    //                 }
    //               });
    //             }}
    //         })
    //     }
    // })
  },
  _locationChangeFn2: function (res) {
    //获取实时的定位信息
    console.log('在景区内', res);
    let that = this;
    var nowlatitude = res.latitude;
    var nowlongitude = res.longitude;
    if (
      nowlatitude < utils.range_latmax &&
      nowlatitude > utils.range_latmin &&
      nowlongitude < utils.range_longmax &&
      nowlongitude > utils.range_longmin
    ) {
      ///在景区内
      //console.log('在景区内')
      //console.log(res)
    } else {
      ///不在景区内
      //console.log('不在景区内')
      //定回中心点
      //   that.mapCtx.moveToLocation( { latitude:   utils.latitude ,
      //      longitude:  utils.longitude})
      /*  wx.showToast({
                    title: '当前位置不在景区内\n',
                    icon: 'none',
                    duration: 1000
                })*/
    }

    let listdist = [];
    /* 
                            that.setData({
                            latitude: res.latitude,
                            longitude: res.longitude,
                            }) */

    //  //console.log('距离000', this.data.markers)
    this.data.markers.map(item => {
      item.latitude = item.lat;
      item.longitude = item.lng;
      let distanc = getDistance2(item.lat, item.lng, res.latitude, res.longitude);

      console.log(item.name, distanc);
      if (distanc < utils.mindistanc) {
        listdist.push({
          id: item.id,
          distanc,
          latitude: item.latitude,
          longitude: item.longitude,
          name: item.name,
          nameen: item.nameEn,
          photo: item.photo,
        });
      }
    });
    listdist.sort((a, b) => {
      return a.distanc - b.distanc;
    });
    //   console.log('listdist',listdist)
    let displayMarkers = [];
    if (listdist.length > 0) {
      listdist.forEach(function (element, index) {
        if (index < utils.maxdisplay) {
          if (index == 0) {
            that.mapCtx.moveToLocation({ latitude: element.latitude, longitude: element.longitude });
          }

          let m = {
            index: index,
            id: element.id,
            name: element.name,
            nameen: element.nameen,
            photo: element.photo,
            latitude: element.latitude,
            longitude: element.longitude,
            iconPath: utils.marker_location,
            distanc: element.distanc.toFixed(2),
            width: 30,
            height: 30,
            customCallout: {
              content: element.name,
              display: 'ALWAYS',
              padding: 2,
              bgColor: 'transparent',
              fontSize: 14,
              borderRadius: 4,
              borderColor: '#999999',
              padding: 6,
              bgColor: '#f00',
            },
          };
          //  console.log('listdist',m)
          displayMarkers.push(m);
        }

        // displayMarkers.push( {  id: 998,
        //     latitude: nowlatitude ,
        //     longitude: nowlongitude,
        //     width:20,
        //     height : 20,
        //     callout: {
        //         content: "我的位置",
        //         display: 'ALWAYS',
        //         padding: 2,
        //         color:'rgb(256,0,0)',
        //         bgColor:'transparent',
        //         anchorY:-2
        //     }})
      });
    }
    //console.log('displayMarkers',displayMarkers)
    this.setData({ customCalloutMarkerIds: displayMarkers });

    displayMarkers.push({
      id: 998,
      latitude: nowlatitude,
      longitude: nowlongitude,
      width: 30,
      height: 34,
      callout: {
        content: '我的位置',
        display: 'ALWAYS',
        padding: 2,
        color: 'rgb(256,0,0)',
        bgColor: 'transparent',
        anchorY: -2,
      },
    });
    this.setData({ marker: displayMarkers });
  },

  changeCategory: function (event) {
    wx.offLocationChange();
    this.setData({
      routersdetail: false,
      polyline: [],
      latitude: [],
      longitude: [],
      category: event.currentTarget.id,
      currentId: event.currentTarget.id,
    });
    // console.log(this.data.category)

    //console.log(event.currentTarget.id)

    let dataobject = this.data.markers.filter(x => x.channelId === this.data.category);

    this.setData({ currentlist: dataobject });

    let marker = [];

    if (dataobject && event.currentTarget.id != 99) {
      for (let i = 0; i < dataobject.length; i++) {
        let la = dataobject[i].lat;
        let lo = dataobject[i].lng;
        let name = dataobject[i].name;
        let m = {
          id: dataobject[i].id,
          latitude: la,
          longitude: lo,
          joinCluster: true,
          iconPath: utils.marker_location,
          width: 30,
          height: 30,
          callout: {
            content: ' ' + name + ' ',
            display: 'ALWAYS',
            padding: 3,
            color: '#4d321a',
            fontSize: 16,
            borderRadius: 5,
            //bgColor:'transparent',
            bgColor: '#fffbf3',
            borderWidth: 0,
            borderColor: '#4d321a',
          },
        };
        marker.push(m);
      }

      let that = this;

      marker.push(that.data.mylocationmarkers);

      this.setData({
        marker: marker,
      });

      var mapCtx = wx.createMapContext('map');
      // if (marker&&marker.length> 0 )
      mapCtx.includePoints({
        padding: [60, 20, 40, 40],
        points: marker,
      });
    }

    // 路线
    if (event.currentTarget.id == 99) {
      this.setData({
        scale: 16,
        currentlist: this.data.routers,
        marker: [this.data.mylocationmarkers],

        latitude: utils.latitude,
        longitude: utils.longitude,
      });
    }
  },

  clickback: function (event) {
    let begin = {
      type: 'tap',
      currentTarget: {
        id: this.data.category,
      },
    };
    this.changeCategory(begin);
  },
  clickdetail: function (event) {
    var _this = this;
    //console.log(event)
    let p1 = [];
    let pall = [];
    //console.log(event.currentTarget.dataset.polyline)

    pall = JSON.parse(event.currentTarget.dataset.polyline);
    pall.map(element => {
      p1.push({ latitude: element.lat, longitude: element.lng });
    });
    //   p1.push({ latitude: element.lat, longitude: element.lat.lng})

    //console.log( p1)
    _this.setData({
      latitude: p1[0].latitude,
      longitude: p1[0].longitude,
      scale: 15,
      polyline: [
        {
          latitude: p1[0].latitude,
          longitude: p1[0].longitude,
          points: p1,
          color: '#58c16c',
          width: 6,
          borderColor: '#2f693c',
          borderWidth: 1,
        },
      ],
    });
  },
  clickButtontest: function (event) {
    // console.log('clickButtontest',event)
  },
  click: function (event) {
    // console.log('1111111',event)

    var that = this;

    if (that.data.category != 99) {
      this.setData({
        routersdetail: false,
      });
    }

    if (that.data.category == 99 && !that.data.routersdetail) {
      this.clickdetail(event);

      //console.log(event.currentTarget.id)
      routerMarkers(event.currentTarget.id).then(res => {
        //console.log(res);
        this.setData({
          routersdetail: true,
        });

        let marker = [];
        let i = 0;
        let culist = res.map((item, index) => {
          item.thumb = filethumbpath(item.photo);
          item.photo = item.photo && filepath(item.photo);
          item.photoList = filepath(item.photoList);
          item.explaincn = item.explainCn && filepath(item.explainCn);
          item.explainen = item.explainEn && filepath(item.explainEn);
          //console.log(item);
          let m = {
            id: parseInt(index + 1),
            latitude: item.lat,
            longitude: item.lng,
            iconPath: 'https://3gimg.qq.com/lightmap/xcx/demoCenter/images/Marker1_Activated@3x.png',
            width: 30,
            height: 30,
            callout: {
              content: ' ' + item.name + ' ',
              display: 'ALWAYS',
              padding: 1,
            },
          };
          marker.push(m);
          //console.log(marker);

          return item;
        });

        this.setData({
          marker: marker,
          currentlist: culist,
        });
      });
      return;
    }

    var site = event.currentTarget.dataset;

    // console.log("site",site);
    wx.navigateTo({
      url: '../../pages/map/instruction/instruction', //页面路径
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
    /*   wx.showModal({
            title: site.name,
            content: site.desc,
            confirmText: "设为终点",
            cancelText: "设为起点",
            complete: (res) => {
                if (res.cancel) {
                    that.setData({
                        category_begin: that.data.category,
                        site_begin: event.currentTarget.id,
                    })
                    //console.log(that.data.category_begin)
                    //console.log(that.data.site_begin)
                }

                if (res.confirm) {
                    that.setData({
                        category_end: that.data.category,
                        site_end: event.currentTarget.id,
                    })
                    //console.log(that.data.category_end)
                    //console.log(that.data.site_end)
                }
            }
        }) */
  },

  clickButton: function (e) {
    //打印所有关于点击对象的信息
    this.setData({
      fullscreen: !this.data.fullscreen,
    });
  },

  //定位
  clicklocation: function (e) {
    //打印所有关于点击对象的信息

    let m = {
      id: e.currentTarget.dataset.id,
      latitude: e.currentTarget.dataset.lat,
      longitude: e.currentTarget.dataset.lng,
      iconPath: utils.marker_location,
      width: 30,
      height: 30,
      callout: {
        content: e.currentTarget.dataset.name,
        display: 'ALWAYS',
        padding: 1,
      },
    };

    this.setData({
      latitude: e.currentTarget.dataset.lat - 0.0032,
      scale: 17,
      longitude: e.currentTarget.dataset.lng,
      marker: [m],
    });

    let plugin = requirePlugin('routePlan');
    let key = '56SBZ-QGHKM-WYF6E-6KNXE-3HIY7-SGB6F'; //使用在腾讯位置服务申请的key
    let referer = '左步游'; //调用插件的app的名称
    let endPoint = JSON.stringify({
      //终点
      name: e.currentTarget.dataset.name,
      latitude: e.currentTarget.dataset.lat,
      longitude: e.currentTarget.dataset.lng,
    });

    ////使用微信内置地图查看标记点位置，并进行导航
    wx.openLocation({
      latitude: e.currentTarget.dataset.lat,
      longitude: e.currentTarget.dataset.lng,
    });

    // console.log(endPoint);

    // https://apis.map.qq.com/ws/direction/v1/walking?key=56SBZ-QGHKM-WYF6E-6KNXE-3HIY7-SGB6F&output=json&from=22.5037923152155%2C113.551915389888&to=22.501225%2C113.552078
    //
    //    let routerres ;

    //          wx.request({
    //            url: ' https://apis.map.qq.com/ws/direction/v1/walking?key=56SBZ-QGHKM-WYF6E-6KNXE-3HIY7-SGB6F&output=json&from=22.5037923152155%2C113.551915389888&to=22.501225%2C113.552078',
    //            header:{referer:'https://servicewechat.com/wxb0697333f9553ba9/devtools/page-frame.html'}
    //          ,success:(res =>{
    //             console.log(res)
    //             routerres= res;

    //                     }
    //               )
    //                });

    //  wx.cloud.init({
    //     Env: 'prod-0g3o69fcc7c9dde7'
    //  }
    //  const a = new wx.cloud.Cloud({
    //     resourceEnv : 'prod-0g3o69fcc7c9dde7',
    //     traceUser: true,
    //   })
    //     a.init()

    //   // 可以调用云开发 API 访问云资源了，如
    //   const resok =   a.callFunction({
    //     name: 'getWalk',
    //      data:
    //     {
    //         "queryOptions":{
    //             "start":{
    //                 "name":"我的位置",
    //                 "latitude":22.5037923152155,
    //                 "longitude":113.551915389888
    //             },
    //             "end":{
    //                 "name":"孙氏大宗祠",
    //                 "latitude":22.501225,
    //                 "longitude":113.552078
    //            },
    //            "walkingRoutes":routerres
    //       },
    //        "key":"56SBZ-QGHKM-WYF6E-6KNXE-3HIY7-SGB6F"
    //   },
    //   }).then(res => {
    //     console.log(res);
    //    }).catch(err => {
    //      console.log(err);
    //    })

    //    console.log(resok);
    //      wx.cloud.callFunction({
    //          // 要调用的云函数名称
    //          name: 'getWalk',
    //          // 传递给云函数的event参数
    //          data:
    //              {
    //                  "queryOptions":{
    //                      "start":{
    //                          "name":"我的位置",
    //                          "latitude":22.5037923152155,
    //                          "longitude":113.551915389888
    //                      },
    //                      "end":{
    //                          "name":"孙氏大宗祠",
    //                          "latitude":22.501225,
    //                          "longitude":113.552078
    //                     },
    //                     "walkingRoutes":routerres
    //                },
    //                 "key":"56SBZ-QGHKM-WYF6E-6KNXE-3HIY7-SGB6F"
    //            }

    //       }).then(res => {
    //        console.log(res);
    //       }).catch(err => {
    //         console.log(err);
    //       })
    //     //   console.log('111111111111111111111111111111');
    wx.navigateTo({
      url: 'plugin://routePlan/index?key=' + key + '&referer=' + referer + '&endPoint=' + endPoint + '&mode=walking',
      success: function (res) {
        console.log('2222222222222');
        console.log(res);
      },
    });
  },
  /*   routePlan: function () {
        //console.log(this.data.category_end)
        if (this.data.category_end != 0) {
            let plugin = requirePlugin('routePlan');
            let key = this.data.subKey //使用在腾讯位置服务申请的key
            let referer = this.data.miniprogram_name; //调用插件的app的名称
            //console.log(referer)
            let mode = 'walking'; //出行规划方式-步行

            var begin = ''
            let beginPoint = ''
            if (this.data.category_begin != 0 && this.data.site_begin != 0) {
                begin = this.data.sitedata[this.data.category_begin - 1].list[this.data.site_begin - 1]
                beginPoint = JSON.stringify({ //起点
                    name: begin.name,
                    latitude: begin.latitude,
                    longitude: begin.longitude
                });
            }

            var end = this.data.sitedata[this.data.category_end - 1].list[this.data.site_end - 1]
            let endPoint = JSON.stringify({ //终点
                name: end.name,
                latitude: end.latitude,
                longitude: end.longitude
            });
            if (beginPoint == endPoint) {
                wx.showToast({
                    title: '起点和终点不能相同哦',
                    icon: 'none',
                    duration: 2000
                })
            } else {
                wx.navigateTo({
                    url: 'plugin://routePlan/index?key=' + key + '&referer=' + referer + '&startPoint=' + beginPoint + '&endPoint=' + endPoint + '&mode=' + mode
                });
            }
        } else {
            wx.showToast({
                title: '请选择终点！',
                icon: 'none',
                duration: 2000
            })
        }
    },
 */
  markertap: function (event) {
    // console.log('markertap00',this.data.fullscreen)

    if (this.data.fullscreen) {
      return;
    }
    console.log('markertap', event);

    if (event.markerId == 0) {
      this.setData({
        category: this.data.default_category,
      });
      event.markerId = 1; // 默认地点是那个类别的第几个
    }

    this.setData({
      fullscreen: false,
      site: parseInt(event.markerId),
      category_tem: this.data.category,
    });

    this.toinstruction(event.markerId);
  },

  toinstruction(markerId) {
    let site = null;
    marker(markerId).then(res => {
      // console.log(res)
      site = res;
      site.photo = res.photo && filepath(res.photo);
      site.photoList = filepath(res.photoList);
      site.explaincn = res.explainCn && filepath(res.explainCn);
      site.explainen = res.explainEn && filepath(res.explainEn);
      site.desc = res.descCn;
      site.descen = res.descEn;
      site.nameen = res.nameEn;
      site.latitude = res.lat;
      site.longitude = res.lng;
      wx.navigateTo({
        url: '../../pages/map/instruction/instruction',
        success: function (res) {
          // 通过eventChannel向被打开页面传送数据
          res.eventChannel.emit('acceptDataFromOpenerPage', { data: site });
        },
      });
    });
  },
  clickzbhj: function (event) {
    //console.log(event)
    if (this.data.fullscreen) {
      return;
    }
    // console.log('clickzbhj',event)
    this.toinstruction(event.detail.markerId);
  },

  clickregionchange: function (event) {
    // console.log('clickregionchange',event)
    // console.log('clickregionchange',centerLocationevent.detail )
    //  console.log((event.detail.centerLocation.latitude - utils.range_latmin)*10000)
    //  console.log((event.detail.centerLocation.latitude - utils.range_latmax)*10000)
    //  console.log((event.detail.centerLocation.longitude - utils.range_longmin)*10000)
    //  console.log((event.detail.centerLocation.longitude - utils.range_longmax)*10000)
    if (event.detail.centerLocation && (event.detail.centerLocation.longitude - utils.range_longmax) * 10000 < -125) {
      // wx.showToast({
      //   title: '已到地图边界',
      //   duration:2000,
      //   icon:"none"
      // })
    }
  },

  myTouchStart(e) {
    // console.log('myTouchStart',e)
    // ---------------------记录滑动事件信息---------------------
    //开启滑动事件
    slipFlag = true;
    //记录触摸点的坐标信息
    startPoint = e.touches[0];
    //---------------------记录滑动事件信息end---------------------
  },

  myTouchMove(e) {
    // console.log('myTouchMove',e)
    // ----------------监听手势左右滑事件----------------
    if (startPoint.clientX - e.touches[e.touches.length - 1].clientX > 80 && slipFlag) {
      //   console.log("左滑事件");

      return;
    } else if (startPoint.clientX - e.touches[e.touches.length - 1].clientX < -10 && slipFlag) {
      //    console.log("右滑事件",startPoint.clientX - e.touches[e.touches.length - 1].clientX);

      //    wx.switchTab({
      //          url: '/pages/index/index'
      //        })
      //     slipFlag = false
      return;
    }
    // ----------------监听手势左右滑事件end----------------
  },
});
