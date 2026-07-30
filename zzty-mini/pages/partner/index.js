import { zzaaListApi, zzaeListApi, filethumbpath } from '../../api/api';
import { bd09ToGCJ02 } from '../../utils/util';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
Page({
  data: {
    tabIndex: 0, // 默认选中「网球」
    tabCode: '01',
    tabList: [
      { code: '01', text: '网球' },
      { code: '02', text: '匹克球' },
      { code: '03', text: '体能训练' },
      { code: '99', text: '其他' },
    ],
    select_line: baseURL + 'content/images/line.png',
    zzae03: '',
    phone: '',
    list: [],
  },
  onLoad() {
    this.getList();
    this.getZzaaList('10');
  },
  getList() {
    zzaeListApi(0, this.data.tabCode, this.data.zzae03).then(res => {
      if (res) {
        console.log(res);
        if (res && res.length > 0) {
          for (let i = 0; i < res.length; i++) {
            const realPath = (res[i].zzae12 || '').replace(/\\/g, '/');
            res[i].coverImg = filethumbpath(realPath);
          }
        }
        this.setData({ list: res });
      }
    });
  },
  getZzaaList(zzaa03) {
    zzaaListApi(10, zzaa03).then(res => {
      if (res && res.length > 0) {
        this.setData({ phone: res[0].zzaa07 });
      }
    });
  },
  // 搜索输入
  onSearchInput(e) {
    console.log('搜索关键词：', e.detail.value);
    this.setData({ zzae03: e.detail.value });
  },

  // 清空搜索
  clearSearch() {
    this.setData({
      zzae03: '',
      // list: [] // 如果你想清空时清空列表，打开这句
    });
  },
  // 执行搜索
  doSearch() {
    this.getList();
  },
  // 切换Tab
  switchTab(e) {
    const index = e.currentTarget.dataset.index;
    const code = e.currentTarget.dataset.code;
    this.setData({ tabIndex: index, tabCode: code });
    // 这里可以根据 index 加载不同分类的数据
    console.log('当前选中分类：', index);
    this.getList();
  },

  // 跳转到搭子详情
  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/partner/detail?id=${id}` });
  },

  // 导航
  goNav(e) {
    var item = e.currentTarget.dataset.item;
    const obj = bd09ToGCJ02(item.zzae06, item.zzae05);
    wx.openLocation({
      latitude: obj.lat, // 纬度
      longitude: obj.lng,
      scale: 18, // 地图缩放级别，范围5-18，默认为18
      name: item.zzae07, // 位置名
      address: item.zzae07, // 地址的详细说明
    });
  },
  contact() {
    wx.makePhoneCall({
      phoneNumber: this.data.phone,
    });
  },
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
});
