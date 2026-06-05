import { zzafApi, filethumbpath, getFileList } from '../../api/api';

Page({
  data: {
    zzaf: {},
    imageList: [],
    videoList: [],
  },

  onLoad(options) {
    const id = options.id;
    Promise.all([getFileList('zzaeVideo', id), getFileList('zzaeImage', id)]).then(([videoRes, imageRes]) => {
      let videoList = [];
      if (videoRes && videoRes.length) {
        videoList = videoRes.map(item => {
          return {
            ...item,
            url: filethumbpath(item.file),
          };
        });
      }
      let imageList = [];
      if (imageRes && imageRes.length) {
        imageList = imageRes.map(item => {
          return {
            ...item,
            url: filethumbpath(item.file),
          };
        });
      }
      this.setData({
        videoList: videoList,
        imageList: imageList,
      });
    });
    zzafApi(id).then(res => {
      if (res) {
        const realPath = (res.zzaf05 || '').replace(/\\/g, '/');
        res.coverImg = filethumbpath(realPath);
        this.setData({ zzaf: res });
      }
    });
  },

  // 联系我们
  call() {
    wx.makePhoneCall({
      phoneNumber: this.data.zzaf.zzaf02,
    });
  },
});
