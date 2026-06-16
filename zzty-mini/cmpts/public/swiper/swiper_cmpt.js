const pageHelper = require('../../../utils/page_helper.js');
Component({
  options: {
    addGlobalClass: true,
  },

  properties: {
    images: {
      type: Array,
      value: [],
    },
    height: {
      type: Number,
      value: 350,
    },
    mode: {
      type: String,
      value: 'aspectFill',
    },
    indicatorActiveColor: {
      type: String,
      value: '#000000',
    },
    interval: {
      type: Number,
      value: 5000,
    },
    duration: {
      type: Number,
      value: 500,
    },
    previousMargin: {
      type: Number,
      value: 0,
    },
    nextMargin: {
      type: Number,
      value: 0,
    },
    indicatorDots: {
      type: Boolean,
      value: true,
    },
    autoplay: {
      type: Boolean,
      value: true,
    },
    circular: {
      type: Boolean,
      value: true,
    },
    vertical: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    canAutoplay: true,
  },

  attached() {
    this.setData({
      canAutoplay: this.properties.autoplay,
    });
  },

  methods: {
    handleClick(e) {
      const item = e.currentTarget.dataset.item;
      if (!item) return;

      // 图片预览
      if (item.type === 'image') {
        wx.previewImage({
          current: item.url,
          urls: this.data.images.filter(i => i.type === 'image').map(i => i.previewUrl),
        });
        return;
      }

      // 视频
      if (item.type === 'video') {
        return;
      }

      // 页面跳转（支持普通页面 + tabBar）
      if ((item.type === 'page' || item.type === 'tabPage') && item.path) {
        if (item.isTab) {
          // tabBar 页面
          wx.switchTab({
            url: item.path,
          });
        } else {
          // 普通页面
          wx.navigateTo({
            url: item.path,
          });
        }
        return;
      }

      // pageHelper.url(e, this);
    },

    // 视频播放 - 停止轮播
    onVideoPlay() {
      this.setData({ canAutoplay: false });
    },

    // 视频暂停 - 恢复轮播
    onVideoPause() {
      this.setData({ canAutoplay: true });
    },

    // 视频结束 - 恢复轮播
    onVideoEnded() {
      this.setData({ canAutoplay: true });
    },

    // 滑动轮播 - 停止所有视频
    onSwiperChange(e) {
      if (e.detail.source === 'touch') {
        this.data.images.forEach((item, idx) => {
          if (item.type === 'video') {
            const videoContext = wx.createVideoContext(`video-${idx}`, this);
            videoContext.pause();
          }
        });
        this.setData({ canAutoplay: true });
      }
    },
  },
});
