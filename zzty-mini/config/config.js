// 小程序全局配置
//
// v2 契约：接口前缀 /zb/api/v2，返回统一 {ok, data}（见 contracts/v2.yaml）。
// 旧的 /zb/api/web/**（及 /h5/**、/t/**、/api/zuobu/config）Java/v1 兼容层已整体下线，未知 /zb/api/ 路径返回 404 JSON，不要再往回接。

// develop 走本地 HTTPS 反向代理（.devtls/https_proxy.py，8443 -> 8088）。
// 微信基础库 >=3.8.7 的 image 组件硬性拒绝 HTTP 图片，勾「不校验合法域名」
// 也无效；后端 8088 是 HTTP，必须经这层代理转成 HTTPS，首页图片才不会裂。
// 启动：python zzty-mini/.devtls/https_proxy.py（保持窗口开着）。
const DEV_HOST = 'https://127.0.0.1:8443/';
const PROD_HOST = 'https://zhenzhutiyu.com/';

module.exports = {
  baseURL: url(),
  // 业务接口前缀
  v2: 'zb/api/v2',
  // 附件下载前缀，统一由 utils/dto.js 的 filepath/thumb 拼接。
  // 注意是 `file/api/download/` 不是 `api/file/download/` —— 后者是 Java 时代的
  // 路径，Rust 后端从来没提供过，用它拼出来的每一张图都是 404。
  download: 'file/api/download/',
  thumb: 'file/api/download/thumb/512/',
  thumb512: 'file/api/download/thumb/1024/',
  // 本地存储键：登录态放这里，request.js 与 session.js 共用同一份定义
  tokenKey: 'zzty_token',
  userKey: 'zzty_user',
};

function url() {
  let version = 'release';
  try {
    version = __wxConfig.envVersion;
  } catch (e) {
    // 非小程序环境（如 node 里跑脚本）没有 __wxConfig，按线上处理
  }
  console.log('envVersion', version);
  switch (version) {
    case 'develop': // 本地环境
      return DEV_HOST;
    case 'trial': // 体验版
      return PROD_HOST;
    case 'release': // 线上
    default:
      return PROD_HOST;
  }
}
