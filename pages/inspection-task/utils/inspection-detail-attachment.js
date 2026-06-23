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

export function formatAudioDuration(seconds) {
  const sec = Math.max(0, Math.round(Number(seconds) || 0));
  if (sec <= 0) return '0"';
  if (sec >= 60) {
    const pad = n => String(n).padStart(2, '0');
    return `${Math.floor(sec / 60)}'${pad(sec % 60)}"`;
  }
  return `${sec}"`;
}
