import { useConfigStore } from '@/stores/config';

/** 与老小程序 Util.DownloadAtt 一致：{baseUrl}/leapower-oss/download/{no} */
const OSS_DOWNLOAD_PATH = '/leapower-oss/download/';

/**
 * 获取 OSS 附件下载前缀（与 Web 端一致：{baseUrl}/leapower-oss/download/）
 * H5 开发走 Vite 代理 /lapi；App/小程序走登录后配置的服务器地址
 */
export function getOssDownloadPrefix() {
  const configStore = useConfigStore();
  const base = configStore.getRequestBaseUrl?.() || configStore.fullBaseUrl || '';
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
