const pageHelper = require('../../utils/page_helper.js');
var app = getApp();
import {
  channels,
  markers,
  zzaaListApi,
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
import { markdownToPlainTextnopic, markdownToPlainText, getUrlParams } from '../../utils/util';
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');

Page({
  data: {
    logoSrc: baseURL + 'content/images/mini_logo.png',
    index_bg: `${baseURL}content/images/index_bg.png?t=` + new Date().getTime(),
    searchinput: '',
    searchdata: [],
    main_01: [],
    main_02: [],
    main_03: [],
    main_04: [],
    main_05: [],
    main_06: [],
    main_07: [],
    main_08: [],
    main_11: [],
    routerdata: [],
    hotdata: [],
    articlehots: [],
    introduces: [],
    homepage: [],
    album: [],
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
    select_line: baseURL + 'content/images/line.png',
    statueHeight: 0,
  },

  onLoad: async function (options) {
    console.log('statusBarHeight:' + app.globalData.statusBarHeight);
    var statueHeight = app.globalData.statusBarHeight;
    this.setData({
      statueHeight: statueHeight,
    });
    this.getZzaaList('01');
    this.getZzaaList('02');
    this.getZzaaList('03');
    this.getZzaaList('04');
    this.getZzaaList('05');
    this.getZzaaList('06');
    this.getZzaaList('07');
    this.getZzaaList('08');
    this.getZzaaList('11');
    this.getHotCourse();
    this.getzzagList(5);
  },
  getZzaaList(zzaa03) {
    zzaaListApi(10, zzaa03).then(res => {
      if (res) {
        let album = [];
        //console.log(res);
        for (let i = 0; i < res.length; i++) {
          if (res[i].zzaa09 == 'video') {
            album.push({
              text: res[i].zzaa02,
              type: res[i].zzaa09 || 'image',
              //url: 'https://kzx1.360kan.com/xxl-kzx-bj/2a81d9b2ab3ab7d8fd92a59843719727-01.mp4?sign=25bec531fec8b3bb6514f616516f7c9f&time=1779846034',
              url: res[i].zzaa06 ? filepath(res[i].zzaa06.replace(/\\/g, '/')) : '',
              previewUrl: res[i].zzaa06 ? filepath(res[i].zzaa06.replace(/\\/g, '/')) : '',
              //poster:'https://picx.zhimg.com/50/v2-50a40454d5e65146ffd10cff6835829b_200x0.jpg?source=b6762063',
              poster: res[i].zzaa05 ? filethumb512path(res[i].zzaa05.replace(/\\/g, '/')) : '',
              path: res[i].zzaa07 || '',
              isTab: res[i].zzaa09 == 'tabPage' ? true : false,
            });
          } else {
            album.push({
              text: res[i].zzaa02,
              type: res[i].zzaa09 || 'image',
              //url: 'https://kzx1.360kan.com/xxl-kzx-bj/2a81d9b2ab3ab7d8fd92a59843719727-01.mp4?sign=25bec531fec8b3bb6514f616516f7c9f&time=1779846034',
              url: res[i].zzaa05 ? filethumb512path(res[i].zzaa05.replace(/\\/g, '/')) : '',
              previewUrl: res[i].zzaa05 ? filepath(res[i].zzaa05.replace(/\\/g, '/')) : '',
              //poster:'https://picx.zhimg.com/50/v2-50a40454d5e65146ffd10cff6835829b_200x0.jpg?source=b6762063',
              path: res[i].zzaa07 || '',
              isTab: res[i].zzaa09 == 'tabPage' ? true : false,
            });
          }
        }
        // console.log(album);
        this.data['main_' + zzaa03] = album;
        this.setData(this.data);
        //  console.log(this.data);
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
              res[i].list[j].imageUrl = res[i].list[j].zzab11 ? filethumbpath(res[i].list[j].zzab11.replace(/\\/g, '/')) : '';
            }
          }
          tabList.push(res[i]);
        }
        // console.log(tabList);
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
    console.log(index);
    this.setData({
      currentTabIndex: index,
      currentList: this.data.tabList[index].list,
    });
  },
  getzzagList(type) {
    zzagListApi(type).then(res => {
      if (res) {
        let zzagList = [];
        for (let i = 0; i < res.length; i++) {
          if (i < 5) {
            res[i].imageUrl = res[i].zzag11 ? filethumbpath(res[i].zzag11.replace(/\\/g, '/')) : '';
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
    // console.log(menu);
    if (menu.isTab) {
      let params = getUrlParams(menu.path);
      if (params) {
        let key = '';
        if (menu.path.indexOf('course') != -1) {
          key = 'course';
        } else if (menu.path.indexOf('site') != -1) {
          key = 'site';
        }
        wx.setStorageSync(key + '_tab', params.tab);
      }
      wx.switchTab({
        url: menu.path.split('?')[0],
      });
    } else {
      wx.navigateTo({
        url: menu.path,
      });
    }
  },
  // 新增跳转方法
  goCourseList() {
    wx.switchTab({ url: '/pages/course/index' });
  },
  goCourseDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/course/detail?id=${id}` });
  },
  goEventList() {
    wx.navigateTo({ url: '/pages/event/index' });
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
  goTest: function () {
    wx.openChannelsActivity({
      finderUserName: 'sphDYI18a84uBfv', // 视频号 sph 开头ID（视频号助手后台复制）
      feedId: 'export/UzFfBgAAxNmABDs7JzWBjMzT4DCaS_V0qz2SKoFDemEp_KmMvQ', // 单条动态feedId
      success(res) {
        console.log('打开视频号成功', res);
      },
      fail(err) {
        console.error('打开失败', err);
        wx.showToast({ title: '跳转失败', icon: 'none' });
      },
    });
  },
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
});
