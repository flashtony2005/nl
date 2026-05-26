Page({
  data: {
    categoryList: [
      { id: 1, name: '网球场', icon: '../../images/home/美味餐饮.png' },
      { id: 2, name: '匹克球场', icon: '../../images/home/美味餐饮.png' },
      { id: 3, name: '体能室', icon: '../../images/home/美味餐饮.png' },
      { id: 4, name: '团建活动', icon: '../../images/home/美味餐饮.png' },
      { id: 5, name: '农场研学', icon: '../../images/home/美味餐饮.png' },
    ],
    siteList: [
      {
        id: 1,
        img: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/zzaa/cdbe596c-d6b4-4b84-8d48-6d4aa3752618.jpg',
        title: '场地名称场地名称',
        address: '中山市东区################',
        tags: [],
        price: '',
        url: '/pages/site/detail',
      },
      {
        id: 2,
        img: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/zzaa/cdbe596c-d6b4-4b84-8d48-6d4aa3752618.jpg',
        title: '企业团建活动名称活动名称活动名称活动名称活动名称',
        address: '',
        tags: ['团建活动', '10~15人'],
        price: '599',
        url: '/pages/train/detail',
      },
      {
        id: 3,
        img: 'http://127.0.0.1:9000/file/api/download/Upload/Picture/zzaa/cdbe596c-d6b4-4b84-8d48-6d4aa3752618.jpg',
        title: '农场研学活动名称活动名称活动名称活动名称活动名称',
        address: '',
        tags: ['农场研学', '10~15人'],
        price: '699',
        url: '/pages/study/detail',
      },
    ],
  },

  onLoad(options) {},

  // 搜索输入
  onSearchInput(e) {
    console.log('搜索关键词：', e.detail.value);
  },

  // 执行搜索
  doSearch() {
    wx.showToast({ title: '搜索功能', icon: 'none' });
  },

  // 选择分类
  selectCategory(e) {
    const id = e.currentTarget.dataset.id;
    console.log('选中分类ID：', id);
  },

  // 跳转到场地详情
  goSiteDetail(e) {
    const id = e.currentTarget.dataset.id;
    const url = e.currentTarget.dataset.url;
    console.log(id + ',' + url);
    wx.navigateTo({ url: `${url}?id=${id}` });
  },
});
