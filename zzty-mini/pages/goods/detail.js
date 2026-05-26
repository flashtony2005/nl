Page({
  data: {
    goodsInfo: {
      cover: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/marker/c5b85e1f-7acc-46f6-9dcc-bc3f5637e4e6.jpg',
      title: '真珠体育用品',
      phone: '0760-88888888',
      desc: '线上线下同步，专业、便捷、高效，满足你的运动所需！',
      detail: '内容：文字介绍或贴图',
    },
  },

  onLoad(options) {
    const id = options.id;
    console.log('商品ID：', id);
  },

  // 联系我们
  call() {
    wx.makePhoneCall({
      phoneNumber: this.data.goodsInfo.phone,
    });
  },
});
