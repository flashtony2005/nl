import { getDict, zzabListApi, filethumbpath } from '../../api/api';
Page({
  /**
   * 页面的初始数据
   */
  data: {
    kcyylx: [],
    kclb: [],
    zzab02: '0',
    zzab03: '0',
    tabIndex: 0,
    subTabIndex: 0,
    list: [],
  },

  // 新增Tab切换方法
  switchTab(e) {
    console.log(e);
    this.setData({
      tabIndex: parseInt(e.currentTarget.dataset.index),
      zzab02: e.currentTarget.dataset.code,
      //subTabIndex: 0, // 切换一级Tab时，重置二级Tab
    });
    this.getList();
  },
  switchSubTab(e) {
    console.log(e);
    this.setData({
      subTabIndex: parseInt(e.currentTarget.dataset.index),
      zzab03: e.currentTarget.dataset.code,
    });
    this.getList();
  },
  // 页面跳转（通用方法）
  goCourseDetail(e) {
    let id = e.currentTarget.dataset.id;
    console.log('id:' + id);
    wx.navigateTo({
      url: '/pages/course/detail?id=' + id,
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    Promise.all([getDict('kcyylx'), getDict('kclb')])
      .then(([resYy, resLb]) => {
        console.log(resYy);
        console.log(resLb);
        this.setData({
          kcyylx: resYy || [],
          kclb: resLb || [],
          tabIndex: 0,
          subTabIndex: 0,
          zzab02: resYy ? resYy[0].code : '0',
          zzab03: resLb ? resLb[0].code : '0',
        });
        this.getList();
      })
      .catch(err => {
        console.log('字典加载异常', err);
        this.getList();
      });
  },
  getList() {
    zzabListApi(this.data.zzab02, this.data.zzab03).then(res => {
      if (res) {
        console.log(res);
        if (res && res.length > 0) {
          for (let i = 0; i < res.length; i++) {
            const realPath = (res[i].zzab11 || '').replace(/\\/g, '/');
            res[i].coverImg = filethumbpath(realPath);
          }
        }
        this.setData({ list: res });
      }
    });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let active = wx.getStorageSync('course_tab');
    if (active && active !== '') {
      const index = this.data.kcyylx.findIndex(item => item.code == active);
      this.setData({
        tabIndex: index,
        zzab02: active,
        //subTabIndex: 0, // 切换一级Tab时，重置二级Tab
      });
      this.getList();
      wx.removeStorageSync('course_tab'); //用完删除，防止缓存遗留
    }
  },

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
});
