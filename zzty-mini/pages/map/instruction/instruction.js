// pages/map/instruction/instruction.js
var utils = require('../../../utils/utils.js');

var util = require('../../../utils/util.js');

var MarkdownIt = require('../../../utils/markdown-it.min');
const { baseURL, exUrl, download } = require('../../../config/config');

let InnerAudioContext = wx.createInnerAudioContext({});

Page({
  /**
   * 页面的初始数据
   */
  data: {
    marker: '',

    src: '1',
    iscn: true,
    isPlaying: false,
    playurl: 'null',
    // 播放完成
    playFinish: false,
    // 是否快进
    isSeek: false,
    // 当前时间
    currentTime: 0,
    currentTimeDate: 0,
    // 总时长
    totalTime: 0.0,
    totalTimeDate: 0,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    options.name &&
      wx.setNavigationBarTitle({
        title: options.name,
      });

    InnerAudioContext = wx.createInnerAudioContext({});
    var that = this;
    const eventChannel = that.getOpenerEventChannel();
    var md = new MarkdownIt();

    // 监听acceptDataFromOpenerPage事件，获取上一页面通过eventChannel传送到当前页面的数据
    eventChannel.on('acceptDataFromOpenerPage', function (data) {
      // console.log(data.data)

      data.data.descen = util.formatRichText(
        md.render(util.formatRichText(data.data.descen || '')).replace('/api/file/download', baseURL + download)
      );
      data.data.desc = util.formatRichText(
        md.render(util.formatRichText(data.data.desc || '')).replace('/api/file/download', baseURL + download)
      );
      // console.log(data.data)

      that.setData({ marker: data.data });
      //console.log('........data...........')
    });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    this.mapCtx = wx.createMapContext('map');
    InnerAudioContext = wx.createInnerAudioContext({});

    if (this.data.iscn) {
      InnerAudioContext.src = this.data.marker.explaincn;

      this.data.src = this.data.marker.explaincn;

      this.setData({ src: this.data.marker.explaincn });
    } else {
      InnerAudioContext.src = this.data.marker.explainen;
    }

    InnerAudioContext.onCanplay(() => {
      // 必须。可以当做是初始化时长
      this.setData({
        totalTime: InnerAudioContext.duration.toFixed(2),
      });
      // 必须。不然也获取不到时长
      let intervalID = setTimeout(() => {
        //console.log('0000000000000000',InnerAudioContext.duration); // 401.475918
        this.setData({
          totalTime: InnerAudioContext.duration.toFixed(2),
        });
        if (InnerAudioContext.duration !== 0) {
          //console.log(InnerAudioContext.duration,'测试')
          clearInterval(intervalID);
        }
      }, 500);
    });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {},
  onUnload() {
    InnerAudioContext.destroy();
  },
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},

  /**
   * 用户点击右上角分享到朋友圈
   */
  onShareTimeline: function (res) {},

  playClick: function (e) {
    var that = this;

    //console.log(this.data.marker.explaincn );

    if (that.data.iscn) {
      InnerAudioContext.src = that.data.marker.explaincn;
    } else {
      InnerAudioContext.src = that.data.marker.explainen;
    }

    if (that.data.isPlaying) {
      InnerAudioContext.pause();
    } else {
      InnerAudioContext.play();
    }
    that.setData({ isPlaying: !that.data.isPlaying });

    // 播放进度

    InnerAudioContext.onWaiting(function () {});

    InnerAudioContext.offWaiting(function () {});

    InnerAudioContext.onTimeUpdate(function () {
      var dur = InnerAudioContext.duration.toFixed(2);
      var cur = InnerAudioContext.currentTime.toFixed(2);
      if (cur != 0) {
        that.setData({
          currentTime: cur,
          totalTime: dur,
        });
      }
    });
    // 暂停
    InnerAudioContext.onPause(function () {
      that.setData({
        isPlaying: false,
      });
      //console.log('onPause已暂停')
    });

    // 停止
    InnerAudioContext.onStop(function () {
      that.setData({
        isPlaying: false,
      });
    });
    InnerAudioContext.onEnded(function () {
      that.setData({
        currentTime: that.data.totalTime,
      });
    });
  },

  clickcnen: function (event) {
    InnerAudioContext.stop();
    this.setData({
      iscn: !this.data.iscn,
      isPlaying: false,
    });
  },

  clicklocation: function (event) {
    //console.log(event);
    wx.stopLocationUpdate();
    //console.log(this.mapCtx)
    this.mapCtx.openMapApp({
      latitude: this.data.marker.lat,
      longitude: this.data.marker.lng,
      destination: this.data.marker.name,
      success: () => {
        //console.log('导航触发成功');
      },
      fail: () => {
        //console.log('导航触发失败');
      },
    });

    /*  //console.log(event)
 

      const innerAudioContext2 = wx.createInnerAudioContext()
      innerAudioContext2.autoplay = true
      innerAudioContext2.src = 'https://zb.infosys-cn.com/file/api/download/Upload/Music/20210929/b88d4fbe372b5288a9f5e42efef50bfa.mp3'
      innerAudioContext2.onPlay(() => {
        //console.log('开始播放')
      })
      innerAudioContext2.onError((res) => {
        //console.log(res.errMsg)
        //console.log(res.errCode)
      })
 
      innerAudioContext2.onTimeUpdate(function() {
  
        //console.log('onTimeUpdate开始')
        //console.log(innerAudioContext2)
       
        var dur = innerAudioContext2.duration.toFixed(2)
        var cur = innerAudioContext2.currentTime.toFixed(2)
        //console.log(dur)
        //console.log(cur) 

    })*/
  },
});
