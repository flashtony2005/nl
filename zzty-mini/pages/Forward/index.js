// pages/my/index.js
// const app = getApp()

var utils = require('../../utils/utils');

const { picjson } = require('../../config/exportpic.js');
import Card from '../../config/exportpic.js';
// const scale = wx.getSystemInfoSync().windowWidth / 750

Page({
  imagePath: '',
  history: [],
  future: [],
  isSave: false,

  /**
   * 页面的初始数据
   */
  data: {
    myurl: utils.myurl,
    src: '',
    avatarUrl: '../../images/头像.png',
    avatarname: '',
    shareUrl: '',
    titleshare: '',
    showPrivacy: false,
    userInfo: {},
    hasUserInfo: false,
    canIUseGetUserProfile: false,
    openida: '',
    sessida: '',

    template: {},
    userInfoTemplate: {},

    customActionStyle: {
      /*   border: {
          borderColor: '#1A7AF8',
        },
        scale: {
          textIcon: '/pages/my/palette/switch.png',
          imageIcon: '/pages/my//palette/scale.png',
        },
        delete: {
          icon: '/pages/my/palette/close.png',
        }, */
    },
    action: {
      /*   "id":"text_id_2",
          "type":"text",
          "text":"Mason辉",
          "css":[
              {
                  "top":"190rpx",
                  "align":"center",
                  "width":"375px",
                  "textAlign":"center",
                  "padding":"10rpx",
                  "scalable":true,
                  "deletable":true
              },
              {
                  "left":"20rpx",
                  "fontSize":"30rpx"
              },
              {
                  "left":"300rpx"
              }
          ]
       */
    },
    windowHeight: 600,
    windowWidth: 800,
  },
  getNickname: function (e) {
    console.log(e.detail.value);
    this.setData({ avatarname: e.detail.value });
  },
  onImgOK(e) {
    this.imagePath = e.detail.path;
    this.setData({
      image: this.imagePath,
    });
    if (this.isSave) {
      this.saveImage(this.imagePath);
    }
  },

  onRevert() {
    const pre = this.history.pop();
    if (!pre) {
      return;
    }
    const needRefresh = pre.index && pre.index >= 0 && pre.index <= this.data.template.views.length;
    if (needRefresh) {
      if (this.data.template.views[pre.index].id === pre.view.id) {
        this.data.template.views.splice(pre.index, 1);
      } else {
        this.data.template.views.splice(pre.index, 0, pre.view);
      }
      this.future.push(pre);
    } else {
      for (let i in this.data.template.views) {
        if (this.data.template.views[i].id === pre.view.id) {
          this.future.push({ view: this.data.template.views[i] });
          this.data.template.views[i] = pre.view;
          break;
        }
      }
    }
    const props = {
      paintPallette: this.data.template,
    };
    if (needRefresh) {
      props.template = this.data.template;
    } else {
      props.action = pre;
    }
    this.setData(props);
  },

  onRecover() {
    const fut = this.future.pop();
    if (!fut) {
      return;
    }
    const needRefresh = fut.index && fut.index >= 0 && fut.index <= this.data.template.views.length;
    if (needRefresh) {
      if (this.data.template.views[fut.index].id === fut.view.id) {
        this.data.template.views.splice(fut.index, 1);
      } else {
        this.data.template.views.splice(fut.index, 0, fut.view);
      }
      this.history.push(fut);
    } else {
      for (let i in this.data.template.views) {
        if (this.data.template.views[i].id === fut.view.id) {
          this.history.push({ view: this.data.template.views[i] });
          this.data.template.views[i] = fut.view;
          break;
        }
      }
    }
    const props = {
      paintPallette: this.data.template,
    };
    if (needRefresh) {
      props.template = this.data.template;
    } else {
      props.action = fut;
    }
    this.setData(props);
  },

  saveImage() {
    let josn = picjson(this.data.avatarUrl, this.data.avatarname, this.data.titleshare);

    this.setData({
      userInfoTemplate: new Card().palette(this.data.avatarUrl, this.data.avatarname, this.data.titleshare, this.data.windowWidth), //JSON.parse(josn)
    });

    if (this.imagePath && typeof this.imagePath === 'string') {
      this.isSave = false;
      wx.saveImageToPhotosAlbum({
        filePath: this.imagePath,
      });
    }
  },

  touchEnd({ detail }) {
    let needRefresh = detail.index >= 0 && detail.index <= this.data.template.views.length;
    if (needRefresh) {
      this.history.push({
        ...detail,
      });
      if (this.data.template.views[detail.index].id === detail.view.id) {
        this.data.template.views.splice(detail.index, 1);
      } else {
        this.data.template.views.splice(detail.index, 0, detail.view);
      }
    } else {
      if (!this.data.template || !this.data.template.views) {
        return;
      }
      for (let view of this.data.template.views) {
        if (view.id === detail.view.id) {
          this.history.push({
            view: {
              ...detail.view,
              ...view,
            },
          });
          view.css = detail.view.css;
          break;
        }
      }
    }
    this.future.length = 0;
    const props = {
      paintPallette: this.data.template,
    };
    if (needRefresh) {
      props.template = this.data.template;
    }
    this.setData(props);
  },

  onLoad() {
    this.widget = this.selectComponent('.widget');
    if (wx.getUserProfile) {
      this.setData({
        canIUseGetUserProfile: true,
      });
    }

    wx.login({
      success: res => {
        // ------ 获取凭证 ------
        var code = res.code;
        //  console.log(code)
        if (code) {
          // console.log('获取用户登录凭证：' + code);
          // ------ 发送凭证 ------
          wx.request({
            url:
              'https://api.weixin.qq.com/sns/jscode2session?appid=wxb0697333f9553ba9&secret=3242e4a9373a05ef96c4a6678b617bdb&js_code=' +
              code +
              '&grant_type=authorization_code',
            data: {},
            method: 'POST',
            header: {
              'content-type': 'application/json',
            },
            success: function (res) {
              //    console.log(res)

              if (res.statusCode == 200) {
                // console.log("获取到的openid为：" + res.data)
                // that.globalData.openid = res.data
                //    wx.setStorageSync('openid', res.data)
                // console.log(res.data)
              } else {
                console.log(res.errMsg);
              }
            },
          });
        } else {
          console.log('获取用户登录失败：' + res.errMsg);
        }
      },
    });
    /* 
        if (wx.getUserProfile) {
          this.setData({
            canIUseGetUserProfile: true
          })
        }
      },
      getUserProfile(e) {
        // 推荐使用wx.getUserProfile获取用户信息，开发者每次通过该接口获取用户个人信息均需用户确认
        // 开发者妥善保管用户快速填写的头像昵称，避免重复弹窗
        wx.getUserProfile({
          desc: '用于完善会员资料', // 声明获取用户个人信息后的用途，后续会展示在弹窗中，请谨慎填写
          success: (res) => {

           console.log(res) 
            this.setData({
              userInfo: res.userInfo,
              hasUserInfo: true
            })
          }
        })
      },
      getUserInfo(e) {
        // 不推荐使用getUserInfo获取用户信息，预计自2021年4月13日起，getUserInfo将不再弹出弹窗，并直接返回匿名的用户个人信息
        this.setData({
          userInfo: e.detail.userInfo,
          hasUserInfo: true
        }) */
  },
  /*  bindGetUserInfo (e) {
        console.log(e.detail.userInfo)
      }, */

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    var that = this;
    wx.getSystemInfo({
      success: function (res) {
        console.log('windowWidth', res.windowWidth);
        that.setData({
          windowHeight: res.windowHeight,
          windowWidth: res.windowWidth,
        });
      },
    });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    /*  console.log( wx.getStorageSync('openid').openid)
       this.setData({openida : wx.getStorageSync('openid').openid })  */
    /**
     * 生命周期函数--监听页面隐藏
     */
  },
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
  onShareAppMessage: function (res) {
    console.log(res);
    console.log(this.data.shareUrl);
    return {
      title: this.data.titleshare,
      path: 'pages/index/index',
    };
  },
  onShareTimeline: function (res) {
    console.log(res);
    return {
      title: '我的分享',
      imageUrl: this.data.image,
    };
  },

  /* 
checkScope() {
    // 获取授权设置信息







    wx.login({
      success: res => {
        // ------ 获取凭证 ------
        var code = res.code;
        console.log(code)
        if (code) {
          // console.log('获取用户登录凭证：' + code);
          // ------ 发送凭证 ------
          wx.request({
            url: 'https://api.weixin.qq.com/sns/jscode2session?appid=wxb0697333f9553ba9&secret=3242e4a9373a05ef96c4a6678b617bdb&js_code='+code+'&grant_type=authorization_code',
            data: { },
            method: 'POST',
            header: {
              'content-type': 'application/json'
            },
            success: function (res) {
              console.log( '164',res)
              if (res.statusCode == 200) {
                // console.log("获取到的openid为：" + res.data)
                // that.globalData.openid = res.data
                wx.setStorageSync('openid', res.data)
              } else {
                console.log(res.errMsg)
              }
            },
          })
        } else {
          console.log('获取用户登录失败：' + res.errMsg);
        }
      }
    })

 
    wx.getSetting({
      success: (res) => {
        console.log("139",res)
 
        // 判断用户信息是否有授权
        if (!res.authSetting['scope.userInfo']) {
          // 获取授权
          wx.authorize({
            scope: 'scope.userInfo',
            success: (e) => {
              console.log('authorize: ', e)
 
              // 调用你们后端写的登录接口
              this.login()
            },
            fail: (err) => {
              console.log('authorize-err: ', err)
            }
          })
        } else {


          
          console.log('已授权123')   
          wx.getUserProfile({
            desc: '用于完善会员资料', // 声明获取用户个人信息后的用途，后续会展示在弹窗中，请谨慎填写
            success: (res) => {


              console.log(res)   

              this.setData({
                userInfo: res.userInfo,
                hasUserInfo: true
              })
            }
          })
        
       


          console.log('已授权')     // 调用你们后端写的登录接口
       
        }
      },
      fail: (err)=> {
        console.log(err)
      }
    })
} ,

getUserProfile(e) {
  // 推荐使用wx.getUserProfile获取用户信息，开发者每次通过该接口获取用户个人信息均需用户确认
  // 开发者妥善保管用户快速填写的头像昵称，避免重复弹窗
  wx.getUserProfile({
    desc: '用于完善会员资料', // 声明获取用户个人信息后的用途，后续会展示在弹窗中，请谨慎填写
    success: (res) => {
      console.log(res);
      this.setData({
        userInfo: res.userInfo,
        hasUserInfo: true
      })
    }
  })
}, */
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail;
    console.log(e);
    this.setData({
      avatarUrl,
    });
  },

  getUserProfile(e) {
    // 推荐使用wx.getUserProfile获取用户信息，开发者每次通过该接口获取用户个人信息均需用户确认
    // 开发者妥善保管用户快速填写的头像昵称，避免重复弹窗
    wx.getUserProfile({
      desc: '用于完善会员资料', // 声明获取用户个人信息后的用途，后续会展示在弹窗中，请谨慎填写
      success: res => {
        this.setData({
          userInfo: res.userInfo,
          hasUserInfo: true,
        });
      },
    });
  },
  getUserInfo(e) {
    // 不推荐使用getUserInfo获取用户信息，预计自2021年4月13日起，getUserInfo将不再弹出弹窗，并直接返回匿名的用户个人信息
    this.setData({
      userInfo: e.detail.userInfo,
      hasUserInfo: true,
    });
  },
  tap: function (e) {
    wx.loadFontFace({
      family: 'Monaco',
      source: 'url("https://fonts.cdnfonts.com/s/14106/Monaco.woff")',
      scopes: ['webview', 'native'],
      success: res => {
        console.log('success', res.status);
        this.render();
      },
      fail: function (res) {
        console.error(res);
      },
      complete(res) {
        console.log('111', res);
      },
    });

    this.createSelectorQuery()
      .select('#view')
      .node()
      .exec(res => {
        const node = res[0].node;
        node.takeSnapshot({
          // type: 'file' 且 format: 'png' 时，可直接导出成临时文件
          type: 'arraybuffer',
          format: 'png',
          success: res => {
            const f = `${wx.env.USER_DATA_PATH}/hello.png`;
            const fs = wx.getFileSystemManager();
            fs.writeFileSync(f, res.data, 'binary');
            wx.showToast({
              title: '保存成功',
            });

            wx.saveImageToPhotosAlbum({
              filePath: f,
              complete(res) {
                console.log('saveImageToPhotosAlbum:', res);
              },
            });
          },
          fail(res) {
            console.log('takeSnapshot fail:', res);
          },
        });
      });
  },
  inputshare: function (e) {
    this.setData({ titleshare: e.detail.value });
  },

  goshare: function (e) {},
  // renderToCanvas() {

  //   console.log(this.data.avatarUrl);
  //   // const _wxml = wxml( this.data.avatarUrl
  //   //   );

  //   this.widget = this.selectComponent('.widget');

  //   const _wxml = wxml('aabcd', this.data.avatarurl,'abcd' , 'abcd', 'https://res.wx.qq.com/wxdoc/dist/assets/img/skyline-demo.37eff20b.png');
  //             //onload方法里节点没加载完，设置定时器
  //             setTimeout(() => {
  //                 //渲染到 canvas，传入 wxml 模板 和 style 对象，返回的容器对象包含布局和样式
  //                 //信息。
  //                 const p1 = this.widget.renderToCanvas({
  //                     wxml: _wxml,
  //                     style,
  //                 });
  //                 p1.then((res) => {
  //                     this.container = res;
  //                     wx.hideLoading();
  //                 });
  //             }, 500);

  // },
  // extraImage() {
  //   const p2 = this.widget.canvasToTempFilePath()
  //   let that = this
  //   p2.then(res => {
  //     that.setData({
  //       src: res.tempFilePath,
  //       width: 315,
  //       height:436
  //     })
  //   })
  // },

  //onShareAppMessage(res) {}

  // share2:function(e){
  //   let that = this
  //   let aa = that.createSelectorQuery().select("#viewsnap").node();
  //   console.log(aa);
  //   that.createSelectorQuery().select("#viewsnap")
  //     .node().exec(res => {
  // console.log(res);

  //       const node = res[0].node
  //       node.takeSnapshot({
  //         // type: 'file' 且 format: 'png' 时，可直接导出成临时文件
  //         type: 'arraybuffer',
  //         format: 'png',
  //         success: (res) => {
  //           console.log(res);
  //           const f = `${wx.env.USER_DATA_PATH}/hello.png`
  //           const fs = wx.getFileSystemManager();
  //           fs.writeFileSync(f, res.data, 'binary')
  //           wx.showToast({
  //             title: '保存成功'
  //           })

  //           wx.saveImageToPhotosAlbum({
  //             filePath: f,
  //             complete(res) {
  //               console.log("saveImageToPhotosAlbum:", res)
  //             }
  //           })
  //         },
  //         fail(res) {
  //           console.log("takeSnapshot fail:", res)
  //         }
  //       })
  //     })
  // },
});
