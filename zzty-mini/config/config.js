module.exports = {
  baseURL: url(), //'http://127.0.0.1:9000/',
  exUrl: 'zb/api/web',
  download: 'api/file/download/',
  thumb: 'api/file/download/thumb/512/',
  thumb512: 'api/file/download/thumb/1024/',
  thumb512_2: 'api/file/download/thumb/512',
};
function url() {
  console.log('envVersion', __wxConfig.envVersion);
  let version = __wxConfig.envVersion;
  switch (version) {
    case 'develop': //本地环境
      //return 'http://127.0.0.1:9000/';
      return 'https://zhenzhutiyu.com/';
    case 'trial': //体验版环境
      return 'https://zhenzhutiyu.com/';
    case 'release': //线上环境
      return 'https://zhenzhutiyu.com/';
    default:
      return 'https://zhenzhutiyu.com/';
  }
}
export class RequestConfig {
  static onUnAuth = async () => false;

  static setOnUnAuth(fn) {
    this.onUnAuth = fn;
  }
}
