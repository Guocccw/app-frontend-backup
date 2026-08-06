import JSZip from 'jszip';
import { useConfigStore } from '@/stores/config';
import { userInfoStore } from '@/stores/user';
import { handleUnauthorizedSession } from '@/utils/auth-session.js';
import {
  getAuthHeaders,
  getAuthSessionSnapshot,
} from '@/utils/auth-session-context.js';

const I18N_CACHE_DB_NAME = 'i18n_remote_cache';
const I18N_CACHE_STORE = 'zip_data';
const I18N_CACHE_KEY = 'menu_zip';

// ─── IndexedDB 缓存封装 ────────────────────────────────────────────

let _dbPromise = null;

function openI18nCacheDB() {
  if (_dbPromise) return _dbPromise;
  _dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    const req = indexedDB.open(I18N_CACHE_DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(I18N_CACHE_STORE)) {
        req.result.createObjectStore(I18N_CACHE_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      console.warn('[i18n-remote-loader] IndexedDB open failed', req.error);
      resolve(null);
    };
  });
  return _dbPromise;
}

async function getCachedI18nZip() {
  try {
    const db = await openI18nCacheDB();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction(I18N_CACHE_STORE, 'readonly');
      const req = tx.objectStore(I18N_CACHE_STORE).get(I18N_CACHE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function setCachedI18nZip(fileId, data) {
  try {
    const db = await openI18nCacheDB();
    if (!db) return;
    const tx = db.transaction(I18N_CACHE_STORE, 'readwrite');
    tx.objectStore(I18N_CACHE_STORE).put({ fileId, data }, I18N_CACHE_KEY);
  } catch (e) {
    console.warn('[i18n-remote-loader] IndexedDB write failed', e);
  }
}

// ─── 工具函数 ───────────────────────────────────────────────────────

function getApiBase() {
  try {
    const configStore = useConfigStore();
    const base = configStore.getRequestBaseUrl?.() || configStore.fullBaseUrl || '';
    return String(base).replace(/\/$/, '');
  } catch {
    return '';
  }
}

/**
 * 跨端下载远程语言包。
 * App 运行时不保证提供浏览器 fetch/blob，因此统一使用 uni.request 返回 ArrayBuffer。
 */
function downloadI18nZip(downloadUrl, requestSession) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: downloadUrl,
      method: 'GET',
      responseType: 'arraybuffer',
      header: getAuthHeaders({
        session: requestSession,
        header: {
          Accept: 'application/zip',
        },
      }),
      timeout: 120000,
      withCredentials: true,
      success: res => {
        const statusCode = Number(res?.statusCode || 0);
        if (statusCode === 401) {
          const invalidated = handleUnauthorizedSession({
            requestSession,
            requestUrl: downloadUrl,
          });
          if (invalidated) {
            userInfoStore().resetInMemoryState();
          }
          reject(new Error('语言包下载鉴权失效'));
          return;
        }
        if (statusCode < 200 || statusCode >= 300) {
          reject(new Error(`zip download failed, status: ${statusCode}`));
          return;
        }
        resolve(res.data);
      },
      fail: reject,
    });
  });
}

/**
 * 将 menu.json 的扁平 key 加上 "menu." 前缀。
 * { "home_home": "Home" } → { "menu.home_home": "Home" }
 */
function prefixMenuKeys(menuJson) {
  const result = {};
  if (!menuJson || typeof menuJson !== 'object') return result;
  for (const [key, value] of Object.entries(menuJson)) {
    result[`menu.${key}`] = value;
  }
  return result;
}

// ─── 主入口 ─────────────────────────────────────────────────────────

/**
 * 获取远程菜单翻译数据（带 IndexedDB 缓存）。
 *
 * 流程：
 * 1. 调用 clientDetail 接口获取 fileId
 * 2. 比对 IndexedDB 缓存中的 fileId，未变则直接返回
 * 3. 变化则下载 zip → 解压 menu.json → 加 menu. 前缀 → 缓存 → 返回
 *
 * @param {string} langCode - 语言编码，如 "zh-CN" / "en-US"
 * @returns {Promise<Record<string, string>>} 带 menu. 前缀的翻译键值对
 */
async function fetchMenuTranslationsOnce(langCode) {
  const normalizedLang = String(langCode || '').trim() || 'zh-CN';

  // 步骤 1：获取 fileId
  let fileId = '';
  try {
    const res = await uni.$API.login.getClientI18nVersionDetail({
      i18nClientCode: 'web',
      langCode: normalizedLang,
    });
    const data = res?.data || res;
    fileId = String(data?.fileId || data?.id || '').trim();
  } catch (e) {
    console.warn('[i18n-remote-loader] getClientI18nVersionDetail failed', e);
    return {};
  }

  if (!fileId) {
    console.warn('[i18n-remote-loader] no fileId returned');
    return {};
  }

  // 步骤 2：检查缓存
  const cached = await getCachedI18nZip();
  if (cached && cached.fileId === fileId && cached.data) {
    console.log('[i18n-remote-loader] cache hit, fileId:', fileId);
    return cached.data;
  }

  // 步骤 3：下载 zip 并解析
  try {
    const base = getApiBase();
    const requestSession = getAuthSessionSnapshot();
    const downloadUrl = `${base}/file/leapower-oss/download/${fileId}`;
    console.log('[i18n-remote-loader] downloading zip from:', downloadUrl);

    const zipData = await downloadI18nZip(downloadUrl, requestSession);
    console.log('[i18n-remote-loader] zip byte length:', zipData?.byteLength || 0);

    const zip = await JSZip.loadAsync(zipData);
    const jsonFileNames = Object.keys(zip.files).filter(
      name => !zip.files[name].dir && name.endsWith('.json')
    );
    console.log('[i18n-remote-loader] zip json files:', jsonFileNames);

    const allModules = {};
    for (const fileName of jsonFileNames) {
      const moduleName = fileName.replace(/\.json$/, '').split('/').pop();
      const text = await zip.files[fileName].async('text');
      try {
        allModules[moduleName] = JSON.parse(text);
      } catch (e) {
        console.warn('[i18n-remote-loader] JSON parse failed for:', fileName, e);
      }
    }

    // 提取 menu.json 并加前缀
    const prefixedMenu = prefixMenuKeys(allModules.menu);
    console.log('[i18n-remote-loader] prefixed menu keys count:', Object.keys(prefixedMenu).length);

    // 缓存结果（仅缓存 menu 翻译，其他模块按需扩展）
    await setCachedI18nZip(fileId, prefixedMenu);

    return prefixedMenu;
  } catch (e) {
    console.warn('[i18n-remote-loader] zip download/parse error:', e);
    return {};
  }
}

const inFlightTranslationRequests = new Map();

export function fetchMenuTranslations(langCode) {
  const normalizedLang = String(langCode || '').trim() || 'zh-CN';
  const existing = inFlightTranslationRequests.get(normalizedLang);
  if (existing) return existing;

  const request = fetchMenuTranslationsOnce(normalizedLang).finally(() => {
    if (inFlightTranslationRequests.get(normalizedLang) === request) {
      inFlightTranslationRequests.delete(normalizedLang);
    }
  });
  inFlightTranslationRequests.set(normalizedLang, request);
  return request;
}
