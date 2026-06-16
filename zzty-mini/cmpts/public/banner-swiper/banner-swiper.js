import { zzaaListApi, filethumb512path, filepath, getFileList } from '../../../api/api';
Component({
  properties: {
    videoList: {
      type: Array,
      default: [],
    },
    imageList: {
      type: Array,
      default: [],
    },
  },

  data: {
    currentIndex: 0,
    imagePage: 1,
    videoPage: 1,
    hasVideo: false,
    mediaList: [],
    showIndex: 1,
    totalImageCount: 0,
    indicatorDots: false,
    autoplay: false,
    interval: 5000,
    duration: 500,
  },

  observers: {
    'videoList, imageList'(vList = [], iList = []) {
      const mediaList = [...vList, ...iList];
      const videoCount = vList.length;
      const hasVideo = videoCount > 0;
      const imageTotal = iList.length;
      const showPagination = imageTotal >= 2;
      // console.log(mediaList);
      const movies = [];
      if (iList && iList.length > 0) {
        iList.forEach(item => {
          movies.push(filepath(item.file));
        });
      }
      this.setData({
        mediaList,
        hasVideo,
        videoCount,
        imageTotal,
        showPagination,
        movies,
        currentIndex: 0,
        autoplay: false,
      });
      this.updateImagePage(0);
    },
  },

  methods: {
    // 判断是不是视频
    isVideoIndex(index) {
      return index < this.data.videoCount;
    },

    // 滑动切换
    swiperChange(e) {
      const idx = e.detail.current;
      this.setData({
        currentIndex: idx,
        autoplay: idx >= this.data.videoCount,
      });
      this.updateImagePage(idx);
    },

    // 🔥 计算图片页码（只算图片，和视频彻底分开）
    updateImagePage(idx) {
      const { videoCount } = this.data;
      let imagePage = 0;
      let videoPage = 0;

      if (idx < videoCount) {
        imagePage = 1; // 在视频上，图片显示第1页
        videoPage = idx + 1;
      } else {
        imagePage = idx - videoCount + 1;
        videoPage = 1;
      }

      this.setData({ imagePage, videoPage });
    },

    // 点视频 → 第一个视频
    goVideo() {
      this.setData({ currentIndex: 0 });
      this.updateImagePage(0);
    },

    // 点图集 → 第一张图片
    goImage() {
      if (this.data.imageTotal > 0) {
        const idx = this.data.videoCount;
        this.setData({ currentIndex: idx });
        this.updateImagePage(idx);
      }
    },
    previewImage: function (event) {
      //console.log(event);
      var currentSrc = event.target.dataset.src; // 获取当前点击的图片链接
      const clickImgIndex = Number(event.target.dataset.idx);
      const allImages = this.data.movies;
      wx.previewImage({
        current: allImages[clickImgIndex], // 当前显示图片的链接，需要预览的图片链接列表是 imgs
        urls: allImages, // 需要预览的图片链接列表
      });
    },
  },
});
