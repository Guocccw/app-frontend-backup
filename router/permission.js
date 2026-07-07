/**
 * uni-app 路由鉴权
 * - 白名单页面无需 token 即可访问（如登录页）
 * - 非白名单页面需已登录，未登录时重定向到登录页
 */

import { getFixedProductionBaseUrl } from '@/utils/server-config';

const LOGIN_PATH = '/pages/login/login';

/** 白名单：无需登录即可访问的页面 path（与 pages.json 中 path 一致，可带前缀 /） */
const whiteList = [
  '/pages/login/login',
  // 应用更新页面（不需要登录即可进入）
  '/uni_modules/rt-uni-update/components/rt-uni-update/rt-uni-update',
];

/**
 * 标准化路径：去掉 query、统一格式
 * @param {string} url - 如 '/pages/home/home' 或 '/pages/home/home?foo=1'
 * @returns {string} 如 '/pages/home/home'
 */
function normalizePath(url) {
  if (!url || typeof url !== 'string') return '';
  const path = url.split('?')[0].trim();
  return path.startsWith('/') ? path : `/${path}`;
}

/**
 * 是否在白名单内（无需鉴权）
 * @param {string} path
 */
export function isWhiteList(path) {
  const normalized = normalizePath(path);
  return whiteList.some(p => {
    const n = p.startsWith('/') ? p : `/${p}`;
    return normalized === n || normalized === p;
  });
}

/**
 * 是否已登录（有 token）
 */
export function hasToken() {
  return !!uni.getStorageSync('token');
}

/**
 * 是否已有可用于请求的服务器地址。
 * iOS 上架分支固定使用代码内置外网地址，不再依赖用户配置。
 */
export function hasServerConfig() {
  if (getFixedProductionBaseUrl()) return true;
  try {
    const savedUrl = uni.getStorageSync('SERVER_URL');
    if (savedUrl) return true;

    const savedIp = uni.getStorageSync('SERVER_IP');
    const savedPort = uni.getStorageSync('SERVER_PORT');
    if (savedIp && savedPort) return true;

    const raw = uni.getStorageSync('login_selected_service_config_item');
    if (!raw) return false;
    const item = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return !!(item?.ip || (item?.serverIp && item?.serverPort));
  } catch (e) {
    return false;
  }
}

/**
 * 是否具备可进入业务页的完整登录态。
 */
export function hasValidSession() {
  return hasToken() && hasServerConfig();
}

/**
 * 需要鉴权的路径：非白名单即需鉴权
 */
export function needAuth(path) {
  return !isWhiteList(path);
}

/**
 * 鉴权：若未登录且目标页需鉴权，则跳转登录并返回 false，否则返回 true
 * @param {string} url - 目标 url
 * @returns {boolean} 是否允许继续跳转
 */
export function checkAuth(url) {
  const path = normalizePath(url);
  if (isWhiteList(path)) return true;
  if (!hasValidSession()) {
    uni.reLaunch({ url: LOGIN_PATH });
    return false;
  }
  return true;
}

/**
 * uView Plus 路由拦截器：在 main.js 中赋值给 uni.$u.routeIntercept
 * 使用 uni.$u.route() 跳转时会先经过此拦截
 * @param {object} config - { url, type, ... }
 * @param {function} resolve - 调用 resolve(true) 继续跳转，resolve(false) 取消
 */
export function routeIntercept(config, resolve) {
  const url = config?.url || '';
  if (checkAuth(url)) {
    resolve(true);
  } else {
    resolve(false);
  }
}

/**
 * 包装 uni 的跳转方法，在跳转前做鉴权；未通过则不执行原方法
 * 用于 main.js 中替换 uni.navigateTo / redirectTo / reLaunch
 */
const _navigateTo = uni.navigateTo;
const _redirectTo = uni.redirectTo;
const _reLaunch = uni.reLaunch;

export function createGuardedNavigator() {
  return {
    navigateTo(options) {
      const url = typeof options === 'object' ? options?.url : options;
      if (!checkAuth(url)) return;
      _navigateTo.call(uni, options);
    },
    redirectTo(options) {
      const url = typeof options === 'object' ? options?.url : options;
      if (!checkAuth(url)) return;
      _redirectTo.call(uni, options);
    },
    reLaunch(options) {
      const url = typeof options === 'object' ? options?.url : options;
      if (!checkAuth(url)) return;
      _reLaunch.call(uni, options);
    },
  };
}

export default {
  isWhiteList,
  hasToken,
  hasServerConfig,
  hasValidSession,
  needAuth,
  checkAuth,
  routeIntercept,
  createGuardedNavigator,
  LOGIN_PATH,
  whiteList,
};
