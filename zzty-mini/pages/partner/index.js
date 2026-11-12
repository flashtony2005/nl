import { categoriesOf, buddies, homeSlotsByType, filethumbpath, refId } from '../../api/api';
import { plainText } from '../../utils/dto';
const { baseURL } = require('../../config/config');

Page({
  data: {
    tabIndex: 0,
    tabCode: '',
    tabList: [],
    kw: '',
    phone: '',
    list: [],
    select_line: baseURL + 'content/images/line.png',
  },

  onLoad() {
    // 运动类型来自分类维度 ydlx（原字段 zzae02）
    categoriesOf('ydlx')
      .then(tabList => {
        this.setData({
          tabList: tabList || [],
          tabIndex: 0,
          tabCode: tabList && tabList[0] ? tabList[0].code : '',
        });
        this.getList();
      })
      .catch(err => {
        console.log('运动类型加载异常', err);
        this.getList();
      });
    this.getPhone();
  },

  getList() {
    buddies({ sportType: this.data.tabCode, kw: this.data.kw })
      .then(rows => {
        this.setData({
          // 白名单：模板 + goNav(data-item) 需要的字段；content 只取纯文本摘要，
          // 不整包带进 setData
          list: (rows || []).map(item => ({
            _articleId: item._articleId,
            title: item.title,
            address: item.address || '',
            validCoord: item.validCoord,
            lat: item.lat,
            lng: item.lng,
            coverImg: filethumbpath(item.cover),
            refId: refId(item),
            brief: plainText(item.summary || item.content, 60),
          })),
        });
      })
      .catch(err => {
        console.error('找搭子列表加载失败', err);
        this.setData({ list: [] });
      });
  },

  /** 搭子联系电话：首页展示位 slotType=10 的跳转链接里存的就是号码 */
  getPhone() {
    homeSlotsByType('10')
      .then(rows => {
        const first = (rows || [])[0];
        if (first && first.link) this.setData({ phone: first.link });
      })
      .catch(() => {});
  },

  onSearchInput(e) {
    this.setData({ kw: e.detail.value });
  },

  clearSearch() {
    this.setData({ kw: '' });
  },

  doSearch() {
    this.getList();
  },

  switchTab(e) {
    const index = parseInt(e.currentTarget.dataset.index);
    const code = e.currentTarget.dataset.code;
    this.setData({ tabIndex: index, tabCode: code });
    this.getList();
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/partner/detail?id=${id}` });
  },

  goNav(e) {
    const item = e.currentTarget.dataset.item;
    if (!item || !item.validCoord) {
      wx.showToast({ title: '暂无有效坐标', icon: 'none' });
      return;
    }
    wx.openLocation({
      latitude: item.lat,
      longitude: item.lng,
      scale: 18,
      name: item.address || item.title || '',
      address: item.address || '',
    });
  },

  contact() {
    if (!this.data.phone) {
      wx.showToast({ title: '暂无联系电话', icon: 'none' });
      return;
    }
    wx.makePhoneCall({ phoneNumber: this.data.phone });
  },

  onShareAppMessage() {},
});
