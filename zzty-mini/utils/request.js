// 网络请求封装（v2 契约）
//
// 与 Java 时代的差别：
// 1. 后端统一返回 {ok: true, data} / {ok: false, error}，这里直接解包成 data；
// 2. HTTP >= 400 一律 reject —— 旧实现从 statusCode 里挑不出错，页面拿到 undefined
//    只能静默显示空列表，问题被藏起来；
// 3. 幂等 GET 失败重试一次（契约 errors.retry）；
// 4. 有登录态就自动带 Authorization —— 页面不用每个请求手动塞 token。

const { baseURL, tokenKey } = require('../config/config');

const TIMEOUT = 15000;
const RETRY_DELAY = 300;

// 全局登录失效事件：模块级订阅表。页面订阅后可自行更新 UI（如「我的」页显示未登录），
// 并拿到「点击重登」入口；由用户主动点击才触发，绝不自动跳登录。
const authInvalidListeners = new Set();
export const onAuthInvalid = fn => { authInvalidListeners.add(fn); };
export const offAuthInvalid = fn => { authInvalidListeners.delete(fn); };

/**
 * 点击重登入口：内部走 session.relogin()（clear + 静默登录）。
 * 把原本 0 调用点的死函数 relogin 接进 401 兜底链路，但只在用户主动点击时执行。
 */
function reloginOnTap() {
  try {
    return require('./session').relogin();
  } catch (_) {
    return Promise.reject(new Error('登录模块不可用'));
  }
}

/** 401 兜底：清态 + 广播失效事件 + 轻提示，不强制跳登录、不打断浏览类用户 */
function handleAuthInvalid() {
  try {
    // 动态 require：session → api → request 有环，顶层 require 会拿到半初始化模块；
    // 401 发生在运行时，模块早已初始化完，这里延迟取是安全的。
    require('./session').clear();
  } catch (_) {
    try { wx.removeStorageSync(tokenKey); } catch (_) {}
  }
  // 发全局失效事件，并把「点击重登」入口一并交给订阅者
  authInvalidListeners.forEach(fn => {
    try { fn(reloginOnTap); } catch (_) {}
  });
  const app = typeof getApp === 'function' ? getApp() : null;
  if (app) app.authRelogin = reloginOnTap;
  wx.showToast({ title: '登录已失效，请重新登录', icon: 'none' });
}

/**
 * 从本地存储取登录令牌。
 *
 * 直接读 storage 而不是 require('./session')：session → api → request，
 * 反向 require 会形成循环依赖，小程序打包时模块可能是半初始化的。
 */
function authHeader() {
  try {
    const token = wx.getStorageSync(tokenKey);
    return token ? { Authorization: 'Bearer ' + token } : {};
  } catch (e) {
    return {};
  }
}

const _request = options => {
  return new Promise((resolve, reject) => {
    wx.request({
      url: options.url || '',
      data: options.data || {},
      method: options.method || 'GET',
      header: { 'content-type': 'application/json', ...authHeader() },
      responseType: options.responseType || '',
      timeout: TIMEOUT,
      success(res1) {
        const { statusCode, data } = res1;
        if (statusCode >= 400) {
          const msg = (data && (data.error || data.message)) || `请求失败(${statusCode})`;
          const e = new Error(msg);
          e.status = statusCode;
          e.noRetry = true;
          // 401 说明令牌过期/被踢：清态 + 全局失效事件 + 轻提示，不强制跳登录
          if (statusCode === 401) handleAuthInvalid();
          reject(e);
          return;
        }
        // v2 包装：{ok, data}
        if (data && typeof data === 'object' && Object.prototype.hasOwnProperty.call(data, 'ok')) {
          if (data.ok) {
            resolve(data.data);
          } else {
            const e = new Error(data.error || '接口返回失败');
            e.noRetry = true;
            reject(e);
          }
          return;
        }
        // 兜底：非 JSON（文件流等）或未包装的响应
        resolve(data);
      },
      fail(res) {
        reject(new Error((res && res.errMsg) || '网络异常'));
      },
    });
  });
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

const get = async (url, data, option = {}) => {
  try {
    return await _request({ ...option, method: 'GET', url: baseURL + url, data });
  } catch (e) {
    // 业务错误（4xx / ok:false）重试也没用，只有网络层失败才值得再试一次
    if (e && e.noRetry) throw e;
    await sleep(RETRY_DELAY);
    return _request({ ...option, method: 'GET', url: baseURL + url, data });
  }
};

const post = async (url, data, option = {}) => {
  return _request({ ...option, method: 'POST', url: baseURL + url, data });
};

const put = async (url, data, option = {}) => {
  return _request({ ...option, method: 'PUT', url: baseURL + url, data });
};

const _delete = async (url, data, option = {}) => {
  return _request({ ...option, method: 'DELETE', url: baseURL + url, data });
};

export const request = { get, post, put, delete: _delete };
export default request;
