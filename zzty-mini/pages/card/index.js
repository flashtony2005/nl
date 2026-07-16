const { baseURL, exUrl, download, thumb, thumb512 } = require('../../config/config');
import { zzaaListApi, filethumb512path, filepath, getFileList } from '../../api/api';
import util from '../../utils/util';
var MarkdownIt = require('../../utils/markdown-it.min');
Page({
  /**
   * 页面的初始数据
   */
  data: {
    coverImg: '', //'https://picsum.photos/750/2000'
  },

  previewImg() {
    wx.previewImage({
      current: this.data.coverImg,
      urls: [this.data.coverImg],
    });
  },
  lqtcq() {
    wx.navigateToMiniProgram({
      shortLink: this.data.url,
      envVersion: 'release',
    });
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    zzaaListApi(1, '09').then(res => {
      if (!res) return;
      if (res && res.length > 0) {
        const realPath = (res[0].zzaa05 || '').replace(/\\/g, '/');
        this.setData({ coverImg: filethumb512path(realPath), url: res[0].zzaa07 });
        console.log(this.data.coverImg);
      }
    });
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
});
