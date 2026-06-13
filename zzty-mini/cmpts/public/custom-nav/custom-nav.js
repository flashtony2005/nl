Component({
  properties: {
    title: String, // 页面标题
    showBack: { type: Boolean, value: true }, // 是否显示返回按钮
    logoSrc: { type: String, value: '' }, // logo图片地址
    logoName: { type: String, value: '' }, // logo配套文字
  },
  data: {
    statusBarHeight: 0, // 状态栏高度
    navHeight: 0, // 导航栏内容高度
  },
  attached() {
    const sys = wx.getSystemInfoSync();
    const capsule = wx.getMenuButtonBoundingClientRect();
    // 计算导航栏高度，和原生胶囊垂直对齐
    const statusBarHeight = sys.statusBarHeight;
    const navHeight = capsule.height + (capsule.top - statusBarHeight) * 2;
    this.setData({ statusBarHeight, navHeight });
  },
  methods: {
    // 返回上一页
    handleBack() {
      wx.navigateBack({ delta: 1 });
    },
  },
});
