import { buildOssDownloadUrl } from '@/utils/attachment.js';

export function normalizeAttachmentRows(source) {
  const rows = source?.attachments || source?.attachmentList || [];
  if (!Array.isArray(rows)) return [];

  return rows
    .map((row, index) => {
      const no = row?.no || row?.fileNo || row?.ossNo || '';
      const url =
        row?.url ||
        row?.path ||
        row?.fileUrl ||
        row?.fullPath ||
        buildOssDownloadUrl(no);

      if (!url) return null;

      return {
        id: row?.id || `${no || index}`,
        url,
        name: row?.name || row?.fileName || '',
        duration: row?.duration || row?.fileDuration || row?.time || 0,
        size: row?.size || row?.fileSize || 0,
      };
    })
    .filter(Boolean);
}

export function pickAttachmentUrls(source) {
  return normalizeAttachmentRows(source).map(item => item.url);
}

/** 附件 duration 可能是秒或毫秒，统一成秒；录音上限 60 秒 */
export function resolveAudioDurationSeconds(raw) {
  const num = Number(raw) || 0;
  if (num <= 0) return 0;
  // 大于 1000 按毫秒处理（如 12000 → 12 秒）
  const sec = num > 1000 ? Math.round(num / 1000) : Math.round(num);
  return Math.min(60, Math.max(0, sec));
}

/** 展示如 12''（不足 1 分钟）或 1'05'' */
export function formatAudioDuration(seconds) {
  const sec = resolveAudioDurationSeconds(seconds);
  if (sec <= 0) return '0\'\'';
  if (sec >= 60) {
    const pad = n => String(n).padStart(2, '0');
    return `${Math.floor(sec / 60)}'${pad(sec % 60)}''`;
  }
  return `${sec}''`;
}
