// app.js
App({
  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || [];
    logs.unshift(Date.now());
    wx.setStorageSync('logs', logs);

    // 同步方式获取状态栏高度
    const systemInfo = wx.getSystemInfoSync();
    this.globalData.statusBarHeight = systemInfo.statusBarHeight;
    console.log(systemInfo.statusBarHeight); // 状态栏的高度，单位px
    // 登录
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
      },
    });
  },
  onHide() {
    wx.offLocationChange();
    wx.stopLocationUpdate();
  },

  globalData: {
    userInfo: null,
    filepath: 'api/file/download/',
    statusBarHeight: 0,
  },
});
