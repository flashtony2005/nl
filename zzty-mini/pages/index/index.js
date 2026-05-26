const pageHelper = require('../../utils/page_helper.js');
import { channels, markers, router, routers, hots, articlehots, filethumbpath, filethumb512path } from '../../api/api';
import utils from '../../utils/utils';
const { filepath, searchMarkers } = require('../../api/api');
import { markdownToPlainTextnopic, markdownToPlainText } from '../../utils/util';

Page({
  data: {
    searchinput: '',
    searchdata: [],
    danmuList: [{ text: '', color: '#ff0000', time: 1 }],
    videourl: utils.videourl,
    viderposterurl: utils.videourlpaper,
    routerdata: [],
    hotdata: [],
    articlehots: [],
    introduces: [],
    homepage: [],
    album: ['../../images/home/1.png', '../../images/home/2.png'],
    // 新增课程和赛事数据
    courseList: [
      { id: 1, name: '课程名称', desc: '简介内容简介内容', price: 699, thumb: '/images/home/course1.png' },
      { id: 2, name: '课程名称', desc: '简介内容简介内容', price: 699, thumb: '/images/home/course2.png' },
      { id: 3, name: '课程名称', desc: '简介内容简介内容', price: 699, thumb: '/images/home/course3.png' },
    ],
    eventList: [
      {
        id: 1,
        name: '2026年中山市真珠网球春季青少年网球公开赛',
        date: '2026-10-12',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
      {
        id: 2,
        name: '2026年中山市真珠网球春季青少年网球公开赛',
        date: '2026-10-12',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
    ],
    foodchannel: utils.foodchannleset,
    famouschannle: utils.famouschannleset,
    mustvisit: utils.mustvisitset,
    tabIndex: 0, // 默认选中第一个
    courseList1: [
      // 网球课
      {
        id: 1,
        name: '青少年网球启蒙课',
        desc: '适合6-12岁零基础',
        price: '299',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
      {
        id: 2,
        name: '成人网球进阶课',
        desc: '专业教练一对多',
        price: '399',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
    ],
    courseList2: [
      // 匹克球
      {
        id: 3,
        name: '匹克球体验课',
        desc: '轻松上手 趣味运动',
        price: '199',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
      {
        id: 4,
        name: '匹克球团建课',
        desc: '企业/团队专属',
        price: '599',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
    ],
    courseList3: [
      // 体能训练
      {
        id: 5,
        name: '少儿体能提升',
        desc: '增强体质 提高协调性',
        price: '269',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
      {
        id: 6,
        name: '成人综合体能',
        desc: '减脂塑形 提升体能',
        price: '339',
        thumb: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      },
    ],
    menuList: [
      { icon: '../../images/home/美味餐饮.png', text: '网球培训', url: '../course/index' },
      { icon: '../../images/home/美味餐饮.png', text: '匹克球培训', url: '../course/index' },
      { icon: '../../images/home/美味餐饮.png', text: '体能训练', url: '../course/index' },
      { icon: '../../images/home/美味餐饮.png', text: '农场研学', url: '../site/index' },
      { icon: '../../images/home/美味餐饮.png', text: '团建活动', url: '../site/index' },
      { icon: '../../images/home/美味餐饮.png', text: '找搭子', url: '../partner/index' },
      { icon: '../../images/home/美味餐饮.png', text: '体育用品', url: '../goods/detail' },
      { icon: '../../images/home/美味餐饮.png', text: '赛事活动', url: '../event/index' },
    ],
  },

  onLoad: async function (options) {
    // 保留原有的数据加载逻辑，你可以在这里调用接口替换courseList和eventList的模拟数据
    this.getrouter();
    this.gethots(utils.hotid);
    this.introduce(utils.introduceid);
    this.getarticlehots(utils.food);
    this.getmain(utils.mainpage);
  },

  getrouter() {
    routers().then(res => {
      this.setData({
        routerdata: res.map(item => item),
      });
    });
  },

  gethots(id) {
    hots(id).then(res => {
      this.setData({
        hotdata: res.map(item => {
          item.thumb = filethumbpath(item.photo);
          item.photo = filepath(item.photo);
          item.nameen = item.name_en;
          item.photoList = filepath(item.photoList);
          item.explaincn = filepath(item.explain_cn);
          item.explainen = filepath(item.explain_en);
          item.desc = item.desc_cn;
          item.descen = item.desc_en;
          item.latitude = item.lat;
          item.longitude = item.lng;
          return item;
        }),
      });
    });
  },

  introduce(id) {
    hots(id).then(res => {
      this.setData({
        introduces: res.map(item => {
          item.thumb = filethumbpath(item.photo);
          item.photo = filepath(item.photo);
          item.nameen = item.name_en;
          item.photoList = filepath(item.photoList);
          item.explaincn = filepath(item.explain_cn);
          item.explainen = filepath(item.explain_en);
          item.desc = item.desc_cn;
          item.descen = item.desc_en;
          item.latitude = item.lat;
          item.longitude = item.lng;
          return item;
        }),
      });
    });
  },

  getarticlehots(id) {
    articlehots(id).then(res => {
      this.setData({
        articlehots: res.map(item => {
          const realPath = (item.thumbnail || '').replace(/\\/g, '/');
          item.thumb = filethumbpath(realPath);
          return item;
        }),
      });
    });
  },

  getmain(id) {
    articlehots(id).then(res => {
      this.setData({
        album: res.map(item => {
          const thumb = item.thumbnail || '';
          const formatThumb = thumb.replace(/\\/g, '/');
          return filepath(formatThumb);
        }),
      });
    });
  },

  _loadList: async function () {
    // 原有的加载逻辑，保留即可
  },

  onShow: async function () {
    this._loadList();
  },

  onPullDownRefresh: async function () {
    await this._loadList();
    wx.stopPullDownRefresh();
  },

  url: function (e) {
    pageHelper.url(e, this);
  },
  // 页面跳转（通用方法）
  goPage(e) {
    let url = e.currentTarget.dataset.url;
    console.log('url:' + url);
    wx.reLaunch({
      url: url,
    });
  },
  // 新增跳转方法
  goCourseList() {
    wx.navigateTo({ url: '/pages/course/list' });
  },
  goCourseDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/course/detail?id=${id}` });
  },
  goEventList() {
    wx.navigateTo({ url: '/pages/event/list' });
  },
  goEventDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/event/detail?id=${id}` });
  },

  toMap: function (e) {
    wx.switchTab({
      url: e.currentTarget.dataset.url,
    });
  },

  toMapchange: function (e) {
    wx.setStorageSync('change', 'ok');
    wx.switchTab({
      url: e.currentTarget.dataset.url,
    });
  },

  search: function (event) {
    if (this.data.searchinput) {
      searchMarkers('1', this.data.searchinput).then(res => {
        if (res.length == 0) {
          wx.showToast({ title: '无景点数据', icon: 'error' });
          return;
        }
        this.setData({
          searchdata: res.map(item => {
            item.thumb = item.photo && filethumb512path(item.photo);
            item.photo = item.photo && filepath(item.photo);
            item.nameEn = item.name_en;
            item.photoList = item.photoList && filepath(item.photoList);
            item.explaincn = item.explain_cn && filepath(item.explain_cn);
            item.explainen = item.explain_en && filepath(item.explain_en);
            item.descCn = item.desc_cn;
            item.descnopic = markdownToPlainTextnopic(item.desc_cn);
            item.descEn = item.desc_en;
            item.latitude = item.lat;
            item.longitude = item.lng;
            return item;
          }),
        });
        const site = this.data.searchdata;
        wx.navigateTo({
          url: '../../pages/index/marker/markerlist?type=0',
          success: function (res) {
            res.eventChannel.emit('acceptDataFromOpenerPage', { data: site });
          },
        });
      });
    }
  },

  seachinput: function (event) {
    this.setData({ searchinput: event.detail.value });
  },

  click: function (event) {
    const site = event.currentTarget.dataset;
    wx.navigateTo({
      url: '../../pages/map/instruction/instruction?name=' + site.title,
      success: function (res) {
        res.eventChannel.emit('acceptDataFromOpenerPage', { data: site });
      },
    });
  },

  clickfood: function (event) {
    wx.navigateTo({
      url: '../article/artdetail?id=' + event.currentTarget.id + '&name=美食推荐',
    });
  },
  // Tab切换
  switchTab(e) {
    let index = e.currentTarget.dataset.index;
    this.setData({ tabIndex: index });
  },
});
