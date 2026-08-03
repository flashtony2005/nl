// app.js
App({
  onLaunch() {
    this.checkUpdate();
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
  // 版本更新检测
  checkUpdate() {
    // 兼容低基础库版本
    if (!wx.canIUse('getUpdateManager')) {
      return;
    }
    const updateManager = wx.getUpdateManager();

    // 1. 请求后台检查有无新版本
    updateManager.onCheckForUpdate(res => {
      console.log('是否有新版本：', res.hasUpdate);
    });

    // 2. 新版本包下载完成
    updateManager.onUpdateReady(() => {
      wx.showModal({
        title: '更新提示',
        content: '新版本已就绪，重启小程序生效',
        confirmText: '立即重启',
        cancelText: '稍后再说',
        success: res => {
          if (res.confirm) {
            // 重启并加载新版本
            updateManager.applyUpdate();
          }
        },
      });
    });

    // 3. 下载失败（网络异常等）
    updateManager.onUpdateFailed(() => {
      wx.showToast({
        title: '更新失败，请稍后重试',
        icon: 'none',
      });
    });
  },
  globalData: {
    userInfo: null,
    filepath: 'api/file/download/',
    statusBarHeight: 0,
  },
});
