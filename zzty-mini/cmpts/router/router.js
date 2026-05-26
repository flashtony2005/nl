const { filepath, filethumbpath, filethumb512path } = require('../../api/api');
Component({
  properties: {
    // 这里定义了innerText属性，属性值可以在组件使用时指定
    routerdata: {
      type: Array,
      value: [],
      // observers(e){
      //   console.log('3333333333');
      //   if (e){

      //    this.setData( {routerDataall :e.map(item => {
      //         item.photo = filepath(item.photo);
      //         console.log(item);
      //         return item
      //      })})
      //   }
      //   console.log(e);
    },
  },
  data: {
    // 这里是一些组件内部数据
    routerDataall: {},
  },
  lifetimes: {
    attached: function () {
      let that = this;
    },
  },
  observers: {
    routerdata: function (e) {
      if (e) {
        this.setData({
          routerDataall: e.map(item => {
            console.log(item);
            item.thumb = filethumb512path(item.photoList);
            item.photo = filepath(item.photo);

            return item;
          }),
        });
      }
    },
  },
  methods: {
    // 这里是一个自定义方法
    customMethod: function () {},
    wayconvert: function (e) {
      return filepath(way);
    },
    click: function (event) {
      wx.navigateTo({
        url: '../../pages/index/routerdetail/routerdetail?id=' + event.currentTarget.id,
      });
    },

    // getApp().globalData.token
  },
});
