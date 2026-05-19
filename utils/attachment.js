import { useConfigStore } from '@/stores/config';

/** 与老小程序 Util.DownloadAtt 一致：{baseUrl}/leapower-oss/download/{no} */
const OSS_DOWNLOAD_PATH = '/leapower-oss/download/';

/**
 * 获取 OSS 附件下载前缀（依赖登录后 configStore 中的服务器地址）
 */
export function getOssDownloadPrefix() {
  const configStore = useConfigStore();
  // const base = configStore.fullBaseUrl || '';
  const base = 'https://www.icplant.com/tongchuan/';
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
