// pages/my/my.js
const pageHelper = require('../../utils/page_helper.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    avatarUrl: '../../images/tabbar/my_cur.png',
    avatarname: '',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {},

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

  land: function (e) {
    console.log(e);

    wx.login({
      success: res => {
        // ------ 获取凭证 ------
        var code = res.code;
        //  console.log(code)
        if (code) {
          // console.log('获取用户登录凭证：' + code);
          // ------ 发送凭证 ------
          wx.request({
            url:
              'https://api.weixin.qq.com/sns/jscode2session?appid=wxb0697333f9553ba9&secret=3242e4a9373a05ef96c4a6678b617bdb&js_code=' +
              code +
              '&grant_type=authorization_code',
            data: {},
            method: 'POST',
            header: {
              'content-type': 'application/json',
            },
            success: function (res) {
              console.log(res);

              if (res.statusCode == 200) {
                console.log('获取到的openid为：' + res.data.openid);
                // that.globalData.openid = res.data
                wx.setStorageSync('openid', res.data.openid);
                // console.log(res.data)
              } else {
                console.log(res.errMsg);
              }
            },
          });
        } else {
          console.log('获取用户登录失败：' + res.errMsg);
        }
      },
    });
  },
  url: function (e) {
    console.log(e);
    pageHelper.url(e, this);
  },
  gotolink: function (e) {
    console.log(e);
    let url = e.currentTarget.dataset.url;
    console.log(url);
    wx.navigateToMiniProgram({
      shortLink: url,
      success(res) {
        console.log(res);
        console.log('ok');
      },
    });
  },
  gotolink2: function (e) {
    console.log(e);
    let url = e.currentTarget.dataset.url;
    console.log(url);
    wx.navigateToMiniProgram({
      appId: 'wxe5f52902cf4de896',
      path: url,
      success(res) {
        console.log(res);
        console.log('ok');
      },
    });
  },
});
