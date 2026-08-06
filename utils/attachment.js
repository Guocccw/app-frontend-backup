
import { useConfigStore } from '@/stores/config';
import { $t } from '@/locale/index.js';
import { userInfoStore } from '@/stores/user';
import { handleUnauthorizedSession } from '@/utils/auth-session.js';
import {
  getAuthHeaders,
  getAuthSessionSnapshot,
} from '@/utils/auth-session-context.js';

/** 与老小程序 Util.DownloadAtt 一致：{baseUrl}/leapower-oss/download/{no} */
const OSS_DOWNLOAD_PATH = '/leapower-oss/download/';

/**
 * 获取 OSS 附件下载前缀（与 Web 端一致：{baseUrl}/leapower-oss/download/）
 * H5 开发走 Vite 代理 /lapi；App/小程序走登录后配置的服务器地址
 */
export function getOssDownloadPrefix() {
  const configStore = useConfigStore();
  const base =
    configStore.getRequestBaseUrl?.() || configStore.fullBaseUrl || '';
  if (!base) {
    return '';
  }
  return `${String(base).replace(/\/$/, '')}${OSS_DOWNLOAD_PATH}`;
}

/**
 * 将附件 no 转为可给 image 使用的完整 URL；已是 http(s) 则原样返回
 */
export function buildOssDownloadUrl(no) {
  if (no === undefined || no === null || no === '') {
    return '';
  }
  const value = String(no).trim();
  if (!value) {
    return '';
  }
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  const prefix = getOssDownloadPrefix();

  if (!prefix) {
    return value;
  }
  return `${prefix}${value}`;
}

/** App 本地临时路径转可访问 URL（图片/录音预览与播放共用） */
export function normalizeLocalMediaPath(path) {
  if (!path) {
    return '';
  }
  if (/^(https?:|blob:|data:|file:|wxfile:)/i.test(path)) {
    return path;
  }

  // #ifdef APP-PLUS
  try {
    return plus.io.convertLocalFileSystemURL(path);
  } catch (error) {
    return path;
  }
  // #endif

  return path;
}

// ========== 附件预览 / 下载（公共能力：图片、视频、kkfile 文档） ==========

/** 工具层 toast：走全局 common i18n */
function resolveAttachmentMessage(key, fallback) {
  const text = $t(key);
  return text && text !== key ? text : fallback;
}

/** 文档预览：App 请求 kkfile → kkfile 拉原文件 → 转预览 HTML → WebView 显示 */

/** 与老项目 Util.previewAtt 一致 */
const OSS_PREVIEW_PATH = '/leapower-oss/filePreview/';
/** 与老项目 preViewFile → kkfile/onlinePreview 一致 */
const KKFILE_PREVIEW_PATH = '/kkfile/onlinePreview';

/** 旧版 preViewFile 可在线预览的扩展名 */
const PREVIEW_FILE_EXT_LIST = [
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.pdf',
  '.txt',
];

/** App 文档预览页读取 payload 用（kkfile URL 较长，不宜放 navigateTo query） */
export const OSS_FILE_PREVIEW_STORAGE_KEY = '__oss_file_preview__';

/**
 * 预览流/组件 src 用 base（与 getOssDownloadPrefix 规则一致，可含 H5 /lapi 代理）
 */
function getPreviewApiBase() {
  const configStore = useConfigStore();
  const base =
    configStore.getRequestBaseUrl?.() || configStore.fullBaseUrl || '';
  return base ? String(base).replace(/\/$/, '') : '';
}

/**
 * kkfile 专用 base：须 http(s) 绝对地址（对齐旧 App getApiUrl）。
 * kkfile 服务端拉 filePreview 无法解析 /lapi 等相对路径，仅文档在线预览使用。
 */
function getKkfileApiBase() {
  const configStore = useConfigStore();
  const base = configStore.fullBaseUrl || '';
  if (!base || !/^https?:\/\//i.test(base)) {
    return '';
  }
  return String(base).replace(/\/$/, '');
}

