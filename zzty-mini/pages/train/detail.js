Page({
  data: {
    tabIdx: 1, // 默认选中「收费标准」
    siteData: {
      cover: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/zzaa/cdbe596c-d6b4-4b84-8d48-6d4aa3752618.jpg',
      title: '场地标题标题标题',
      address: '中山市东区中山市东区中山市东区',
      desc: '内容内容内容内容内容内容',
      openTime: '每日08:00 ~ 22:00',
      intro: '场地介绍的详细文字内容...',
      feeInfo: '收费标准：\n- 工作日：XXX元/小时\n- 周末/节假日：XXX元/小时',
      notice: '注意事项：\n1. 提前预约\n2. 遵守场地规则',
      price: 300.0,
      time: '3-6小时',
      number: '10-30人',
    },
  },

  onLoad(options) {
    const id = options.id;
    console.log('场地ID：', id);
  },

  // 切换标签
  switchTab(e) {
    const idx = Number(e.currentTarget.dataset.index);
    this.setData({ tabIdx: idx });
  },

  // 导航
  goNav() {
    wx.showToast({ title: '导航功能', icon: 'none' });
  },

  // 联系我们
  contact() {
    wx.makePhoneCall({
      phoneNumber: '13800138000',
    });
  },

  // 预约场地
  bookSite() {
    wx.showToast({ title: '预约提交成功', icon: 'success' });
  },
});
