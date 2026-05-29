const pageHelper = require('../../utils/page_helper.js');
import {
  channels,
  markers,
  router,
  routers,
  hots,
  articlehots,
  zzagListApi,
  zzabListApi,
  hotCourseApi,
  filethumbpath,
  filethumb512path,
} from '../../api/api';
import utils from '../../utils/utils';
const { filepath, searchMarkers } = require('../../api/api');
import { markdownToPlainTextnopic, markdownToPlainText } from '../../utils/util';

Page({
  data: {
    searchinput: '',
    searchdata: [],
    danmuList: [{ text: '', color: '#ff0000', time: 1 }],
    video_url: utils.video_url,
    viderposterurl: utils.video_urlpaper,
    routerdata: [],
    hotdata: [],
    articlehots: [],
    introduces: [],
    homepage: [],
    album: [],
    foodchannel: utils.foodchannleset,
    famouschannle: utils.famouschannleset,
    mustvisit: utils.mustvisitset,
    tabList: [], // 动态tab
    currentTabIndex: 0, // 当前选中tab
    currentList: [], // 当前显示的课程
    menuList: [],
    serviceList: [],
    eventListMain: {},
    goodsMain: {},
    videoMain: {},
    zzabList: [],
    zzagList: [],
  },

  onLoad: async function (options) {
    this.getmenu(utils.menu);
    this.getservice(utils.service);
    this.geteventMain(utils.event);
    this.getgoodsMain(utils.goods);
    this.getvideoMain(utils.video);
    this.getrouter();
    this.gethots(utils.hotid);
    this.introduce(utils.introduceid);
    this.getarticlehots(utils.food);
    this.getmain(utils.mainpage);
    this.getHotCourse();
    this.getzzagList(5);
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

  getmenu(id) {
    articlehots(id).then(res => {
      if (res) {
        let menuList = [];
        for (let i = 0; i < res.length; i++) {
          menuList.push({
            text: res[i].title || '无',
            url: res[i].thumbnail ? filepath(res[i].thumbnail.replace(/\\/g, '/')) : '',
            path: res[i].mini_path || '',
            isTab: res[i].mini_open_type == 'tabPage' ? true : false,
          });
        }
        this.setData({ menuList });
      }
    });
  },
  getservice(id) {
    articlehots(id).then(res => {
      if (res) {
        let serviceList = [];
        for (let i = 0; i < res.length; i++) {
          serviceList.push({
            text: res[i].title || '无',
            url: res[i].thumbnail ? filepath(res[i].thumbnail.replace(/\\/g, '/')) : '',
            path: res[i].mini_path || '',
            isTab: res[i].mini_open_type == 'tabPage' ? true : false,
          });
        }
        this.setData({ serviceList });
      }
    });
  },
  geteventMain(id) {
    articlehots(id).then(res => {
      if (res) {
        let eventMain = {};
        if (res && res.length > 0) {
          eventMain = {
            text: res[0].title || '无',
            url: res[0].thumbnail ? filepath(res[0].thumbnail.replace(/\\/g, '/')) : '',
            path: res[0].mini_path || '',
            isTab: res[0].mini_open_type == 'tabPage' ? true : false,
          };
        }
        this.setData({ eventMain });
      }
    });
  },
  getgoodsMain(id) {
    articlehots(id).then(res => {
      if (res) {
        let goodsMain = {};
        if (res && res.length > 0) {
          goodsMain = {
            text: res[0].title || '无',
            url: res[0].thumbnail ? filepath(res[0].thumbnail.replace(/\\/g, '/')) : '',
            path: res[0].mini_path || '',
            isTab: res[0].mini_open_type == 'tabPage' ? true : false,
          };
        }
        this.setData({ goodsMain });
      }
    });
  },
  getmain(id) {
    articlehots(id).then(res => {
      if (res) {
        let album = [];

        for (let i = 0; i < res.length; i++) {
          if (res[i].mini_open_type == 'video') {
            album.push({
              type: res[i].mini_open_type || 'image',
              //url: 'https://kzx1.360kan.com/xxl-kzx-bj/2a81d9b2ab3ab7d8fd92a59843719727-01.mp4?sign=25bec531fec8b3bb6514f616516f7c9f&time=1779846034',
              url: res[i].video_url ? filepath(res[i].video_url.replace(/\\/g, '/')) : '',
              //poster:'https://picx.zhimg.com/50/v2-50a40454d5e65146ffd10cff6835829b_200x0.jpg?source=b6762063',
              poster: res[i].thumbnail ? filepath(res[i].thumbnail.replace(/\\/g, '/')) : '',
              path: res[i].mini_path || '',
              isTab: res[i].mini_open_type == 'tabPage' ? true : false,
            });
          } else {
            album.push({
              type: res[i].mini_open_type || 'image',
              //url: 'https://kzx1.360kan.com/xxl-kzx-bj/2a81d9b2ab3ab7d8fd92a59843719727-01.mp4?sign=25bec531fec8b3bb6514f616516f7c9f&time=1779846034',
              url: res[i].thumbnail ? filepath(res[i].thumbnail.replace(/\\/g, '/')) : '',
              //poster:'https://picx.zhimg.com/50/v2-50a40454d5e65146ffd10cff6835829b_200x0.jpg?source=b6762063',
              path: res[i].mini_path || '',
              isTab: res[i].mini_open_type == 'tabPage' ? true : false,
            });
          }
        }
        this.setData({ album });
      }
      /* this.setData({
        album: res.map(item => {
          const thumb = item.thumbnail || '';
          const formatThumb = thumb.replace(/\\/g, '/');
          return filepath(formatThumb);
        }),
      }); */
    });
  },
  getvideoMain(id) {
    articlehots(id).then(res => {
      if (res) {
        let videoMain = {};

        for (let i = 0; i < res.length; i++) {
          if (res[i].mini_open_type == 'video') {
            videoMain = {
              type: res[i].mini_open_type || 'image',
              //url: 'https://kzx1.360kan.com/xxl-kzx-bj/2a81d9b2ab3ab7d8fd92a59843719727-01.mp4?sign=25bec531fec8b3bb6514f616516f7c9f&time=1779846034',
              url: res[i].video_url ? filepath(res[i].video_url.replace(/\\/g, '/')) : '',
              //poster:'https://picx.zhimg.com/50/v2-50a40454d5e65146ffd10cff6835829b_200x0.jpg?source=b6762063',
              poster: res[i].thumbnail ? filepath(res[i].thumbnail.replace(/\\/g, '/')) : '',
              path: res[i].mini_path || '',
              isTab: res[i].mini_open_type == 'tabPage' ? true : false,
            };
          } else {
            videoMain = {
              type: res[i].mini_open_type || 'image',
              //url: 'https://kzx1.360kan.com/xxl-kzx-bj/2a81d9b2ab3ab7d8fd92a59843719727-01.mp4?sign=25bec531fec8b3bb6514f616516f7c9f&time=1779846034',
              url: res[i].thumbnail ? filepath(res[i].thumbnail.replace(/\\/g, '/')) : '',
              //poster:'https://picx.zhimg.com/50/v2-50a40454d5e65146ffd10cff6835829b_200x0.jpg?source=b6762063',
              path: res[i].mini_path || '',
              isTab: res[i].mini_open_type == 'tabPage' ? true : false,
            };
          }
        }
        console.log('videoMain:', videoMain);
        this.setData({ videoMain });
      }
    });
  },
  getHotCourse() {
    hotCourseApi().then(res => {
      if (res) {
        const tabList = [];
        for (let i = 0; i < res.length; i++) {
          for (let j = 0; j < res[i].list.length; j++) {
            if (j < 5) {
              res[i].list[j].imageUrl = res[i].list[j].zzab11 ? filepath(res[i].list[j].zzab11.replace(/\\/g, '/')) : '';
            }
          }
          tabList.push(res[i]);
        }
        console.log(tabList);
        this.setData({
          tabList,
          currentList: tabList[0]?.list || [],
          currentTabIndex: 0,
        });
      }
    });
  },
  // 切换TAB
  switchTab(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      currentTabIndex: index,
      currentList: this.data.tabList[index].list,
    });
  },
  getzzabList(type) {
    zzabListApi(type).then(res => {
      if (res) {
        let zzabList = [];
        for (let i = 0; i < res.length; i++) {
          if (i < 5) {
            res[i].imageUrl = res[i].zzab11 ? filepath(res[i].zzab11.replace(/\\/g, '/')) : '';
            zzabList.push(res[i]);
          }
        }
        console.log(zzabList);
        this.setData({ zzabList });
      }
    });
  },
  getzzagList(type) {
    zzagListApi(type).then(res => {
      if (res) {
        let zzagList = [];
        for (let i = 0; i < res.length; i++) {
          if (i < 5) {
            res[i].imageUrl = res[i].zzag11 ? filepath(res[i].zzag11.replace(/\\/g, '/')) : '';
            zzagList.push(res[i]);
          }
        }
        this.setData({ zzagList });
      }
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
    let menu = e.currentTarget.dataset.menu;
    if (menu.isTab) {
      wx.switchTab({
        url: menu.path,
      });
    } else {
      wx.navigateTo({
        url: menu.path,
      });
    }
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