/** 取文件扩展名（含点，对齐旧版 Util.getExtension） */
export function getFileExtension(fileName) {
  const name = String(fileName || '');
  const index = name.lastIndexOf('.');
  if (index < 0) {
    return '';
  }
  return name.substring(index);
}

/** 旧版 Util.previewAtt：{base}/leapower-oss/filePreview/{no}（视频流，无扩展名） */
export function buildOssPreviewAttUrl(no) {
  if (!no) {
    return '';
  }
  const base = getPreviewApiBase();
  if (!base) {
    return '';
  }
  return `${base}${OSS_PREVIEW_PATH}${no}`;
}

/**
 * kkfile 文档在线预览完整地址（type=file）。
 * 内层 filePreview、外层 kkfile 均须绝对地址。
 */
function buildKkfileDocumentPreviewUrl(no, fileName) {
  const base = getKkfileApiBase();
  if (!base || !no) {
    return '';
  }
  const ext = getFileExtension(fileName);
  const sourceUrl = `${base}${OSS_PREVIEW_PATH}${no}${ext}`;
  return `${base}${KKFILE_PREVIEW_PATH}?url=${encodeUrlForKkfile(sourceUrl)}`;
}

/** OSS 下载/预览请求头（与 api/service.js 鉴权一致） */
export function getOssRequestHeaders(requestSession = getAuthSessionSnapshot()) {
  return getAuthHeaders({
    session: requestSession,
    header: { 'Terminal-Type': 'APP' },
  });
}

/** 附件下载属于鉴权副通道，401 也必须复用主请求的会话失效处理。 */
export function handleOssUnauthorizedResponse(statusCode, requestSession, url) {
  if (Number(statusCode) !== 401) return false;

  const invalidated = handleUnauthorizedSession({
    requestSession,
    requestUrl: url,
  });
  if (invalidated) {
    userInfoStore().resetInMemoryState();
  }
  return true;
}

function encodeUtf8ToBase64(str) {
  try {
    if (typeof TextEncoder !== 'undefined' && typeof btoa === 'function') {
      const bytes = new TextEncoder().encode(str);
      let binary = '';
      bytes.forEach(byte => {
        binary += String.fromCharCode(byte);
      });
      return btoa(binary);
    }
  } catch (e) {
    /* 继续 fallback */
  }

  // eslint-disable-next-line no-undef
  const escaped = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16))
  );
  if (typeof btoa === 'function') {
    return btoa(escaped);
  }

  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let output = '';
  let index = 0;
  while (index < escaped.length) {
    const chr1 = escaped.charCodeAt(index++);
    const chr2 = escaped.charCodeAt(index++);
    const chr3 = escaped.charCodeAt(index++);
    const enc1 = chr1 >> 2;
    const enc2 = ((chr1 & 3) << 4) | (chr2 >> 4);
    let enc3 = ((chr2 & 15) << 2) | (chr3 >> 6);
    let enc4 = chr3 & 63;
    if (Number.isNaN(chr2)) {
      enc3 = 64;
      enc4 = 64;
    } else if (Number.isNaN(chr3)) {
      enc4 = 64;
    }
    output +=
      chars.charAt(enc1) +
      chars.charAt(enc2) +
      chars.charAt(enc3) +
      chars.charAt(enc4);
  }
  return output;
}

function encodeUrlForKkfile(url) {
  try {
    if (typeof btoa === 'function') {
      return btoa(url);
    }
  } catch (e) {
    /* 非 H5 走下方 fallback */
  }
  // #ifdef APP-PLUS
  if (typeof plus !== 'undefined' && plus.base64?.encode) {
    return plus.base64.encode(url);
  }
  // #endif
  // 鸿蒙无 plus 对象，走下方 encodeUtf8ToBase64
  return encodeUtf8ToBase64(url);
}

/** 是否属于旧版 preViewFile 白名单扩展名 */
export function canPreviewOssFile(fileName) {
  const ext = getFileExtension(fileName).toLowerCase();
  return PREVIEW_FILE_EXT_LIST.includes(ext);
}

