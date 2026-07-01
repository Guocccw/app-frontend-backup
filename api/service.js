import { $t, getStoredLanguageId } from '@/locale/index.js';
import { useConfigStore } from '@/stores/config';
import {
  getFixedProductionBaseUrl,
  isFixedProductionEnvSelected,
} from '@/utils/server-config';

const LOGIN_PATH = '/pages/login/login';
let isRedirectingToLogin = false;

const LANGUAGE_ID_TO_I18N_LANG = {
  zh_CN: 'zh-CN',
  en_US: 'en-US',
};

/** 请求头 i18n-lang：App/小程序无 localStorage，须走 uni 存储 */
function getI18nLangHeader() {
  return LANGUAGE_ID_TO_I18N_LANG[getStoredLanguageId()] || 'zh-CN';
}

function getCodeMessage(code) {
  const codeMessageKey = {
    200: 'common.request.apiService.8fae11',
    201: 'common.request.apiService.1f8300',
    202: 'common.request.apiService.db1210',
    204: 'common.request.apiService.2c00ba',
    400: 'common.request.apiService.8e8c26',
    401: 'common.request.apiService.205bdd',
    403: 'common.request.apiService.3c8c3d',
    404: 'common.request.apiService.e69d26',
    406: 'common.request.apiService.e7b4d8',
    410: 'common.request.apiService.ab8149',
    422: 'common.request.apiService.ca2946',
    500: 'common.request.apiService.db3051',
    502: 'common.request.apiService.970cd5',
    503: 'common.request.apiService.bb411a',
    504: 'common.request.apiService.604150',
    614: 'common.request.apiService.1096df',
  };
  return codeMessageKey[code] ? $t(codeMessageKey[code]) : undefined;
}

function clearAuthStorage() {
  uni.removeStorageSync('token');
  uni.removeStorageSync('userInfo');
  uni.removeStorageSync('menuPermissions');
  uni.removeStorageSync('tanentId');
  uni.removeStorageSync('solutionId');
}

function isLoginPage() {
  try {
    const pages = getCurrentPages();
    const current = pages[pages.length - 1];
    return current?.route ? `/${current.route}` === LOGIN_PATH : false;
  } catch (e) {
    return false;
  }
}

function redirectToLoginOnUnauthorized() {
  clearAuthStorage();
  if (isRedirectingToLogin || isLoginPage()) return;

  isRedirectingToLogin = true;
  uni.showToast({ title: getCodeMessage(401), icon: 'none' });
  uni.reLaunch({
    url: LOGIN_PATH,
    complete: () => {
      setTimeout(() => {
        isRedirectingToLogin = false;
      }, 1000);
    },
  });
}

