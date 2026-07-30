import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { pickFirst } from '@/pages/mine/scan/utils/scan-device.js';

function resolveAttachmentUrl(attachment = {}) {
  if (!attachment || typeof attachment !== 'object') return '';
  const direct = attachment.url || attachment.path || '';
  if (direct) return buildOssDownloadUrl(direct);
  const no = attachment.no || attachment.fileNo || attachment.ossNo || '';
  return no ? buildOssDownloadUrl(no) : '';
}

function normalizeMediaType(attachment = {}) {
  const type = String(
    attachment.type || attachment.objectType || attachment.fileType || ''
  ).toLowerCase();
  if (type.includes('video')) return 'video';
  // 无明确 type 时按扩展名识别视频，避免视频被当成图片渲染
  const name = String(
    attachment.name ||
      attachment.fileName ||
      attachment.url ||
      attachment.path ||
      attachment.no ||
      ''
  ).toLowerCase();
  if (/\.(mp4|mov|avi|m4v|webm|3gp)(\?|$)/i.test(name)) return 'video';
  return 'image';
}

function pushMediaItem(list, attachment) {
  const url = resolveAttachmentUrl(attachment);
  if (!url) return;
  list.push({
    type: normalizeMediaType(attachment),
    url,
  });
}

/** 解析设备图片/视频列表，无媒体时返回空数组 */
export function resolveEquipmentMediaList(equipment = {}) {
  const mediaList = [];
  const attachmentGroups = [
    equipment?.photo?.attachments,
    equipment?.video?.attachments,
    equipment?.videos?.attachments,
    equipment?.monitorVideo?.attachments,
    equipment?.attachmentPackage?.attachments,
    equipment?.images?.attachments,
    equipment?.mediaList,
    equipment?.attachments,
  ];

  attachmentGroups.forEach(group => {
    if (!Array.isArray(group)) return;
    group.forEach(item => pushMediaItem(mediaList, item));
  });

  const videoUrl = pickFirst(equipment, [
    'videoUrl',
    'monitorUrl',
    'monitorVideoUrl',
    'equipmentVideoUrl',
  ]);
  if (videoUrl) {
    mediaList.push({
      type: 'video',
      url: buildOssDownloadUrl(videoUrl),
    });
  }

  const seen = new Set();
  return mediaList.filter(item => {
    const key = `${item.type}:${item.url}`;
    if (!item.url || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
