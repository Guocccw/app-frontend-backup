import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { useConfigStore } from '@/stores/config';
import { $t } from '@/locale';

const BUG_REPORT_OSS_SERVICE = 'imom-business-equipment';
const BUG_REPORT_OSS_MENU = 'opBugManage';

function getRequestBaseUrl() {
  const configStore = useConfigStore();
  return (
    configStore.getRequestBaseUrl?.() ||
    configStore.fullBaseUrl ||
    ''
  ).replace(/\/$/, '');
}

/** 与旧版 attadd upload opBugManage 对称的 OSS 下载地址 */
export function buildBugReportOssDownloadUrl(no) {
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

  const base = getRequestBaseUrl();

  if (!base) {
    return buildOssDownloadUrl(value);
  }

  const encoded = encodeURIComponent(value);
  return `${base}/file/leapower-oss/download/${BUG_REPORT_OSS_SERVICE}/${BUG_REPORT_OSS_MENU}?no=${encoded}`;
}

/** App 本地临时路径转可访问 URL（图片/录音预览与播放共用） */
export function normalizeLocalImagePath(path) {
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

/** 本地临时路径（选图/上传前预览），不应被当作 OSS no 拼远程地址 */
function isLocalPreviewPath(path) {
  if (!path) {
    return false;
  }
  const value = String(path).trim();
  if (!value) {
    return false;
  }
  if (/^(blob:|data:|file:|wxfile:)/i.test(value)) {
    return true;
  }
  if (!/^https?:\/\//i.test(value)) {
    return true;
  }
  return false;
}

function resolveUploadedAttachmentNo(uploaded) {
  return resolveAttachmentNo(uploaded) || '';
}

/** 登记页图片展示：本地 temp 路径 / 已上传 OSS no */
export function resolveBugReportImageUrl(item) {
  if (!item) {
    return '';
  }
  if (typeof item === 'string') {
    if (isLocalPreviewPath(item)) {
      return normalizeLocalImagePath(item);
    }
    return (
      buildBugReportOssDownloadUrl(item) || buildOssDownloadUrl(item) || item
    );
  }

  const previewPath = item.previewUrl || item.filePath || item.url;
  if (isLocalPreviewPath(previewPath)) {
    const localUrl = normalizeLocalImagePath(previewPath);
    if (localUrl) {
      return localUrl;
    }
  }

  const no = resolveAttachmentNo(item.attachment) || resolveAttachmentNo(item);
  if (no) {
    const remoteUrl =
      (item.url && /^https?:\/\//i.test(String(item.url))
        ? String(item.url).trim()
        : '') ||
      buildBugReportOssDownloadUrl(no) ||
      buildOssDownloadUrl(no);
    if (remoteUrl) {
      return remoteUrl;
    }
  }

  return normalizeLocalImagePath(previewPath);
}

/** 合并 tempFiles 与 tempFilePaths，避免部分端只返回其中一种 */
export function collectChooseImagePaths(res, limit = 9) {
  const tempFiles = Array.isArray(res?.tempFiles) ? res.tempFiles : [];
  const tempFilePaths = Array.isArray(res?.tempFilePaths)
    ? res.tempFilePaths
    : [];
  const count = Math.min(
    Math.max(tempFiles.length, tempFilePaths.length),
    limit
  );
  const paths = [];

  for (let i = 0; i < count; i += 1) {
    const fileItem = tempFiles[i];
    let path =
      (typeof fileItem === 'string' ? fileItem : '') ||
      fileItem?.path ||
      fileItem?.tempFilePath ||
      tempFilePaths[i];
    // H5 部分端 tempFiles 仅返回 File 对象，需自行生成 blob 预览地址
    if (
      !path &&
      typeof File !== 'undefined' &&
      fileItem instanceof File
    ) {
      path = URL.createObjectURL(fileItem);
    }
    if (path) {
      paths.push(path);
    }
  }

  return paths;
}

export function createLocalImageItem(filePath, fileName) {
  const normalizedPath = normalizeLocalImagePath(filePath);
  return {
    url: normalizedPath,
    filePath: normalizedPath,
    previewUrl: normalizedPath,
    fileName:
      fileName || filePath.split('/').pop() || `image_${Date.now()}.jpg`,
    attachment: null,
  };
}

export function createRemoteImageItem(att) {
  const no = resolveAttachmentNo(att) || att?.no || '';
  const attachment = {
    id: att?.id ?? null,
    name: att?.name || att?.fileName || '',
    no,
    type: att?.type || 'picture',
    size: att?.size || att?.fileSize || 0,
    status: att?.status || 'success',
  };
  const url =
    resolveAttachmentUrl({ ...att, no }) ||
    buildBugReportOssDownloadUrl(no) ||
    buildOssDownloadUrl(no);
  return {
    url,
    attachment,
  };
}

function resolveAttachmentNo(att) {
  const nested = att?.attachment || att?.file || null;
  const no =
    att?.no ??
    att?.fileNo ??
    att?.ossNo ??
    att?.attachmentNo ??
    nested?.no ??
    nested?.fileNo ??
    nested?.ossNo ??
    '';
  if (no === undefined || no === null || no === '') {
    return '';
  }
  return String(no).trim();
}

function resolveAttachmentDirectUrl(att) {
  const nested = att?.attachment || att?.file || null;
  return (
    att?.url ||
    att?.path ||
    att?.fileUrl ||
    att?.fullPath ||
    att?.attachmentUrl ||
    nested?.url ||
    nested?.path ||
    nested?.fileUrl ||
    ''
  );
}

function resolveAttachmentUrl(att) {
  const directUrl = resolveAttachmentDirectUrl(att);
  if (directUrl && /^https?:\/\//i.test(String(directUrl))) {
    return String(directUrl).trim();
  }

  const no = resolveAttachmentNo(att);
  return (
    buildBugReportOssDownloadUrl(no) ||
    buildOssDownloadUrl(no || directUrl) ||
    (directUrl ? String(directUrl).trim() : '')
  );
}

function hasAudioExtension(text) {
  return /\.(mp3|aac|wav|m4a|ogg|webm|amr)(\?|$)/i.test(String(text || ''));
}

function hasAudioMime(att) {
  const mime = String(
    att?.mimeType || att?.contentType || att?.fileType || ''
  ).toLowerCase();
  return /^audio\//.test(mime);
}

function isAudioLikeAttachment(att) {
  const type = String(att?.type || att?.objectType || '').toLowerCase();
  if (type === 'audio' || type === 'video' || type === 'file') {
    return true;
  }
  if (hasAudioMime(att)) {
    return true;
  }
  const name = att?.name || att?.fileName || att?.no || '';
  if (hasAudioExtension(name)) {
    return true;
  }
  return hasAudioExtension(resolveAttachmentDirectUrl(att));
}

function isPictureAttachment(att) {
  if (isAudioLikeAttachment(att)) {
    return false;
  }
  const type = String(att?.type || att?.objectType || '').toLowerCase();
  if (type === 'picture' || type === 'image') {
    return true;
  }
  const mime = String(att?.mimeType || att?.contentType || '').toLowerCase();
  if (/^image\//.test(mime)) {
    return true;
  }
  const name = att?.name || att?.fileName || '';
  return /\.(png|jpe?g|gif|webp|bmp)(\?|$)/i.test(name);
}

function collectPackageAttachments(pkg) {
  if (!pkg) {
    return [];
  }
  if (Array.isArray(pkg.attachments)) {
    return pkg.attachments;
  }
  if (Array.isArray(pkg.attachmentList)) {
    return pkg.attachmentList;
  }
  return [];
}

function formatAttachmentDuration(att) {
  const pad = n => String(n).padStart(2, '0');
  const sec = Number(att?.duration ?? att?.fileDuration ?? att?.durationSec);
  if (!Number.isFinite(sec) || sec <= 0) {
    return '';
  }
  return sec >= 60 ? `${Math.floor(sec / 60)}'${pad(sec % 60)}` : `${sec}"`;
}

function createRemoteAudioAttachment(att) {
  const durationSec = Number(
    att?.duration ?? att?.fileDuration ?? att?.durationSec
  );
  return {
    id: att?.id ?? null,
    name: att?.name || att?.fileName || '',
    no: resolveAttachmentNo(att),
    type: 'audio',
    size: att?.size || att?.fileSize || 0,
    status: att?.status || 'success',
    ...(Number.isFinite(durationSec) && durationSec > 0
      ? { duration: durationSec, fileDuration: durationSec }
      : {}),
  };
}

/** 附件包：图片列表 + 首条语音（no 转 OSS 地址） */
export function parseBugReportAttachments(pkg) {
  const images = [];
  let audioUrl = '';
  let audioDuration = '';
  let audioAttachment = null;
  const attachments = collectPackageAttachments(pkg);

  for (const att of attachments) {
    if (isPictureAttachment(att)) {
      const item = createRemoteImageItem({
        ...att,
        no: resolveAttachmentNo(att) || att?.no,
      });
      if (item.url) {
        images.push(item);
      }
      continue;
    }
    if (audioUrl) {
      continue;
    }
    const url = resolveAttachmentUrl(att);
    if (!url) {
      continue;
    }
    // 隐患登记附件包仅含图片 + 单条语音；非图片且能解析 URL 的首个附件视为语音
    if (isAudioLikeAttachment(att) || !isPictureAttachment(att)) {
      audioUrl = url;
      audioAttachment = createRemoteAudioAttachment(att);
      audioDuration = formatAttachmentDuration(att);
    }
  }
  return { images, audioUrl, audioDuration, audioAttachment };
}

export function buildAttachmentMeta(uploaded, fallbackName) {
  const no = resolveUploadedAttachmentNo(uploaded);
  return {
    id: null,
    name: uploaded?.fileName || uploaded?.name || fallbackName,
    no: no || undefined,
    type: uploaded?.objectType || uploaded?.type || 'picture',
    size: uploaded?.fileSize || uploaded?.size || 0,
    status: 'success',
  };
}

export function buildAttachmentPackage({
  packageId,
  orgId,
  images = [],
  audioAttachment = null,
}) {
  const attachments = images
    .filter(item => item?.attachment?.no)
    .map(item => ({
      id: item.attachment.id ?? null,
      name: item.attachment.name,
      no: item.attachment.no,
      type: item.attachment.type || 'picture',
      size: item.attachment.size || 0,
      status: item.attachment.status || 'success',
    }));

  if (audioAttachment?.no) {
    const audioPayload = {
      id: audioAttachment.id ?? null,
      name: audioAttachment.name,
      no: audioAttachment.no,
      type: 'audio',
      size: audioAttachment.size || 0,
      status: audioAttachment.status || 'success',
    };
    const durationSec = Number(
      audioAttachment.duration ??
        audioAttachment.fileDuration ??
        audioAttachment.durationSec
    );
    if (Number.isFinite(durationSec) && durationSec > 0) {
      audioPayload.duration = durationSec;
      audioPayload.fileDuration = durationSec;
    }
    attachments.push(audioPayload);
  }

  return {
    id: packageId ?? null,
    orgId,
    attachments,
  };
}

function applyUploadedAttachmentMeta(
  item,
  uploaded,
  fallbackName,
  fallbackType
) {
  const localPreview = item.previewUrl || item.filePath || item.url;
  if (isLocalPreviewPath(localPreview)) {
    item.previewUrl = normalizeLocalImagePath(localPreview);
  }
  item.attachment = buildAttachmentMeta(uploaded, fallbackName);
  if (fallbackType) {
    item.attachment.type = fallbackType;
  }
  const durationSec = Number(
    item.durationSec ?? item.attachment.duration ?? item.attachment.fileDuration
  );
  if (Number.isFinite(durationSec) && durationSec > 0) {
    item.attachment.duration = durationSec;
    item.attachment.fileDuration = durationSec;
  }
  const no = resolveUploadedAttachmentNo(uploaded);
  item.url =
    resolveAttachmentUrl({ ...uploaded, no }) ||
    buildBugReportOssDownloadUrl(no) ||
    buildOssDownloadUrl(no) ||
    item.previewUrl ||
    item.url;
  // filePath 仅用于上传，上传完成后保留 previewUrl 供缩略图展示
  delete item.filePath;
  delete item.file;
  delete item.blob;
}

/** 上传待提交的图片与语音（与旧版 attadd 同一 multipart 字段序） */
export async function uploadBugReportMedia(
  uploadApi,
  { images = [], audio = null } = {}
) {
  const pendingImages = images.filter(
    item => item.filePath && !item.attachment?.no
  );
  const pendingAudio =
    audio && !audio?.attachment?.no && (audio?.filePath || audio?.file)
      ? audio
      : null;

  if (!pendingImages.length && !pendingAudio) {
    return;
  }

  const files = pendingImages.map((item, index) => ({
    name: `form-data${index}`,
    uri: item.filePath,
    filePath: item.filePath,
  }));

  if (pendingAudio) {
    files.push({
      name: `form-data${pendingImages.length}`,
      uri: pendingAudio.filePath || pendingAudio.file,
      filePath: pendingAudio.filePath || pendingAudio.file,
    });
  }

  const res = await uploadApi({
    files,
    formData: {
      name: '附件包',
      filename: '附件包',
    },
  });

  const uploadedList = Array.isArray(res?.data) ? res.data : [];
  if (!uploadedList.length || uploadedList.length < files.length) {
    throw new Error($t('ehs.hiddenDanger.attachmentUploadFail'));
  }

  pendingImages.forEach((item, index) => {
    applyUploadedAttachmentMeta(item, uploadedList[index] || {}, item.fileName);
  });

  if (pendingAudio) {
    applyUploadedAttachmentMeta(
      pendingAudio,
      uploadedList[pendingImages.length] || {},
      pendingAudio.fileName || `${Date.now()}.mp3`,
      'audio'
    );
  }
}

export async function uploadBugReportImages(uploadApi, images = []) {
  await uploadBugReportMedia(uploadApi, { images });
}
