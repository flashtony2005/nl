// pages/my/my.js
const session = require('../../../../utils/session');
const { list, homeSlotsByType, refId } = require('../../../../api/api');

Page({
  data: {
    avatarUrl: '/images/tabbar/my_cur.png',
    user: null,
    logging: false,
    companyId: '', // 「关于我们」跳企业简介用，避免写死 id=1
  },

  onLoad() {
    // 企业简介只有一条，取它的真实 id；取不到就不跳（而不是跳到 404）
    list('company', { limit: 1 })
      .then(rows => {
        const first = (rows || [])[0];
        if (first) this.setData({ companyId: refId(first) });
      })
      .catch(() => {});
  },

  onShow() {
    const cached = session.getUser();
    if (cached) this.applyUser(cached);
    // 有令牌时静默校验一次：过期/被停用会自动清掉本地登录态
    session.refreshUser().then(user => {
      if (user) this.applyUser(user);
      else if (!session.getToken()) this.applyUser(null);
    });
  },

  applyUser(user) {
    this.setData({
      user: user || null,
      avatarUrl: (user && user.avatar) || '/images/tabbar/my_cur.png',
    });
  },

  /**
   * 微信登录。
   *
   * 旧实现：客户端直接请求 api.weixin.qq.com/sns/jscode2session，
   * 并把 AppSecret 硬编码在这个文件里 —— 代码包可被下载反编译，等于公开凭据。
   * 现在只把 wx.login 的一次性 code 交给自己的后端，密钥留在服务端。
   */
  land() {
    if (this.data.logging) return;
    if (this.data.user) return; // 已登录不重复走流程
    this.setData({ logging: true });
    session
      .ensureLogin()
      .then(user => {
        this.applyUser(user);
        wx.showToast({ title: '登录成功', icon: 'success' });
      })
      .catch(err => {
        wx.showToast({ title: (err && err.message) || '登录失败', icon: 'none' });
      })
      .then(() => this.setData({ logging: false }));
  },

  /** tabBar 页面只能用 switchTab */
  goTab(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) return;
    wx.switchTab({ url });
  },

  goPage(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) return;
    wx.navigateTo({ url });
  },

  goCompany() {
    if (!this.data.companyId) {
      wx.showToast({ title: '企业信息暂未配置', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: `/pages/company/detail?id=${this.data.companyId}` });
  },

  /** 预约咨询电话：首页展示位 slotType=10 的跳转链接里存的就是号码 */
  callPhone() {
    homeSlotsByType('10')
      .then(rows => {
        const phone = ((rows || [])[0] || {}).link;
        if (!phone) {
          wx.showToast({ title: '暂未配置咨询电话', icon: 'none' });
          return;
        }
        wx.makePhoneCall({ phoneNumber: phone });
      })
      .catch(() => wx.showToast({ title: '获取电话失败', icon: 'none' }));
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      content: '退出后需要重新授权才能查看预约记录',
      success: res => {
        if (!res.confirm) return;
        session.clear();
        this.applyUser(null);
        wx.showToast({ title: '已退出', icon: 'success' });
      },
    });
  },
});
