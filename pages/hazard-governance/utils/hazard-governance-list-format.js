import { $t } from '@/locale';
import {
  HAZARD_LEVEL_DICT,
  HAZARD_STATUS_DICT,
} from './hazard-governance-list-constants.js';

export function parseHazardGovRows(res) {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.content)) return res.data.content;
  return [];
}

export function formatTabBadge(num) {
  const value = Number(num) || 0;
  if (value <= 0) return '';
  return value > 99 ? '99+' : String(value);
}

/**
 * 等级左侧色条 / 标题色：按字典 key 或文案匹配设计稿
 * 重大红、较大橙、严重深橙、一般蓝
 */
export function getGradeAccentClass(grade, gradeLabel = '') {
  const key = String(grade || '').toUpperCase();
  const label = String(gradeLabel || '');
  if (
    key.includes('FIRST') ||
    key === 'MAJOR' ||
    label.includes('重大')
  ) {
    return 'hg-card--major';
  }
  if (
    key.includes('SECOND') ||
    key.includes('LARGER') ||
    label.includes('较大')
  ) {
    return 'hg-card--larger';
  }
  if (
    key.includes('THIRD') ||
    key.includes('SERIOUS') ||
    key.includes('SEVERE') ||
    label.includes('严重')
  ) {
    return 'hg-card--serious';
  }
  return 'hg-card--common';
}

/** 状态角标样式（设计稿：待整改粉、待验收橙、待审批蓝） */
export function getStatusTagClass(status) {
  const map = {
    ESTABLISH: 'hg-status--establish',
    PREAUDIT: 'hg-status--audit',
    AUDIT: 'hg-status--audit',
    REVIEWED: 'hg-status--rectify',
    COMPLETE: 'hg-status--accept',
    ACCEPTANCE: 'hg-status--done',
    GOBACK: 'hg-status--back',
  };
  return map[status] || 'hg-status--default';
}

/** 整改剩余时间：基于 period；超期显示已超期 */
export function formatRemainText(item, t) {
  if (item?.status === 'REVIEWED' && item?.isOverdue) {
    return t('ehs.hgOverdue');
  }
  const period = item?.period;
  if (!period) {
    return '';
  }
  const end = new Date(period).getTime();
  if (Number.isNaN(end)) {
    return '';
  }
  const diffMs = end - Date.now();
  if (diffMs <= 0) {
    return t('ehs.hgOverdue');
  }
  const hours = Math.ceil(diffMs / (60 * 60 * 1000));
  if (hours < 24) {
    return t('ehs.hgRemainHours').replace('{n}', String(hours));
  }
  const days = Math.floor(hours / 24);
  const rest = hours % 24;
  if (rest <= 0) {
    return t('ehs.hgRemainDays').replace('{n}', String(days));
  }
  return t('ehs.hgRemainDaysHours')
    .replace('{d}', String(days))
    .replace('{h}', String(rest));
}

export function normalizeHazardGovItem(item, getLabel) {
  const grade = item?.grade || '';
  const status = item?.status || '';
  const gradeLabel =
    (typeof getLabel === 'function' &&
      getLabel(HAZARD_LEVEL_DICT, grade)) ||
    grade ||
    '--';
  const statusLabel =
    (typeof getLabel === 'function' &&
      getLabel(HAZARD_STATUS_DICT, status)) ||
    status ||
    '--';

  const locationText =
    item?.address ||
    item?.discoverArea?.name ||
    item?.discoverAreaName ||
    '--';

  return {
    ...item,
    gradeLabel,
    statusLabel,
    descText: item?.des || item?.description || '--',
    locationText,
    remainText: formatRemainText(item, $t),
    accentClass: getGradeAccentClass(grade, gradeLabel),
    statusClass: getStatusTagClass(status),
  };
}
