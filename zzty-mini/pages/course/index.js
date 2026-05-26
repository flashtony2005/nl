// pages/course/index.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 原有数据保留，新增以下内容
    tabIndex: 0,
    subTabIndex: 0,
    courseList1: [
      {
        id: 1,
        name: '课程名称',
        desc: '简介内容简介内容',
        price: '699',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
      {
        id: 2,
        name: '课程名称',
        desc: '简介内容简介内容',
        price: '699',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
      {
        id: 3,
        name: '课程名称',
        desc: '简介内容简介内容',
        price: '699',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
    ],
    courseList2: [
      {
        id: 4,
        name: '课程名称',
        desc: '简介内容简介内容',
        price: '699',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
    ],
    courseList3: [
      {
        id: 5,
        name: '课程名称',
        desc: '简介内容简介内容',
        price: '699',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
    ],
  },

  // 新增Tab切换方法
  switchTab(e) {
    this.setData({
      tabIndex: parseInt(e.currentTarget.dataset.index),
      subTabIndex: 0, // 切换一级Tab时，重置二级Tab
    });
  },
  switchSubTab(e) {
    this.setData({
      subTabIndex: parseInt(e.currentTarget.dataset.index),
    });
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
});
