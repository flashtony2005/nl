// 全局缓存（和 React 的 DictionaryCache 一致）
const dictCache = {};
const { baseURL, exUrl, download, thumb, thumb512 } = require('../../../config/config');
import { getDict, zzagListApi, filethumbpath } from '../../../api/api';

Component({
  properties: {
    dictionary: {
      type: String,
      value: '',
    },
    value: {
      type: String,
      value: '',
    },
    url: {
      type: String,
      value: '',
    },
    idField: {
      type: String,
      value: 'id',
    },
    textField: {
      type: String,
      value: 'text',
    },
    emptyText: {
      type: String,
      value: '',
    },
    cache: {
      type: Boolean,
      value: true,
    },
    digitalId: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    dictList: [],
    displayText: '',
  },

  lifetimes: {
    attached() {
      this.loadDictData();
    },
  },

  // observers: {
  //   'value,dictList,idField,textField,emptyText': function () {
  //     this.renderText();
  //   }
  // },

  methods: {
    getRequestUrl() {
      const { url, dictionary } = this.properties;
      if (url) return url;
      if (!dictionary) return '';
      const baseUrl = baseURL + exUrl + '/getDict';
      return `${baseUrl}/${dictionary}?all=true`;
    },

    async loadDictData() {
      const requestUrl = this.getRequestUrl();
      if (!requestUrl) return;

      const { cache, digitalId, idField } = this.properties;

      try {
        let data;
        if (cache && dictCache[requestUrl]) {
          data = dictCache[requestUrl];
        } else {
          data = await new Promise((resolve, reject) => {
            wx.request({
              url: requestUrl,
              method: 'GET',
              success: res => {
                resolve(res.data);
              },
              fail: reject,
            });
          });
          if (cache) dictCache[requestUrl] = data;
        }

        data = data || [];

        if (digitalId && data.length > 0) {
          data = data.map(item => {
            item[idField] = Number(item[idField]);
            return item;
          });
        }

        this.setData({ dictList: data }, () => {
          this.renderText(); //   手动调用
        });
      } catch (err) {
        console.error('字典加载失败：', err);
        this.setData({ dictList: [] }, () => {
          this.renderText();
        });
      }
    },

    renderText() {
      const { dictList } = this.data;
      const { value, idField, textField, emptyText } = this.properties;

      let safeValue = value ?? '';
      if (!dictList || dictList.length === 0) {
        this.setData({ displayText: emptyText || '' });
        return;
      }

      const flatList = this.flattenDict(dictList);
      const valueList = Array.isArray(safeValue) ? safeValue : [safeValue];

      const textArr = [];
      valueList.forEach(val => {
        if (val === '' || val == null) return;
        const target = flatList.find(item => `${item[idField]}` === `${val}`);
        if (target) textArr.push(target[textField]);
      });

      const displayText = textArr.length > 0 ? textArr.join('，') : emptyText || '';
      this.setData({ displayText });
    },

    flattenDict(list) {
      let result = [];
      if (!Array.isArray(list)) return result;

      list.forEach(item => {
        if (item.group && item.children) {
          result = result.concat(this.flattenDict(item.children));
        } else {
          result.push(item);
        }
      });
      return result;
    },
  },
});
