import { events, filethumbpath, refId, img } from '../../../api/api';

Page({
  data: {
    list: [],
    kw: '',
  },

  onLoad() {
    this.getList();
  },

  getList() {
    events({ kw: this.data.kw })
      .then(rows => {
        const now = Date.now();
        this.setData({
          list: (rows || []).map(item => {
            // 白名单：只留卡片模板用到的字段，不再把 content 富文本带进 setData
            const card = {
              _articleId: item._articleId,
              title: item.title,
              address: item.address || '',
              coverImg: img(item.cover),
              refId: refId(item),
            };
            // startAt / endAt 是 `YYYY-MM-DD`，结束日按当天 23:59:59 算
            const startTime = item.startAt ? new Date(item.startAt).getTime() : 0;
            const endDate = item.endAt ? new Date(item.endAt) : null;
            const endTime = endDate ? endDate.setHours(23, 59, 59, 999) : 0;
            if (!startTime) {
              card.statusText = '待定';
              card.statusClass = 'status-report';
            } else if (now < startTime) {
              card.statusText = '未开始';
              card.statusClass = 'status-report';
            } else if (now <= endTime) {
              card.statusText = '进行中';
              card.statusClass = 'status-ing';
            } else {
              card.statusText = '已结束';
              card.statusClass = 'status-end';
            }
            return card;
          }),
        });
      })
      .catch(err => {
        console.error('赛事列表加载失败', err);
        this.setData({ list: [] });
      });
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

  goEventDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pkg/pages/event/detail?id=${id}` });
  },

  onShareAppMessage() {},
});
