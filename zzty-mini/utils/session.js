// 登录态（C 端微信登录）
//
// 流程：wx.login 拿 code → POST /api/auth/wechat（服务端换 openid 并签 JWT）
// → 存 token/user → 后续请求由 utils/request.js 自动带 Authorization。
//
// 关键点：**客户端不接触 AppSecret**。旧实现把 secret 写在 pages/my/my.js 里
// 直连 api.weixin.qq.com，小程序的代码包可被下载反编译，等于公开凭据。

const { tokenKey, userKey } = require('../config/config');
const { wxLogin, me } = require('../api/api');

function getToken() {
  try {
    return wx.getStorageSync(tokenKey) || '';
  } catch (e) {
    return '';
  }
}

function getUser() {
  try {
    return wx.getStorageSync(userKey) || null;
  } catch (e) {
    return null;
  }
}

function save(token, user) {
  try {
    wx.setStorageSync(tokenKey, token || '');
    if (user) wx.setStorageSync(userKey, user);
  } catch (e) {}
}

function clear() {
  try {
    wx.removeStorageSync(tokenKey);
    wx.removeStorageSync(userKey);
  } catch (e) {}
}

/** wx.login 的 Promise 包装 */
function loginCode() {
  return new Promise((resolve, reject) => {
    wx.login({
      success: res => (res && res.code ? resolve(res.code) : reject(new Error('微信未返回登录凭证'))),
      fail: err => reject(new Error((err && err.errMsg) || '微信登录失败')),
    });
  });
}

// 并发去重：app.onLaunch 与页面 onShow 可能同时触发，只发一次请求
let pending = null;

/**
 * 确保已登录：本地有 token 直接用；否则走一次微信登录。
 * @returns {Promise<object|null>} 当前用户信息
 */
function ensureLogin() {
  if (getToken()) return Promise.resolve(getUser());
  if (pending) return pending;

  pending = loginCode()
    .then(code => wxLogin(code))
    .then(data => {
      save(data.token, data.user);
      pending = null;
      return data.user;
    })
    .catch(err => {
      pending = null;
      throw err;
    });

  return pending;
}

/**
 * 点击重登：由 utils/request.js 的 401 兜底入口（reloginOnTap）调用。
 * 只清态 + 静默重登，不跳登录页；重置并发去重标记，确保这次点击真走一遍登录。
 */
function relogin() {
  clear();
  pending = null;
  return ensureLogin();
}

/**
 * 拉一次服务端身份，用于校验本地 token 是否还有效。
 * 失败时清空登录态并返回 null（不抛错，调用方通常只想展示）。
 */
function refreshUser() {
  if (!getToken()) return Promise.resolve(null);
  return me()
    .then(u => {
      save(getToken(), u);
      return u;
    })
    .catch(() => {
      clear();
      return null;
    });
}

module.exports = { getToken, getUser, save, clear, ensureLogin, relogin, refreshUser };
