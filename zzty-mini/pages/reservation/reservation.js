const { filepath, filethumbpath } = require('../../api/api');
const { baseURL, exUrl, download } = require('../../config/config');
var MarkdownIt = require('../../utils/markdown-it.min');
import util from '../../utils/util';
// pages/reservation/reservation.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    isshow: false,
    resdataini: [
      {
        id: 1,
        title: '公告',
        subtitle: '关于左步预约',
        starttime: '2023-10-26 16:22:37',
        endtime: '2023-10-31 16:56:40',
        timelist: [
          {
            id: '1',
            reservationid: '1',
            name: '9-10点预约',
            type: '1',
            starttime: '08:00:00',
            endtime: '10:00:00',
            viscount: '50',
            remcount: '50',
          },
          {
            id: '2',
            reservationid: '1',
            name: '10-11点预约',
            type: '1',
            starttime: '10:00:00',
            endtime: '12:00:00',
            viscount: '50',
            remcount: '50',
          },
        ],
        thumbnail: filethumbpath('Upload/Picture/article/db3f316b-5ea3-48e5-9ea7-2e0a0838c1a2.png'),
        context: `&emsp;左步村是孙中山的祖居地,也是著名影星阮玲玉、漫画家方成和革命家欧初的家乡,至今仍保存有大量名人文物和珍贵的特色建筑。近日,左步村正式启动历史文化名村第一期工程建设。此外,当前中山也正在为左步村申报中国历史文化名村。
      
            左步村与翠亨村、茶东茶西村均为南朗历史文化保护规划的核心区。该村有600多年历史,是孙中山的祖居地,孙中山1912年5月曾和夫人卢氏到这里祭祖,是孙中山当年返乡上岸的码头。此外,该村也是著名的首家民族资本企业的创办人方举赞、粤汉铁路总监欧庚祥、影星阮玲玉、漫画家方成、革命家欧初等名人的家乡。此外,左步村的物质文化资源也非常丰富,村里还保留着碉楼住宅、祠堂、村庙、历史街巷等特色建筑,是中山乃至珠三角地区广府风格历史建筑的典型代表,具有较高的文物价值 [1] ,
            
            `,
      },
    ],

    resdata: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    var md = new MarkdownIt();

    let dataaarr = this.data.resdataini.map(item => {
      item.context = md.render(util.formatRichText(item.context)).replace('/api/file/download', baseURL + download);
      console.log(item);
      return item;
    });

    console.log(dataaarr);
    this.setData({ resdata: dataaarr });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {},

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {},

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {},

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},

  click: function (e) {
    console.log(e);
  },
  click2: function (e) {
    this.setData({ isshow: !this.data.isshow });
  },
});
