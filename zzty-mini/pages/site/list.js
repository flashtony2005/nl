import { getDict, zzahListApi, filethumb512path, filethumbpath } from '../../api/api';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
Page({
  data: {
    tabIndex: 0,
    tabCode: '01',
    list: [],
    zzah02: '',
    categoryList: [],
    select_line: baseURL + 'content/images/line.png',
    now_right_0: baseURL + 'content/images/now_right_0.png',
  },

  onLoad(options) {
    Promise.all([getDict('xcx_cdyylx')])
      .then(([resYy]) => {
        this.setData({
          categoryList: resYy || [],
          tabIndex: 0,
          tabCode: resYy ? resYy[0].code : '01',
        });
        this.getList();
      })
      .catch(err => {
        console.log('字典加载异常', err);
        this.getList();
      });
  },
  getList() {
    zzahListApi(0, this.data.tabCode, this.data.zzah02).then(res => {
      if (res) {
        console.log(res);
        if (res && res.length > 0) {
          for (let i = 0; i < res.length; i++) {
            const realPath = (res[i].img || '').replace(/\\/g, '/');
            res[i].coverImg = filethumb512path(realPath);
          }
        }
        this.setData({ list: res });
      }
    });
  },
  // 搜索输入
  onSearchInput(e) {
    console.log('搜索关键词：', e.detail.value);
    this.setData({ zzah02: e.detail.value });
  },

  // 清空搜索
  clearSearch() {
    this.setData({
      zzah02: '',
      // list: [] // 如果你想清空时清空列表，打开这句
    });
  },
  // 执行搜索
  doSearch() {
    this.setData({
      tabIndex: '-1',
      tabCode: '00',
    });
    this.getList();
  },

  // 选择分类
  switchTab(e) {
    const index = e.currentTarget.dataset.index;
    const code = e.currentTarget.dataset.code;
    console.log('index', index + ',' + code);
    this.setData({
      tabIndex: parseInt(index),
      tabCode: code,
    });
    this.getList();
  },

  // 跳转到场地详情
  goSiteDetail(e) {
    const url = e.currentTarget.dataset.url;
    const id = e.currentTarget.dataset.id;
    console.log(url + ',' + id);
    wx.navigateTo({ url: `${url}?id=${id}` });
  },
  onShow() {
    let active = wx.getStorageSync('site_tab');
    if (active && active !== '') {
      const index = this.data.categoryList.findIndex(item => item.code == active);
      this.setData({
        tabIndex: index,
        tabCode: active,
      });
      this.getList();
      wx.removeStorageSync('site_tab'); //用完删除，防止缓存遗留
    }
  },
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
});
