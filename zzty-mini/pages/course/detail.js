import { zzabApi, filethumbpath } from '../../api/api';

Page({
  data: {
    specIdx: 0, // 默认选中 10节课
    tabIdx: 0, // 默认 课程介绍
    priceText: '',
    // 课程数据
    zzab: {},
  },

  onLoad(options) {
    // 接收首页传过来的课程id
    let id = options.id || '';
    console.log('课程ID：', id);
    zzabApi(id).then(res => {
      if (res) {
        if (res.zzab && res.zzab.zzab11) {
          const realPath = (res.zzab.zzab11 || '').replace(/\\/g, '/');
          res.zzab.coverImg = filethumbpath(realPath);
        }
        if (res.zzahMapList && res.zzahMapList.length > 0) {
          for (let i = 0; i < res.zzahMapList.length; i++) {
            const realPath = (res.zzahMapList[i].zzah11 || '').replace(/\\/g, '/');
            res.zzahMapList[i].coverImg = filethumbpath(realPath);
          }
        }
        this.setData({
          zzab: res.zzab,
          specList: res.specList,
          zzahList: res.zzahMapList,
          priceText: res.specList[0] ? res.specList[0].zzabSpec08 : '',
        });
      }
    });
  },

  // 切换规格
  changeSpec(e) {
    let idx = Number(e.currentTarget.dataset.index);
    this.setData({
      specIdx: idx,
      priceText: this.data.specList[idx].zzabSpec08,
    });
  },

  // 切换顶部标签
  changeTab(e) {
    let idx = Number(e.currentTarget.dataset.index);
    this.setData({ tabIdx: idx });
  },

  // 联系我们
  contact() {
    wx.makePhoneCall({
      phoneNumber: this.data.zzab.zzab08, // 替换成真实电话
    });
  },

  // 立即咨询
  buy() {
    wx.showToast({
      title: '已提交咨询',
      icon: 'none',
    });
  },
});
