import { buildOssDownloadUrl } from '@/utils/attachment.js';

function resolveAttachmentNo(row) {
  const nested = row?.attachment || row?.file || null;
  const no =
    row?.no ??
    row?.fileNo ??
    row?.ossNo ??
    row?.attachmentNo ??
    nested?.no ??
    nested?.fileNo ??
    nested?.ossNo ??
    '';
  if (no === undefined || no === null || no === '') {
    return '';
  }
  return String(no).trim();
}

function resolveAttachmentDirectUrl(row) {
  const nested = row?.attachment || row?.file || null;
  return (
    row?.url ||
    row?.path ||
    row?.fileUrl ||
    row?.fullPath ||
    row?.attachmentUrl ||
    nested?.url ||
    nested?.path ||
    nested?.fileUrl ||
    ''
  );
}

/** 对齐隐患附件：优先 http(s)，否则用 no 拼 OSS 下载地址 */
function resolveAttachmentPlayUrl(row) {
  const direct = String(resolveAttachmentDirectUrl(row) || '').trim();
  if (/^https?:\/\//i.test(direct)) {
    return direct;
  }
  const no = resolveAttachmentNo(row) || direct;
  return buildOssDownloadUrl(no) || '';
}

function resolveAttachmentDuration(row) {
  const nested = row?.attachment || row?.file || null;
  return (
    row?.duration ??
    row?.fileDuration ??
    row?.durationSec ??
    row?.time ??
    nested?.duration ??
    nested?.fileDuration ??
    nested?.durationSec ??
    0
  );
}

export function normalizeAttachmentRows(source) {
  const rows = source?.attachments || source?.attachmentList || [];
  if (!Array.isArray(rows)) return [];

  return rows
    .map((row, index) => {
      const no = resolveAttachmentNo(row);
      const url = resolveAttachmentPlayUrl(row);

      if (!url) return null;

      return {
        id: row?.id || `${no || index}`,
        url,
        no,
        name: row?.name || row?.fileName || '',
        duration: resolveAttachmentDuration(row),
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
