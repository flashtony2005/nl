/* assets/utils/utils.js */
const { baseURL, exUrl, download } = require('../config/config');

module.exports = {
  // 热门推荐的id
  hotid: 1,
  //景点介绍的id
  introduceid: 13,
  food: 11,
  //首页轮播
  mainpage: 14,
  //功能菜单
  menu: 28,
  //服务入口
  service: 29,
  //赛事招商/广告招募贴图
  event: 30,
  //体育用品贴图
  goods: 31,
  //真珠体育视频区
  video: 32,
  //通知公告
  noticeid: 15,
  //必游景点
  mustvisitset: 'name=必游景点&album=14&more=13&hots=13&type=marker',
  //特色美食
  foodchannleset: 'name=美食推荐&album=21&more=20&hots=23&type=article',
  //famous 名人
  famouschannleset: '&name=名人栏目&album=17&more=16&hots=18&type=article',
  //住宿

  // 腾讯位置服务API
  mapKey: '',
  // 和风天气API
  weatherKey: '',
  // 小程序名称
  miniprogram_name: ' ',
  // 小程序封面
  cover: ' ',

  //显示 移步换景 的个数
  maxdisplay: 3,
  //  简介
  text: ' ',
  // 视频
  videourl: `${baseURL}data/002.mp4`,
  videourlpaper: `${baseURL}data/左步视频封面图.jpg`,
  myurl: `${baseURL}data/我的.png`,

  // 图片
  // 公共

  map: '../../images/map.png',
  right_arrow: '../../images/right_arrow.png',
  minus_arrow: `${baseURL}data/R.png`,
  // 地图
  map_bottom: `${baseURL}data/bottom.png`,

  /*  map_bottom:"http://cdn.sswcm.cn/images/2023/02/26/map_bottom.png", */
  blue_location: '../../images/blue_location.png',
  red_location: '../../images/red_location2.png',

  location: '../../images/location.png',
  marker_location: '../../images/Marker.png',
  mapcurlocation: '../../images/当前定位.png',
  maplocation: '../../images/移步.png',
  // 地点总汇
  tag: '../../images/tag.png',
  //
  laba: '../../images/laba.png',
  new: '../../images/new.png',
  bus: '../../images/bus.png',
  wechat: '../../images/wechat.png',
  guanwei: 'https://cdnjson.com/images/2023/04/30/guanwei.png',
  magazine: '../../images/magazine.png',
  weather: '../../images/weather.png',
  //

  //内页 景点

  markerimg1: '../../../images/内页/左步景点/1.png',
  markerimg2: '../../../images/内页/左步景点/2.png',
  markerimg3: '../../../images/内页/左步景点/3.png',
  /// 显示最小距离
  mindistanc: 20000,

  tel: '../../images/tel.png',
  //
  grey_bus: '../../images/grey_bus.png',

  // 个人中心
  avatarUrl: '../../images/hat.png',
  green_arrow: '../../images/green_arrow.png',
  home: '../../images/home.png',
  message_mypage: '../../images/message_mypage.png',
  notes_mypage: '../../images/notes_mypage.png',
  users: '../../images/users.png',
  contact: ' ',
  chat: '../../images/chat.png',
  feedback: '../../images/feedback.png',
  share: '../../images/share.png',
  admin: '../../images/admin.png',
  latitude: 22.50259615517,
  longitude: 113.55143788806,
  range_latmin: 22.492344422405378,
  range_longmin: 113.54366957181185,
  range_latmax: 22.507427468743032,
  range_longmax: 113.5601966586371,

  // 地图
  teldata: [{}],

  sitedata: [],
};
