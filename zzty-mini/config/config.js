module.exports = {
  baseURL: 'http://127.0.0.1:8080/',
  exUrl: 'zb/api/web',
  download: 'file/api/download/',
  thumb: 'file/api/download/thumb/256/',
  thumb512: 'file/api/download/thumb/512/',
};

export class RequestConfig {
  static onUnAuth = async () => false;

  static setOnUnAuth(fn) {
    this.onUnAuth = fn;
  }
}
