import { getDict, zzagListApi, filethumb512path } from '../../api/api';
Page({
  data: {
    list: [],
    zzag02: '',
  },

  onLoad(options) {
    this.getList();
  },

  getList() {
    zzagListApi(0, this.data.zzag02).then(res => {
      if (res) {
        console.log(res);
        if (res && res.length > 0) {
          const now = new Date().getTime();
          for (let i = 0; i < res.length; i++) {
            const realPath = (res[i].zzag11 || '').replace(/\\/g, '/');
            res[i].coverImg = filethumb512path(realPath);
            const startTime = new Date(res[i].zzag06).getTime();
            const endDate = new Date(res[i].zzag07);
            endDate.setHours(23, 59, 59, 999);
            const endTime = endDate.getTime();
            if (now < startTime) {
              res[i].statusText = '未开始';
              res[i].statusClass = 'status-report';
            } else if (now >= startTime && now <= endTime) {
              res[i].statusText = '进行中';
              res[i].statusClass = 'status-ing';
            } else {
              res[i].statusText = '已结束';
              res[i].statusClass = 'status-end';
            }
          }
        }
        this.setData({ list: res });
      }
    });
  },
  // 搜索输入
  onSearchInput(e) {
    console.log('搜索关键词：', e.detail.value);
    this.setData({ zzag02: e.detail.value });
  },

  // 清空搜索
  clearSearch() {
    this.setData({
      zzag02: '',
      // list: [] // 如果你想清空时清空列表，打开这句
    });
  },
  // 执行搜索
  doSearch() {
    this.getList();
  },

  // 跳转到赛事详情
  goEventDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/event/detail?id=${id}` });
  },
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
});
