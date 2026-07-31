import { $t } from '@/locale';
import {
  DEFAULTING_PARTY,
  DEFAULTING_PARTY_DICT,
} from './illegal-registration-list-constants.js';
import { ILLEGAL_SOURCE } from './add-illegal-registration-constants.js';

/** 展示用时间，对齐 UI：YYYY-MM-DD HH:mm:ss */
export function formatAddIllegalDatetime(value) {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return `${value}`;
  }
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function createEmptyAddIllegalForm(orgId = '') {
  const now = Date.now();
  return {
    orgId,
    defaultingParty: DEFAULTING_PARTY.INSIDE,
    department: null,
    supplier: null,
    defaulters: [],
    personAdmissions: [],
    region: null,
    source: ILLEGAL_SOURCE.REGISTRATION,
    engineeringId: null,
    defaultTime: now,
    submissionTime: now,
    address: '',
    discover: '',
    activity: '',
    basis: '',
    opinion: '',
    result: '',
    images: [],
  };
}

export function getPartyDisplayLabel(value, getDictLabel) {
  if (typeof getDictLabel === 'function') {
    const label = getDictLabel(DEFAULTING_PARTY_DICT, value, '');
    if (label) return label;
  }
  if (value === DEFAULTING_PARTY.INSIDE) {
    return $t('ehs.illegalPartyInside');
  }
  if (value === DEFAULTING_PARTY.RELATED) {
    return $t('ehs.illegalPartyRelated');
  }
  return value || '';
}

export function getDepartmentDisplay(form, t) {
  if (form.defaultingParty === DEFAULTING_PARTY.INSIDE) {
    return form.department?.name || form.department?.depName || '';
  }
  return form.supplier?.name || '';
}

export function getDefaultersDisplay(form) {
  const list =
    form.defaultingParty === DEFAULTING_PARTY.RELATED
      ? form.personAdmissions || []
      : form.defaulters || [];
  return list
    .map(item => item?.personName || item?.name || item?.fullName || '')
    .filter(Boolean)
    .join(',');
}

/** 提交前校验（对齐归档 onClickSubmit） */
export function validateAddIllegalForm(form, t) {
  const hasDept =
    form.defaultingParty === DEFAULTING_PARTY.INSIDE
      ? Boolean(form.department)
      : Boolean(form.supplier);
  if (!hasDept) {
    return t('ehs.illegalAddDeptRequired');
  }
  if (!(form.address || '').trim()) {
    return t('ehs.illegalAddAddressRequired');
  }
  if (!(form.activity || '').trim()) {
    return t('ehs.illegalAddActivityRequired');
  }
  if (!form.defaultTime) {
    return t('ehs.illegalAddTimeRequired');
  }
  return '';
}

/** 组装创建接口 body */
export function buildCreateIllegalPayload(form, userId, orgId) {
  const isInside = form.defaultingParty === DEFAULTING_PARTY.INSIDE;
  return {
    orgId,
    defaultingParty: form.defaultingParty,
    department: isInside ? form.department : null,
    supplier: isInside ? null : form.supplier,
    defaulters: isInside ? form.defaulters || [] : [],
    personAdmissions: isInside ? [] : form.personAdmissions || [],
    region: form.region || null,
    source: form.source || ILLEGAL_SOURCE.REGISTRATION,
    engineeringId: form.engineeringId || null,
    defaultTime: form.defaultTime,
    submissionTime: form.submissionTime || Date.now(),
    address: (form.address || '').trim(),
    discover: (form.discover || '').trim(),
    activity: (form.activity || '').trim(),
    basis: (form.basis || '').trim(),
    opinion: (form.opinion || '').trim(),
    result: (form.result || '').trim(),
    submitter: { id: userId },
    scenePicture: {
      id: null,
      orgId,
      attachments: (form.images || [])
        .filter(item => item?.attachment?.no)
        .map(item => ({
          id: item.attachment.id ?? null,
          name: item.attachment.name,
          no: item.attachment.no,
          type: item.attachment.type || 'picture',
          size: item.attachment.size || 0,
          status: item.attachment.status || 'success',
        })),
    },
  };
}
