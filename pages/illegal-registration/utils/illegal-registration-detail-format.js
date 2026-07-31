import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { $t } from '@/locale';
import { DEFAULTING_PARTY } from './illegal-registration-list-constants.js';

/** 详情时间：设计稿为 yyyy-MM-dd HH:mm:ss */
export function formatIllegalDetailTime(value) {
  if (!value) {
    return '--';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return `${value}`;
  }
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/** 违约部门（详情：内部部门名 / 相关方供应商名） */
export function formatDetailDepartment(data) {
  if (data?.defaultingParty === DEFAULTING_PARTY.INSIDE) {
    return data?.department?.name || data?.department?.depName || '';
  }
  return data?.supplier?.name || '';
}

/**
 * 违约人：相关方用 personAdmissions，内部用 defaulters（对齐归档 breakruledetail）
 */
export function formatDetailDefaulters(data) {
  const list =
    data?.defaultingParty === DEFAULTING_PARTY.RELATED
      ? data?.personAdmissions || []
      : data?.defaulters || [];
  const names = list
    .map(item => item?.personName || item?.name || item?.fullName || '')
    .filter(Boolean);
  return names.join(',') || '';
}

function resolveAttachmentNo(att) {
  if (!att) return '';
  const nested = att.attachment || att.file || null;
  return (
    att.no ||
    att.ossNo ||
    att.attachmentNo ||
    att.fileNo ||
    nested?.no ||
    nested?.ossNo ||
    ''
  );
}

function isPictureAttachment(att) {
  const type = String(att?.type || att?.attachment?.type || '').toLowerCase();
  if (type.includes('audio') || type.includes('video') || type.includes('file')) {
    return false;
  }
  const name = String(att?.name || att?.fileName || '').toLowerCase();
  if (/\.(mp3|wav|m4a|aac|mp4|mov|avi|pdf|doc|docx|xls|xlsx)$/i.test(name)) {
    return false;
  }
  return true;
}

/** 现场图片 URL 列表（scenePicture.attachments） */
export function parseScenePictureUrls(data) {
  const attachments = data?.scenePicture?.attachments;
  if (!Array.isArray(attachments) || !attachments.length) {
    return [];
  }
  return attachments
    .filter(isPictureAttachment)
    .map(att => {
      const no = resolveAttachmentNo(att);
      if (!no) return '';
      if (/^https?:\/\//i.test(String(no))) {
        return String(no);
      }
      return buildOssDownloadUrl(no);
    })
    .filter(Boolean);
}

/**
 * 将接口详情转为页面展示模型
 * @param {object} data 接口 data
 * @param {(value: string) => string} getPartyLabel 字典/兜底文案
 */
export function mapIllegalDetailView(data, getPartyLabel) {
  const raw = data || {};
  const partyValue = raw.defaultingParty || '';
  const partyLabel =
    (typeof getPartyLabel === 'function' && getPartyLabel(partyValue)) ||
    (partyValue === DEFAULTING_PARTY.INSIDE
      ? $t('ehs.illegalPartyInside')
      : partyValue === DEFAULTING_PARTY.RELATED
        ? $t('ehs.illegalPartyRelated')
        : partyValue || '');

  const displayOrDash = text => {
    const value = text == null ? '' : String(text).trim();
    return value || '--';
  };

  return {
    partyLabel: displayOrDash(partyLabel),
    departmentText: displayOrDash(formatDetailDepartment(raw)),
    defaultersText: displayOrDash(formatDetailDefaulters(raw)),
    timeText: formatIllegalDetailTime(raw.defaultTime),
    regionText: displayOrDash(raw.region?.name),
    addressText: displayOrDash(raw.address),
    discoverText: displayOrDash(raw.discover),
    imageUrls: parseScenePictureUrls(raw),
    activityText: displayOrDash(raw.activity),
    basisText: displayOrDash(raw.basis),
    opinionText: displayOrDash(raw.opinion),
    resultText: displayOrDash(raw.result),
  };
}
