Page({
  data: {
    tabIndex: 0, // 默认选中「网球」
    partnerList: [
      {
        id: 1,
        img: '/images/partner1.png',
        title: '标题标题标题',
        desc: '简介内容简介内容简介内容简介内容简介内容简介内容简介内容简介内容......',
        location: '场地名称场地名称',
      },
      {
        id: 2,
        img: '/images/partner2.png',
        title: '标题标题标题',
        desc: '简介内容简介内容简介内容简介内容简介内容简介内容简介内容简介内容......',
        location: '场地名称场地名称',
      },
      {
        id: 3,
        img: '/images/partner3.png',
        title: '标题标题标题',
        desc: '简介内容简介内容简介内容简介内容简介内容简介内容简介内容简介内容......',
        location: '场地名称场地名称',
      },
      {
        id: 4,
        img: '/images/partner4.png',
        title: '标题标题标题',
        desc: '简介内容简介内容简介内容简介内容简介内容简介内容简介内容简介内容......',
        location: '场地名称场地名称',
      },
    ],
  },

  // 切换Tab
  switchTab(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ tabIndex: index });
    // 这里可以根据 index 加载不同分类的数据
    console.log('当前选中分类：', index);
  },

  // 跳转到搭子详情
  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/partner/detail?id=${id}` });
  },
});