function rejectUnauthorized(reject, payload) {
  redirectToLoginOnUnauthorized();
  reject(payload || new Error(getCodeMessage(401)));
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
  // H5 环境：开发走代理，生产走配置；选中固定生产环境时直连该地址
  if (import.meta.env.DEV) {
    if (isFixedProductionEnvSelected()) {
      const fixedUrl = getFixedProductionBaseUrl();
      console.log('[Request] H5 开发环境，已选固定生产环境:', fixedUrl);
      return fixedUrl;
    }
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
  const token = uni.getStorageSync('token');

  // 获取动态配置的基础 URL
  let BASE_URL = getBaseUrl();
  const TIEM_OUT = 120000;

  // 非 H5 环境：检查是否已配置服务器地址
  // #ifndef H5
  if (!BASE_URL) {
    console.warn('[Request] 服务器地址未配置，跳过请求:', options.url);
    return Promise.reject(new Error($t('common.request.apiService.ad81a9')));
  }
  // #endif

  let ContentType =
    options?.settings?.ContentType || 'application/json; charset=UTF-8';
  if (options.settings?.noContentType) {
    ContentType = '';
  }
  return new Promise((resolve, reject) => {
    const method = (options.method || 'GET').toUpperCase();
    let requestData = options.data || {};
    // POST 根为 JSON 数组时，部分运行时必须显式序列化，否则网关/后端无法按 List 解析
    if (method === 'POST' && Array.isArray(requestData)) {
      requestData = JSON.stringify(requestData);
    }
    const requestHeader = {
      'Terminal-Type': 'APP',
      'Content-Type': ContentType,
      ...(token ? { Authentication: token } : {}),
      ...(options?.settings?.header || {}),
      'i18n-lang': getI18nLangHeader(),

      // 'X-Tenant-Id': uni.getStorageSync('tanentId'),
      // 'X-Solution-Id': uni.getStorageSync('solutionId')
    };
    const acceptLanguage =
      requestHeader['Accept-Language'] ||
      requestHeader['accept-language'] ||
      '未设置';
    console.log('[Request] Accept-Language:', acceptLanguage, options.url);

    uni.request({
      url: BASE_URL + options.url,
      method,
      data: requestData,
      responseType: options.settings?.showBase64 ? 'arraybuffer' : 'text',
      header: requestHeader,
      timeout: options.settings?.timeout || TIEM_OUT,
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
        if (res.statusCode === 401) {
          rejectUnauthorized(reject, res);
          return;
        }

        if (res.statusCode === 204) {
          resolve({ status: 'success', data: null });
          return;
        }

        const resData =
          typeof res.data === 'string' && /^[\[{]/.test(res.data.trim())
            ? JSON.parse(res.data)
            : res.data;
        if (
          (resData === '' || resData === null || resData === undefined) &&
          res.statusCode >= 200 &&
          res.statusCode < 300
        ) {
          resolve({ status: 'success', data: null });
          return;
        }

        if (resData.status === 'success') {
          resolve(res.data);
          return;
        }
        if (
          Number(resData?.code) === 401 ||
          Number(resData?.statusCode) === 401
        ) {
          rejectUnauthorized(reject, resData);
          return;
        }
        reject(resData);
      },
      fail: err => {
        console.log(BASE_URL + options.url);
        uni.showToast({
          title: $t('common.request.apiService.ae6fb7'),
          icon: 'none',
          duration: 3000,
        });
        console.log('[Request] request failed', err);
        reject(err);
      },
    });
  });
}

export function uploadFile(options) {
  if (!options?.settings?.hideLoading) {
    uni.showLoading({
      mask: true,
      title: $t('common.loading'),
    });
  }
  const TIEM_OUT = 5000;

  // 获取动态配置的基础 URL
  let BASE_URL = getBaseUrl();

  // 检查是否已配置服务器地址（非 H5 环境）
  if (!checkServerConfigured()) {
    if (!options?.settings?.hideLoading) {
      uni.hideLoading();
    }
    return Promise.reject(new Error($t('common.request.apiService.ad81a9')));
  }
  return new Promise((resolve, reject) => {
    const uploadFiles = Array.isArray(options?.data?.files)
      ? options.data.files
      : [];
    if (!options?.data?.filePath && !uploadFiles.length) {
      if (!options?.settings?.hideLoading) {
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
      header: {
        Authentication: uni.getStorageSync('token'),
        'X-Tenant-Id': uni.getStorageSync('tanentId'),
        'X-Solution-Id': uni.getStorageSync('solutionId'),
        ...(options?.settings?.header || {}),
      },
      timeout: options.settings?.timeout || TIEM_OUT,
      complete: res => {
        // to do
        if (!options?.settings?.hideLoading) {
          uni.hideLoading();
        }
      },
      success: res => {
        if (res?.statusCode === 401) {
          rejectUnauthorized(reject, res);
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
            rejectUnauthorized(reject, resData);
            return;
          }
          if ([201, 202].indexOf(code) >= 0) {
            uni.showToast({ title: getCodeMessage(code), icon: 'none' });
            uni.reLaunch({
              url: LOGIN_PATH,
            });
            clearAuthStorage();
          } else {
            reject(new Error(message || 'Error'));
          }
        } else {
          uni.showToast({
            title: $t('common.request.apiService.ae6fb7'),
            icon: 'none',
            duration: 3000,
          });
          reject(res?.errMsg);
        }
      },
      fail: err => {
        uni.showToast({
          title: $t('common.request.apiService.ae6fb7'),
          icon: 'none',
          duration: 3000,
        });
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