function openKkfilePreview(kkUrl, title) {
  // #ifdef H5
  window.open(kkUrl, '_blank');
  // #endif
  // #ifndef H5
  openKkfilePreviewInApp(kkUrl, title);
  // #endif
}

/** 应用内打开 kkfile（H5 iframe / App web-view），用于学习页等需返回后继续业务的场景 */
export function openKkfilePreviewInApp(kkUrl, title) {
  if (!kkUrl) {
    const failMsg = resolveAttachmentMessage(
      'common.attachmentOpenFail',
      '无法打开附件'
    );
    showNoticeModal({ title: failMsg, icon: 'none' });
    return;
  }
  uni.setStorageSync(OSS_FILE_PREVIEW_STORAGE_KEY, {
    title: title || '',
    url: kkUrl,
  });
  uni.navigateTo({
    url: '/pages/common/oss-file-preview',
    fail: () => {
      uni.removeStorageSync(OSS_FILE_PREVIEW_STORAGE_KEY);
      const failMsg = resolveAttachmentMessage(
        'common.attachmentOpenFail',
        '无法打开附件'
      );
      showNoticeModal({ title: failMsg, icon: 'none' });
    },
  });
}

/**
 * 文档类附件应用内预览（对齐归档 filepreview → kkfile/onlinePreview）
 * @param {{ no: string, name?: string, title?: string }} options
 */
export function previewOssDocumentInApp({ no, name, title }) {
  const failMsg = resolveAttachmentMessage(
    'common.attachmentOpenFail',
    '无法打开附件'
  );
  const unsupportedMsg = resolveAttachmentMessage(
    'common.attachmentPreviewUnsupported',
    '暂不支持预览'
  );
  if (!no) {
    showNoticeModal({ title: failMsg, icon: 'none' });
    return false;
  }
  const fileName = name || '';
  if (!canPreviewOssFile(fileName)) {
    showNoticeModal({ title: unsupportedMsg, icon: 'none' });
    return false;
  }
  const kkUrl = buildKkfileDocumentPreviewUrl(no, fileName);
  if (!kkUrl) {
    // 常见于未配置绝对 fullBaseUrl：kkfile 拉文件需要 http(s) 源地址
    showNoticeModal({ title: failMsg, icon: 'none' });
    return false;
  }
  openKkfilePreviewInApp(kkUrl, title || fileName);
  return true;
}

/** 旧版 HorbigVideo：独立视频页，src 为 previewAtt(no) */
function openOssVideoPreview(no, title) {
  uni.navigateTo({
    url: `/pages/common/oss-video-preview?no=${encodeURIComponent(no)}&title=${encodeURIComponent(title || '')}`,
    fail: () => {
      const failMsg = resolveAttachmentMessage(
        'common.attachmentVideoOpenFail',
        '无法打开视频'
      );
      showNoticeModal({ title: failMsg, icon: 'none' });
    },
  });
}

/**
 * 下载 OSS 附件（对齐旧版 downloadAtt → getAppFunction download_file）
 * @param {{ no: string, name?: string }} options
 * @returns {Promise<boolean>}
 */
