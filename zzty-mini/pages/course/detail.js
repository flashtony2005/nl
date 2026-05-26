Page({
  data: {
    specIdx: 1, // 默认选中 10节课
    tabIdx: 0, // 默认 课程介绍
    // 价格列表 和规格一一对应
    priceArr: ['500元/1节课', '5000元/10节课(1h/节)', '9000元/20节课(1h/节)', '20000元/50节课(1h/节)'],
    priceText: '',
    // 课程数据
    courseData: {
      coverImg: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/zzaa/cdbe596c-d6b4-4b84-8d48-6d4aa3752618.jpg',
      title: '青少年网球启蒙私教课',
      tag: '私教课',
      age: '6-12岁 青少年',
      time: '每周六、周日 10:00-12:00',
      intro: '专业教练一对一教学，零基础可学，培养孩子运动兴趣与协调性，场地环境舒适，器材齐全。',
      notice: '上课请提前10分钟到场，穿运动服饰与运动鞋，禁止佩戴尖锐饰品。',
      siteList: [
        { idx: 1, name: '城东运动馆', addr: 'XX市XX区城东路88号', img: '/images/site1.png' },
        { idx: 2, name: '城西体育中心', addr: 'XX市XX区城西大道12号', img: '/images/site2.png' },
      ],
    },
  },

  onLoad(options) {
    // 接收首页传过来的课程id
    let id = options.id || '';
    console.log('课程ID：', id);
    // 初始化价格
    this.setData({
      priceText: this.data.priceArr[this.data.specIdx],
    });
  },

  // 切换规格
  changeSpec(e) {
    let idx = Number(e.currentTarget.dataset.index);
    this.setData({
      specIdx: idx,
      priceText: this.data.priceArr[idx],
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
      phoneNumber: '13800138000', // 替换成真实电话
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
