import { $t, getStoredLanguageId } from '@/locale/index.js';
import { useConfigStore } from '@/stores/config';
import { persistSessionCookie } from '@/utils/auth-session-cookie.js';
import {
  clearAuthStorage,
  handleUnauthorizedSession,
} from '@/utils/auth-session.js';
import {
  getAuthHeaders,
  getAuthSessionSnapshot,
  sanitizeAuthUrl,
} from '@/utils/auth-session-context.js';
import { userInfoStore } from '@/stores/user';

const LOGIN_PATH = '/pages/login/login';
let requestSequence = 0;

const LANGUAGE_ID_TO_I18N_LANG = {
  zh_CN: 'zh-CN',
  en_US: 'en-US',
};

/** 多语言请求头：App/小程序无 localStorage，须走 uni 存储 */
function getI18nLangHeader() {
  return LANGUAGE_ID_TO_I18N_LANG[getStoredLanguageId()] || 'zh-CN';
}

function getCodeMessage(code) {
  const codeMessageKey = {
    200: 'common.apiSuccess',
    201: 'common.apiCreateSuccess',
    202: 'common.apiAsyncTask',
    204: 'common.apiDeleteSuccess',
    400: 'common.apiBadRequest',
    401: 'common.apiUnauthorized',
    403: 'common.apiForbidden',
    404: 'common.apiNotFound',
    406: 'common.apiUnprocessable',
    410: 'common.apiGone',
    422: 'common.apiValidationError',
    500: 'common.apiServerError',
    502: 'common.apiGatewayError',
    503: 'common.apiUnavailable',
    504: 'common.apiGatewayTimeout',
    614: 'common.apiFilenameConflict',
  };
  return codeMessageKey[code] ? $t(codeMessageKey[code]) : undefined;
}

function rejectUnauthorized(
  reject,
  payload,
  requestSession,
  settings = {},
  requestUrl = '',
  requestId = 0
) {
  if (settings.skipUnauthorizedRedirect) {
    console.warn(
      '[Request] 401 按调用方要求跳过会话失效处理:',
      requestId,
      sanitizeAuthUrl(requestUrl)
    );
    reject(payload || new Error(getCodeMessage(401)));
    return;
  }
  const invalidated = handleUnauthorizedSession({
    requestSession,
    requestUrl,
  });
  if (invalidated) {
    userInfoStore().resetInMemoryState();
  }
  reject(payload || new Error(getCodeMessage(401)));
}

/** uni.request / uploadFile fail：断网、超时等与业务 HTTP 失败区分 */
function isNetworkRequestFail(err) {
  const msg = String(err?.errMsg || err?.message || err || '').toLowerCase();
  if (!msg) {
    return false;
  }
  return (
    msg.includes('request:fail') ||
    msg.includes('upload:fail') ||
    msg.includes('timeout') ||
    msg.includes('network') ||
    msg.includes('net::') ||
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('abort')
  );
}

/** uni.request / uploadFile 的 fail 回调提示：断网优先「网络异常」 */
function notifyRequestFail(err) {
  showNoticeModal({
    title: isNetworkRequestFail(err)
      ? $t('common.apiNetworkException')
      : $t('common.apiRequestException'),
    icon: 'none',
    duration: 3000,
  });
}

/**
 * 获取请求的基础 URL
 *
 * 根据环境返回不同的地址：
 * - H5 开发环境：使用 Vite Proxy 代理路径（/lapi）
 * - H5 生产环境：使用动态配置的 IP:端口
 * - App/小程序：使用动态配置的 IP:端口
 *
 * @returns {string} 基础 URL
 */
function getBaseUrl() {
  // #ifdef H5
  // H5 环境：开发走代理，生产走配置
  if (import.meta.env.DEV) {
    console.log(
      '[Request] H5 开发环境，使用 Vite Proxy:',
      import.meta.env.VITE_PROXY_H5_API || ''
    );
    return import.meta.env.VITE_PROXY_H5_API || '';
  }
  // 生产环境：使用动态配置的地址
  try {
    const configStore = useConfigStore();
    const dynamicUrl = configStore.fullBaseUrl;
    if (dynamicUrl) {
      console.log(
        '[Request] H5 生产环境，使用动态配置的服务器地址:',
        dynamicUrl
      );
      return dynamicUrl;
    }
  } catch (e) {
    console.error('[Request] H5 生产环境获取动态配置失败:', e);
  }
  return '';
  // #endif

  // #ifdef APP-PLUS || APP-HARMONY
  // App / 鸿蒙：使用登录后动态配置的服务器地址（APP-PLUS 不匹配鸿蒙，须并列编译）
  try {
    const configStore = useConfigStore();
    const dynamicUrl = configStore.fullBaseUrl;
    if (dynamicUrl) {
      console.log('[Request] App 环境，使用动态配置的服务器地址:', dynamicUrl);
      return dynamicUrl;
    }
    console.warn('[Request] App 环境，服务器地址未配置，fullBaseUrl 为空');
  } catch (e) {
    console.error('[Request] App 环境获取动态配置失败:', e);
  }
  return '';
  // #endif

  // #ifdef MP-WEIXIN
  // 微信小程序环境下使用动态配置的地址
  try {
    const configStore = useConfigStore();
    const dynamicUrl = configStore.fullBaseUrl;
    if (dynamicUrl) {
      console.log(
        '[Request] 微信小程序环境，使用动态配置的服务器地址:',
        dynamicUrl
      );
      return dynamicUrl;
    }
  } catch (e) {
    console.error('[Request] 微信小程序环境获取动态配置失败:', e);
  }
  return '';
  // #endif

  // 默认返回空字符串
  return '';
}

