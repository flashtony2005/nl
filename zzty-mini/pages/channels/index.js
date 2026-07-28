import { getDict, zzakListApi, filethumbpath } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
Page({
  /**
   * 页面的初始数据
   */
  data: {
    kcyylx: [],
    zzak02: '0',
    zzak06: '',
    tabIndex: 0,
    list: [],
    select_line: baseURL + 'content/images/line.png',
  },

  // 搜索输入
  onSearchInput(e) {
    console.log('搜索关键词：', e.detail.value);
    this.setData({ zzak06: e.detail.value });
  },

  // 清空搜索
  clearSearch() {
    this.setData({
      zzak06: '',
      // list: [] // 如果你想清空时清空列表，打开这句
    });
  },
  // 执行搜索
  doSearch() {
    this.getList();
  },
  // 新增Tab切换方法
  switchTab(e) {
    this.setData({
      tabIndex: parseInt(e.currentTarget.dataset.index),
      zzak02: e.currentTarget.dataset.code,
    });
    this.getList();
  },
  // 页面跳转（通用方法）
  goCourseDetail(e) {
    let id = e.currentTarget.dataset.id;
    // console.log('id:' + id);
    wx.navigateTo({
      url: '/pages/channels/detail?id=' + id,
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    Promise.all([getDict('jxlx')])
      .then(([resYy]) => {
        this.setData({
          kcyylx: resYy || [],
          tabIndex: 0,
          zzak02: resYy ? resYy[0].code : '0',
        });
        this.getList();
      })
      .catch(err => {
        console.log('字典加载异常', err);
        this.getList();
      });
  },
  getList() {
    zzakListApi(this.data.zzak02, this.data.zzak06).then(res => {
      if (res) {
        if (res && res.length > 0) {
          for (let i = 0; i < res.length; i++) {
            const realPath = (res[i].zzak05 || '').replace(/\\/g, '/');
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
        zzak02: active,
      });
      this.getList();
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
