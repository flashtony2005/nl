const { baseURL } = require('../config/config');
//const {RequestConfig} = require('../config/config') ;
// const _request = async option => {

//   return new Promise((resolve, reject) => {

//     const _option = {
//       ...option,
//       header: {
//         'content-type': 'application/json' // 默认值
//       },
//       success(res1) {
//         if (res1.data) {
//           const contentType = res1.header['content-type'] || res1.header['Content-Type'];
//           console.log(  contentType);
//           if (contentType && contentType.indexOf('json') > -1 && typeof res1.data === 'string') {
//             res1.data = JSON.parse(res1.data);
//             }

//          }
//         if (res1.statusCode >= 400) {
//           throw res1;
//         }

//       },
//     };
//    await wx.request(_option);
//   };

const _request = options => {
  return new Promise((resolve, reject) => {
    wx.request({
      url: options.url || '',
      data: options.data || {},
      method: options.method || 'POST',
      header: { 'content-type': 'application/json' },
      responseType: options.responseType || '',
      timeout: 15000,
      success(res1) {
        if (res1.data) {
          const contentType = res1.header['content-type'] || res1.header['Content-Type'];
          if (contentType && contentType.indexOf('json') > -1 && typeof res1.data === 'string') {
            res1.data = JSON.parse(res1.data);
          }
          resolve(res1.data);
        }
      },
      fail(res) {
        reject(res);
      },
    });
  });
};

const get = async (url, data, option = {}) => {
  // console.log(baseURL + url);
  return _request({
    ...option,
    method: 'GET',
    url: baseURL + url,
    data,
  });
};

const post = async (url, data, option = {}) => {
  return _request({
    ...option,
    method: 'POST',
    url: baseURL + url,
    data,
  });
};

const put = async (url, data, option = {}) => {
  return _request({
    ...option,
    method: 'PUT',
    url: baseURL + url,
    data,
  });
};

const _delete = async (url, data, option = {}) => {
  return _request({
    ...option,
    method: 'DELETE',
    url: baseURL + url,
    data,
  });
};

export const request = {
  get,
  post,
  put,
  delete: _delete,
};

export default request;
