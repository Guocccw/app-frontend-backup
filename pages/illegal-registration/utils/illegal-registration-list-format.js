import { $t } from '@/locale';
import {
  DEFAULTING_PARTY,
} from './illegal-registration-list-constants.js';

/** 解析分页列表：兼容 data 为数组或 Page.content */
export function parseIllegalRows(res) {
  if (Array.isArray(res?.data)) {
    return res.data;
  }
  if (Array.isArray(res?.data?.content)) {
    return res.data.content;
  }
  return [];
}

/** 违约时间：设计稿为 yyyy/MM/dd HH:mm */
export function formatIllegalTime(value) {
  if (!value) {
    return '--';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return `${value}`;
  }
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * 违约部门展示：内部取部门名，相关方取供应商名；
 * 若有违约人则拼成「部门—姓名」，贴近设计稿示例。
 */
export function formatIllegalDepartment(item) {
  const isInside = item?.defaultingParty === DEFAULTING_PARTY.INSIDE;
  let dept = '';
  if (isInside) {
    dept = item?.department?.depName || item?.department?.name || '';
  } else {
    dept = item?.supplier?.name || '';
  }

  const people = isInside
    ? item?.defaulters || []
    : item?.personAdmissions || [];
  const person =
    people[0]?.personName || people[0]?.name || people[0]?.fullName || '';

  if (dept && person) {
    return `${dept}—${person}`;
  }
  return dept || person || '--';
}

export function getPartyTagClass(defaultingParty) {
  if (defaultingParty === DEFAULTING_PARTY.INSIDE) {
    return 'ir-tag--inside';
  }
  if (defaultingParty === DEFAULTING_PARTY.RELATED) {
    return 'ir-tag--related';
  }
  return '';
}

/** 列表项补充展示字段，避免模板内重复计算 */
export function normalizeIllegalItem(item, getPartyLabel) {
  const partyValue = item?.defaultingParty || '';
  const partyLabel =
    (typeof getPartyLabel === 'function' && getPartyLabel(partyValue)) ||
    (partyValue === DEFAULTING_PARTY.INSIDE
      ? $t('ehs.illegalPartyInside')
      : partyValue === DEFAULTING_PARTY.RELATED
        ? $t('ehs.illegalPartyRelated')
        : partyValue || '');

  return {
    ...item,
    code: item?.code || '--',
    departmentText: formatIllegalDepartment(item),
    addressText: item?.address || '--',
    timeText: formatIllegalTime(item?.defaultTime),
    activityText: item?.activity || '--',
    partyLabel,
    tagClass: getPartyTagClass(partyValue),
  };
}