/**
 * 检查是否已配置服务器地址
 * @returns {boolean}
 */
function checkServerConfigured() {
  try {
    const configStore = useConfigStore();
    return configStore.isConfigured;
  } catch (e) {
    return true;
  }
}

export function fetch(options) {
  const settings = options.settings || {};
  const requestId = ++requestSequence;
  const requestSession = getAuthSessionSnapshot();

  // 获取动态配置的基础 URL
  let BASE_URL = getBaseUrl();
  const TIEM_OUT = 120000;

  // 非 H5 环境：检查是否已配置服务器地址
  // #ifndef H5
  if (!BASE_URL) {
    console.warn('[Request] 服务器地址未配置，跳过请求:', options.url);
    return Promise.reject(new Error($t('common.apiServerNotConfigured')));
  }
  // #endif

  let ContentType =
    settings.ContentType || 'application/json; charset=UTF-8';
  if (settings.noContentType) {
    ContentType = '';
  }
  return new Promise((resolve, reject) => {
    const method = (options.method || 'GET').toUpperCase();
    let requestData = options.data || {};
    // POST 根为 JSON 数组时，部分运行时必须显式序列化，否则网关/后端无法按 List 解析
    if (method === 'POST' && Array.isArray(requestData)) {
      requestData = JSON.stringify(requestData);
    }
    const i18nLang = getI18nLangHeader();
    console.debug('[Request] 会话快照:', {
      requestId,
      method,
      url: sanitizeAuthUrl(options.url),
      hasToken: Boolean(requestSession.token),
      hasSessionCookie: Boolean(requestSession.sessionCookie),
    });
    const requestHeader = {
      'terminal-type': 'APP',
      'Content-Type': ContentType,
      ...getAuthHeaders({
        session: requestSession,
        header: settings.header,
      }),
      'Accept-Language': i18nLang,
      'i18n-lang': i18nLang,

      // 'X-Tenant-Id': uni.getStorageSync('tanentId'),
      // 'X-Solution-Id': uni.getStorageSync('solutionId')
    };
    const acceptLanguage =
      requestHeader['Accept-Language'] ||
      requestHeader['accept-language'] ||
      '未设置'; // i18n-skip 调试日志占位
    console.log(
      '[Request] Accept-Language:',
      acceptLanguage,
      sanitizeAuthUrl(options.url)
    );

    uni.request({
      url: BASE_URL + options.url,
      method,
      data: requestData,
      responseType: settings.showBase64 ? 'arraybuffer' : 'text',
      header: requestHeader,
      timeout: settings.timeout || TIEM_OUT,
      complete: res => {
        // to do
        // if (!options.settings?.hideLoading) {
        //     uni.hideLoading()
        // }
        uni.stopPullDownRefresh();
      },
      success: res => {
        // console.log('options.url', options.url);
        // console.log('options', JSON.stringify(options));
        // console.log('res', JSON.stringify(res));
        if (Number(res.statusCode) === 401) {
          rejectUnauthorized(
            reject,
            res,
            requestSession,
            settings,
            options.url,
            requestId
          );
          return;
        }

        if (res.statusCode === 204) {
          resolve({ status: 'success', data: null });
          return;
        }

        let resData = res.data;
        if (typeof res.data === 'string' && /^[\[{]/.test(res.data.trim())) {
          try {
            resData = JSON.parse(res.data);
          } catch (error) {
            console.warn('[Request] JSON parse failed', options.url, error);
            reject(error);
            return;
          }
        }
        if (
          (resData === '' || resData === null || resData === undefined) &&
          res.statusCode >= 200 &&
          res.statusCode < 300
        ) {
          resolve({ status: 'success', data: null });
          return;
        }

        // App 端 res.data 可能仍是字符串，统一回传已解析对象，避免业务侧 unwrap 失败
        if (resData?.status === 'success') {
          if (options.url === '/login') {
            persistSessionCookie(res.cookies);
          }
          resolve(resData);
          return;
        }
        if (
          Number(resData?.code) === 401 ||
          Number(resData?.statusCode) === 401
        ) {
          rejectUnauthorized(
            reject,
            resData,
            requestSession,
            settings,
            options.url,
            requestId
          );
          return;
        }
        reject(resData);
      },
      fail: err => {
        console.log(
          '[Request] 请求失败:',
          requestId,
          sanitizeAuthUrl(options.url)
        );
        notifyRequestFail(err);
        console.log(
          '[Request] request failed:',
          requestId,
          err?.errMsg || err?.message || err
        );
        reject(err);
      },
    });
  });
}

export function uploadFile(options) {
  const settings = options.settings || {};
  const requestId = ++requestSequence;
  const requestSession = getAuthSessionSnapshot();

  if (!settings.hideLoading) {
    uni.showLoading({
      mask: true,
      title: $t('common.loading'),
    });
  }
  const TIEM_OUT = 5000;
  console.debug('[Request] 上传会话快照:', {
    requestId,
    url: sanitizeAuthUrl(options.url),
    hasToken: Boolean(requestSession.token),
    hasSessionCookie: Boolean(requestSession.sessionCookie),
  });

  // 获取动态配置的基础 URL
  let BASE_URL = getBaseUrl();

  // 检查是否已配置服务器地址（非 H5 环境）
  if (!checkServerConfigured()) {
    if (!settings.hideLoading) {
      uni.hideLoading();
    }
    return Promise.reject(new Error($t('common.apiServerNotConfigured')));
  }
  return new Promise((resolve, reject) => {
    const uploadFiles = Array.isArray(options?.data?.files)
      ? options.data.files
      : [];
    if (!options?.data?.filePath && !uploadFiles.length) {
      if (!settings.hideLoading) {
        uni.hideLoading();
      }
      reject();
      return;
    }
    const fileOptions = uploadFiles.length
      ? { files: uploadFiles }
      : {
          filePath: options.data.filePath,
          name: options?.data?.name || 'file',
        };
    uni.uploadFile({
      url: BASE_URL + options.url,
      ...fileOptions,
      formData: options?.data?.formData || {},
      header: getAuthHeaders({
        session: requestSession,
        header: {
          'X-Tenant-Id': uni.getStorageSync('tanentId'),
          'X-Solution-Id': uni.getStorageSync('solutionId'),
          ...settings.header,
        },
      }),
      timeout: settings.timeout || TIEM_OUT,
      complete: res => {
        // to do
        if (!settings.hideLoading) {
          uni.hideLoading();
        }
      },
      success: res => {
        if (Number(res?.statusCode) === 401) {
          rejectUnauthorized(
            reject,
            res,
            requestSession,
            settings,
            options.url,
            requestId
          );
          return;
        }

        if (res?.statusCode === 200) {
          // res.data: 开发者服务器返回的数据
          const resData =
            typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
          if (resData?.status === 'success') {
            resolve(resData);
            return;
          }
          const { code, message, data } = resData;
          if (code === 200) {
            resolve(data);
            return;
          }
          if (Number(code) === 401) {
            rejectUnauthorized(
              reject,
              resData,
              requestSession,
              settings,
              options.url,
              requestId
            );
            return;
          }
          if ([201, 202].indexOf(code) >= 0) {
            showNoticeModal({ title: getCodeMessage(code), icon: 'none' });
            uni.reLaunch({
              url: LOGIN_PATH,
            });
            clearAuthStorage();
          } else {
            reject(new Error(message || 'Error'));
          }
        } else {
          showNoticeModal({
            title: $t('common.apiRequestException'),
            icon: 'none',
            duration: 3000,
          });
          reject(res?.errMsg);
        }
      },
      fail: err => {
        notifyRequestFail(err);
        reject(err);
      },
    });
  });
}

export const GET = async (url, data, settings) => {
  return await fetch({
    url: encodeURI(url),
    data,
    method: 'GET',
    settings,
  });
};

export const POST = async (url, data, settings) => {
  return await fetch({
    url,
    data,
    method: 'POST',
    settings,
  });
};

export const PUT = async (url, data, settings) => {
  return await fetch({
    url,
    data,
    method: 'PUT',
    settings,
  });
};

export const DELETE = async (url, data, settings) => {
  return await fetch({
    url,
    data,
    method: 'DELETE',
    settings,
  });
};

export const UPLOAD = async (url, data, settings) => {
  return await uploadFile({
    url,
    data,
    settings,
  });
};
