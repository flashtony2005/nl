Page({
  data: {
    eventList: [
      {
        id: 1,
        img: '/images/event1.png',
        title: '赛事名称赛事名称',
        address: '中山市东区################',
        status: '进行中',
      },
      {
        id: 2,
        img: '/images/event2.png',
        title: '赛事名称赛事名称',
        address: '中山市东区################',
        status: '已结束',
      },
    ],
  },

  onLoad(options) {},

  // 搜索输入
  onSearchInput(e) {
    console.log('搜索关键词：', e.detail.value);
  },

  // 执行搜索
  doSearch() {
    wx.showToast({ title: '搜索功能', icon: 'none' });
  },

  // 跳转到赛事详情
  goEventDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/event/detail?id=${id}` });
  },
});
