Page({
  data: {
    detail: {
      title: '标题标题',
      desc: '发起人填写的简短介绍（三行左右）发起人填写的简短介绍（三行左右）发起人填写的简短介绍（三行左右）',
      place: '场地名称场地名称',
      time: '2026.10.11 10:00-12:00',
      person: '3~4人',
      type: '网球',
      level: '1',
      notice: '内容：文字介绍或贴图',
    },
  },

  onLoad(options) {
    const id = options.id;
    console.log('搭子ID：', id);
  },

  contact() {
    wx.makePhoneCall({
      phoneNumber: '13800138000',
    });
  },
});
