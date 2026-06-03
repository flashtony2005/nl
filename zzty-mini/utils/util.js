const formatTime = date => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();

  return `${[year, month, day].map(formatNumber).join('/')} ${[hour, minute, second].map(formatNumber).join(':')}`;
};

const formatNumber = n => {
  n = n.toString();
  return n[1] ? n : `0${n}`;
};

const twoPointDistance = (p1, p2) => {
  let dep = Math.sqrt(Math.pow(p1[0] - p1[0], 2) + Math.pow(p1[1] - p2[1], 2));

  return dep;
};

const rad = d => {
  return (d * Math.PI) / 180.0;
};

const getDistance = (lat1, lng1, lat2, lng2) => {
  var radLat1 = rad(lat1);
  var radLat2 = rad(lat2);
  var a = radLat1 - radLat2;
  var b = rad(lng1) - rad(lng2);
  var s = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin(a / 2), 2) + Math.cos(radLat1) * Math.cos(radLat2) * Math.pow(Math.sin(b / 2), 2)));
  s = s * 6378.137; // EARTH_RADIUS;

  //console.info('距离ss是', s);
  s = Math.round(s);

  //console.info('距离ss是', s);
  var distance = s;
  var distance_str = '';

  if (parseInt(distance) >= 1000) {
    distance_str = distance / 1000 + 'km';
  } else {
    distance_str = distance + 'm';
  }

  //console.info('距离是', s);
  //console.info('距离是', distance_str);
  return distance_str;
};

const getDistance2 = (lat1, lng1, lat2, lng2) => {
  var radLat1 = rad(lat1);
  var radLat2 = rad(lat2);
  var a = radLat1 - radLat2;
  var b = rad(lng1) - rad(lng2);
  var s = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin(a / 2), 2) + Math.cos(radLat1) * Math.cos(radLat2) * Math.pow(Math.sin(b / 2), 2)));
  s = s * 6378.137; // EARTH_RADIUS;

  //console.info('距离ss是', s);
  s = Math.round(s * 10000) / 10;

  return s;
};

const formatRichText = richText => {
  if (richText != null) {
    let newRichText = richText.toString().replace(/<img[^>]*>/gi, function (match, capture) {
      match = match.replace(/style="[^"]+"/gi, '').replace(/style='[^']+'/gi, '');
      match = match.replace(/width="[^"]+"/gi, '').replace(/width='[^']+'/gi, '');
      match = match.replace(/height="[^"]+"/gi, '').replace(/height='[^']+'/gi, '');
      return match;
    });
    newRichText = newRichText.replace(/style="[^"]+"/gi, function (match, capture) {
      match = match.replace(/width:[^;]+;/gi, 'width:100%;').replace(/width:[^;]+;/gi, 'width:100%;');
      return match;
    });
    newRichText = newRichText.replace(/<br[^>]*\/>/gi, '');
    newRichText = newRichText.replace(/\<img/gi, '<img style="width:100%;height:auto;display:block;margin:10px 0;"');
    return newRichText;
  } else {
    return null;
  }
};

function markdownToPlainText(markdown) {
  // 使用正则表达式移除Markdown 标记

  return markdown.replace(/[#*_\-()[\]<>!]/g, '');
}

function markdownToPlainTextnopic(markdown) {
  return markdown.replace(/.*!\[.*\)/, '');
}

const getLocation = () => {
  return new Promise((resolve, reject) => {
    let _locationChangeFn = res => {
      resolve(res); // 回传地里位置信息
      wx.offLocationChange(_locationChangeFn); // 关闭实时定位
      wx.stopLocationUpdate(_locationChangeFn); // 关闭监听 不关闭监听的话，有时获取位置时会非常慢
    };
    wx.startLocationUpdate({
      success: res => {
        wx.onLocationChange(_locationChangeFn);
      },
      fail: err => {
        ////

        wx.getSetting({
          success: function (res) {
            var statu = res.authSetting;
            console.log(statu);
            if (!statu['scope.userLocation']) {
              wx.showModal({
                title: '是否使用小程序时授权 ！',
                content: '需要获取您的地理位置，请确认授权，否则地图功能将无法使用',
                success: function (tip) {
                  if (tip.confirm) {
                    wx.openSetting({
                      success: function (data) {
                        if (data.authSetting['scope.userLocation'] === true) {
                          console.log('  scope.userLocation ');
                        }
                      },
                    });
                  } else {
                    console.log('用户拒绝打开设置界面');
                  }
                },
              });
            }
          },
        });

        // // 重新获取位置权限
        // wx.openSetting({
        //     success(res) {
        //         res.authSetting = {
        //             "scope.userLocation": true
        //         }
        //     }
        // })
        reject(err);
      },
    });
  });
};
/**
 * 从 url 字符串中解析出所有参数，返回对象
 * @param {string} url 如 /pages/site/index?tab=01&name=test
 * @return {object} 如 { tab: '01', name: 'test' }
 */
function getUrlParams(url) {
  const params = {};
  if (!url || url.indexOf('?') === -1) return params;
  // 截取 ? 后面的参数部分
  const queryStr = url.split('?')[1];
  // 拆分参数
  queryStr.split('&').forEach(item => {
    const [key, val] = item.split('=');
    if (key) params[key] = decodeURIComponent(val || '');
  });
  return params;
}
module.exports = {
  getLocation,
  formatRichText,
  markdownToPlainText,
  markdownToPlainTextnopic,
  twoPointDistance,
  getDistance,
  getDistance2,
  formatTime,
  // 地图
  map_bottom: ' ',
  blue_location: '../../image/blue_location.png',
  red_location: '../../image/red_location.png',
  location: '../../image/location.png',
  mapKey: '',
  miniprogram_name: '左步',
  getUrlParams,
};