export function downloadOssAttachment({ no, name }) {
  const failMsg = resolveAttachmentMessage(
    'common.attachmentDownloadFail',
    '下载失败'
  );
  const successMsg = resolveAttachmentMessage(
    'common.attachmentDownloadSuccess',
    '下载成功'
  );
  const loadingMsg = resolveAttachmentMessage(
    'common.attachmentDownloading',
    '下载中...'
  );

  return new Promise(resolve => {
    const url = buildOssDownloadUrl(no);
    if (!url) {
      showNoticeModal({ title: failMsg, icon: 'none' });
      resolve(false);
      return;
    }

    const fileName = name || 'download';
    uni.showLoading({ title: loadingMsg, mask: true });
    const requestSession = getAuthSessionSnapshot();

    // #ifdef H5
    fetch(url, {
      headers: getAuthHeaders({
        session: requestSession,
        header: { 'Terminal-Type': 'APP' },
      }),
      credentials: 'include',
    })
      .then(res => {
        if (handleOssUnauthorizedResponse(res.status, requestSession, url)) {
          throw new Error('附件下载鉴权失效');
        }
        if (!res.ok) {
          throw new Error('download failed');
        }
        return res.blob();
      })
      .then(blob => {
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = fileName;
        anchor.click();
        URL.revokeObjectURL(objectUrl);
        showDownloadSuccessToast(successMsg);
        resolve(true);
      })
      .catch(() => {
        showNoticeModal({ title: failMsg, icon: 'none' });
        resolve(false);
      })
      .finally(() => {
        uni.hideLoading();
      });
    return;
    // #endif

    uni.downloadFile({
      url,
      header: getAuthHeaders({
        session: requestSession,
        header: { 'Terminal-Type': 'APP' },
      }),
      success: res => {
        if (handleOssUnauthorizedResponse(res.statusCode, requestSession, url)) {
          showNoticeModal({ title: failMsg, icon: 'none' });
          resolve(false);
          return;
        }
        if (res.statusCode !== 200 || !res.tempFilePath) {
          showNoticeModal({ title: failMsg, icon: 'none' });
          resolve(false);
          return;
        }

        // #ifdef MP-WEIXIN
        uni.saveFile({
          tempFilePath: res.tempFilePath,
          success: () => {
            showDownloadSuccessToast(successMsg);
            resolve(true);
          },
          fail: () => {
            showNoticeModal({ title: failMsg, icon: 'none' });
            resolve(false);
          },
        });
        // #endif

        // #ifndef MP-WEIXIN
        uni.saveFile({
          tempFilePath: res.tempFilePath,
          success: () => {
            showDownloadSuccessToast(successMsg);
            resolve(true);
          },
          fail: () => {
            showDownloadSuccessToast(successMsg);
            resolve(true);
          },
        });
        // #endif
      },
      fail: () => {
        showNoticeModal({ title: failMsg, icon: 'none' });
        resolve(false);
      },
      complete: () => {
        uni.hideLoading();
      },
    });
  });
}

/** App 端 icon:success 可能显示系统英文，统一用文字 toast */
function showDownloadSuccessToast(title) {
  showNoticeModal({ title, icon: 'none' });
}

/**
 * 附件预览（对齐旧版 Util.preViewFile）
 * @param {{ no: string, type?: string, name?: string }} options
 */
export function previewOssAttachment({ no, type, name }) {
  const failMsg = resolveAttachmentMessage(
    'common.attachmentOpenFail',
    '无法打开附件'
  );
  const unsupportedMsg = resolveAttachmentMessage(
    'common.attachmentPreviewUnsupported',
    '暂不支持预览'
  );

  const showFail = () => showNoticeModal({ title: failMsg, icon: 'none' });
  const showUnsupported = () =>
    showNoticeModal({ title: unsupportedMsg, icon: 'none' });

  if (!no) {
    showFail();
    return;
  }

  const fileType = String(type || '').toLowerCase();
  const fileName = name || '';

  // 旧版 type === picture
  if (fileType === 'picture') {
    const url = buildOssDownloadUrl(no);
    if (!url) {
      showFail();
      return;
    }
    uni.previewImage({ urls: [url], current: url });
    return;
  }

  // 旧版 type === video → HorbigVideo，src 为 previewAtt(no)
  if (fileType === 'video') {
    const url = buildOssPreviewAttUrl(no);
    if (!url) {
      showFail();
      return;
    }
    openOssVideoPreview(no, fileName);
    return;
  }
  // 旧版 type === file（type 为空时不兜底，与 preViewFile 一致）
  if (fileType === 'file') {
    if (!canPreviewOssFile(fileName)) {
      showUnsupported();
      return;
    }
    const kkUrl = buildKkfileDocumentPreviewUrl(no, fileName);
    if (!kkUrl) {
      showFail();
      return;
    }
    openKkfilePreview(kkUrl, fileName);
    return;
  }

  showUnsupported();
}
