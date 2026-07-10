import {
  buildAttachmentPackage,
  uploadBugReportMedia,
} from '@/pages/hidden-danger-manage/utils/bug-report-attachment.js';

export { buildAttachmentPackage, uploadBugReportMedia };

/** 待执行页图片：兼容本地 temp 路径与已上传远程 URL */
export function normalizePendingExecImageItems(images = []) {
  return (images || [])
    .map((item, index) => {
      if (!item) {
        return null;
      }
      if (typeof item === 'object') {
        return item;
      }
      const path = String(item).trim();
      if (!path) {
        return null;
      }
      const isRemote = /^https?:\/\//i.test(path);
      return {
        url: path,
        previewUrl: path,
        filePath: isRemote ? '' : path,
        fileName: `image-${index}.jpg`,
      };
    })
    .filter(Boolean);
}

export function resolvePendingExecImageUrl(item) {
  if (!item) {
    return '';
  }
  if (typeof item === 'string') {
    return item;
  }
  return item.previewUrl || item.url || item.filePath || '';
}
