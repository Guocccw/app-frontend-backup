/**
 * 交接班页面 —— 纯工具函数 & 记录映射器
 * 所有函数均需外部传入 t（vue-i18n 翻译函数），避免模块级副作用。
 */

import { useDictStore } from '@/stores/dict.js';

// ─── 格式化工具 ───

export const formatDateTime = (value, t) => {
  if (!value && value !== 0) return t('common.notFilled');
  const time = Number(value);
  const date = Number.isFinite(time) ? new Date(time) : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
};

export const formatDateLabel = (value, t) => {
  if (!value && value !== 0) return t('common.unknownTime');
  const time = Number(value);
  const date = Number.isFinite(time) ? new Date(time) : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

export const formatMinuteTime = (value, t) => {
  if (!value && value !== 0) return t('common.notFilled');
  const time = Number(value);
  const date = Number.isFinite(time) ? new Date(time) : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
};

export const formatDuration = (value, t) => {
  if (value === null || value === undefined || value === '') return t('common.notFilled');
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  const totalSeconds = num >= 1000 && num % 1000 === 0 ? Math.floor(num / 1000) : Math.floor(num);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) return `${days}d${hours}h${minutes}m`;
  if (hours > 0) return `${hours}h${minutes}m${seconds}s`;
  if (minutes > 0) return `${minutes}m${seconds}s`;
  return `${seconds}s`;
};

export const valueOrFallback = (t, ...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return t('common.notFilled');
};

export const formatYesNo = (value, t) => {
  if (typeof value === 'boolean') return value ? t('common.yes') : t('common.no');
  if (value === 1 || value === '1' || value === 'true' || value === 'YES' || value === 'Y') return t('common.yes');
  if (value === 0 || value === '0' || value === 'false' || value === 'NO' || value === 'N') return t('common.no');
  return valueOrFallback(t, value);
};

export const parseRecordBoolean = value => {
  if (typeof value === 'boolean') return value;
  if (value === 1 || value === '1' || value === 'true' || value === 'YES' || value === 'Y') return true;
  return false;
};

export const formatRecordType = (value, t) => {
  const dict = {
    '1': t('system.shiftHandoverShiftTab'),
    '3': t('system.shiftHandoverAbnormalTab'),
  };
  const key = value !== undefined && value !== null ? String(value) : '';
  return dict[key] || valueOrFallback(t, value);
};

// ─── 通用辅助 ───

export const getErrorMessage = error => {
  const payload = error?.data || error?.response?.data || error;
  return payload?.errors?.[0]?.errmsg || payload?.message || payload?.errMsg || '';
};

export const pickTime = (item, keys = []) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), item);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

/** 递归标准化班组排班树节点 */
export const normalizeTree = node => {
  if (!node) return null;
  return {
    id: node.id,
    name: node.name,
    type: node.type || node.data?.type || 'AREA',
    data: node.data || {},
    root: Boolean(node.root),
    children: Array.isArray(node.children) ? node.children.map(normalizeTree).filter(Boolean) : [],
  };
};

/** 从树根开始找到第一个叶子节点的完整路径 */
export const findFirstLeafPath = node => {
  if (!node) return [];
  const children = node.children || [];
  if (!children.length) return [node];
  for (const child of children) {
    const path = findFirstLeafPath(child);
    if (path.length) return [node, ...path];
  }
  return [node];
};

// ─── 操作按钮 key 常量 ───

export const RECORD_ACTION_KEYS = {
  split: 'split',
  normal: 'normal',
  abnormal: 'abnormal',
  delete: 'delete',
  edit: 'edit',
};

// ─── 字典映射构造 ───

/**
 * 停机类型展示名：normal → 正常停机，exception → 异常停机。
 */
const getStopTypeLabel = (stopType, t) =>
  stopType === 'normal' ? t('system.shiftHandoverStopTypeNormal') : t('system.shiftHandoverStopTypeException');

/**
 * 根据停机类型获取停机原因的字典分类 key。
 * 与 webui 保持一致：normal → StopReason，exception → ExceptionStopReason。
 */
const getStopReasonDictCategory = stopType =>
  stopType === 'normal' ? 'StopReason' : 'ExceptionStopReason';

/**
 * 从后端字典动态获取停机原因中文名，fallback 到原始 stopReasonType。
 */
const getStopReasonLabel = (stopType, stopReasonType) => {
  if (!stopReasonType) return '';
  const dictStore = useDictStore();
  const category = getStopReasonDictCategory(stopType);
  return dictStore.getLabel(category, stopReasonType) || stopReasonType;
};

// ─── 设备名称格式化 ───

const formatEquipmentName = (equipment, t) => {
  if (!equipment) return t('common.notFilled');
  return valueOrFallback(
    t,
    `${equipment.code || ''}${equipment.name ? ` ${equipment.name}` : ''}`.trim(),
    equipment.name,
    equipment.code
  );
};

const formatBracketEquipmentName = (equipment, t) => {
  if (!equipment) return t('common.notFilled');
  return valueOrFallback(
    t,
    `${equipment.code ? `【${equipment.code}】` : ''}${equipment.name || ''}`.trim(),
    equipment.name,
    equipment.code
  );
};

// ─── 记录映射器 ───

export const mapStopRecord = (item, t) => {
  const equipment = item.equipmentDTO || {};
  const log = item.lastBoundManuLog || {};
  const sortTime = Number(item.start || item.createTime || item.updateTime || 0);
  const stopType = log.stopType === 'normal' ? 'normal' : 'exception';
  const operationTime = pickTime(item, ['createTime', 'insertTime', 'createdDate', 'updateTime']) || item.start;
  const stopReasonLabel = getStopReasonLabel(stopType, log.stopReasonType);
  return {
    id: `stop-${item.id || sortTime}`,
    rawId: item.id || '',
    type: 'stop',
    markerType: `stop-${stopType}`,
    raw: item,
    sortTime,
    dateLabel: formatDateLabel(sortTime || item.start, t),
    title: t('system.shiftHandoverStopRecordTitle'),
    fields: [
      { label: t('system.shiftHandoverFieldStopPosition'), value: valueOrFallback(t, formatEquipmentName(equipment, t), item.tagCode) },
      { label: t('system.shiftHandoverFieldStartTime'), value: formatDateTime(item.start, t) },
      { label: t('system.shiftHandoverFieldDuration'), value: formatDuration(item.duration, t) },
      { label: t('system.shiftHandoverFieldStopType'), value: getStopTypeLabel(stopType, t) },
      { label: t('system.shiftHandoverFieldStopReason'), value: stopReasonLabel || valueOrFallback(t, log.stopReasonType) },
      { label: t('system.shiftHandoverFieldStopRemark'), value: valueOrFallback(t, log.stopRemark) },
      { label: t('system.shiftHandoverFieldOperator'), value: valueOrFallback(t, log.insertMan?.personName, log.insertMan?.name) },
      { label: t('system.shiftHandoverFieldTime'), value: formatDateTime(operationTime, t) },
    ],
    tags: [
      getStopTypeLabel(stopType, t) || t('system.shiftHandoverStop'),
      stopReasonLabel || t('system.shiftHandoverReasonPending'),
    ].filter(Boolean),
    actions: [
      { key: RECORD_ACTION_KEYS.split, label: t('system.shiftHandoverSplit') },
      { key: RECORD_ACTION_KEYS.abnormal, label: t('common.abnormal') },
      { key: RECORD_ACTION_KEYS.normal, label: t('common.normal') },
    ],
  };
};

export const mapAbnormalRecord = (item, t) => {
  const equipment = item.exceptionPositionEqtDTO || item.equipmentDTO || {};
  const duration = item.dwhStatDurationDTO || {};
  const log = duration.lastBoundManuLog || item.lastBoundManuLog || {};
  const stopReasonType = item.stopReasonType || log.stopReasonType;
  const stopRemark = item.stopRemark || log.stopRemark;
  const stopType = item.stopType || log.stopType || 'exception';
  const abnormalTime = pickTime(item, ['insertTime', 'createdDate', 'lastModifiedDate', 'createdTime', 'reportTime']) ||
    pickTime(log, ['createdDate', 'lastModifiedDate', 'insertTime']);
  const stopTime = pickTime(duration, ['start', 'stopTime', 'stopDateTime', 'haltTime', 'shutdownTime']) ||
    pickTime(item, ['start', 'stopTime', 'stopDateTime', 'haltTime', 'shutdownTime']);
  const hasStop = parseRecordBoolean(item.exceptionCauseStop);
  const hazardLabel = valueOrFallback(t, item.exceptionFaultCode, item.exceptionFaultId);
  const sortTime = Number(abnormalTime || stopTime || 0);
  const fields = [
    { label: t('system.shiftHandoverFieldAbnormalTime'), value: formatMinuteTime(abnormalTime || sortTime, t) },
    { label: t('system.shiftHandoverFieldAbnormalEquipment'), value: valueOrFallback(t, formatBracketEquipmentName(equipment, t), item.tagCode) },
  ];

  if (hazardLabel) {
    fields.push({ label: t('system.shiftHandoverFieldHazardNo'), value: hazardLabel });
  }

  fields.push({ label: t('system.shiftHandoverFieldHasStop'), value: formatYesNo(hasStop, t) });

  if (hasStop) {
    fields.push({ label: t('system.shiftHandoverFieldStopTime'), value: formatDateTime(stopTime, t) });
    fields.push({
      label: t('system.shiftHandoverFieldStopReason'),
      value: valueOrFallback(
        t,
        getStopReasonLabel(stopType, stopReasonType),
        stopRemark,
        item.stopReason,
        item.reason,
        item.stopCause,
        stopReasonType
      ),
    });
  }

  fields.push(
    { label: t('system.shiftHandoverFieldAbnormalDesc'), value: valueOrFallback(t, item.exceptionDesc, item.log, item.abnormalDesc, item.description, item.content, item.remark) },
    {
      label: t('system.shiftHandoverFieldOperator'),
      value: valueOrFallback(
        t,
        item.insertMan?.personName,
        item.insertMan?.name,
        log.insertMan?.personName,
        log.insertMan?.name,
        item.operatorName,
        item.personName,
        item.createdByName
      ),
    }
  );

  return {
    id: `abnormal-${item.id || sortTime}`,
    rawId: item.id || '',
    type: 'abnormal',
    raw: item,
    sortTime,
    dateLabel: formatDateLabel(sortTime || abnormalTime || stopTime, t),
    title: t('system.shiftHandoverAbnormalTab'),
    fields,
    actions: [
      { key: RECORD_ACTION_KEYS.delete, label: t('common.delete') },
      { key: RECORD_ACTION_KEYS.edit, label: t('common.edit') },
    ],
  };
};

export const mapShiftRecord = (item, t) => {
  const person = item.insertMan || item.personInfo || {};
  const sortTime = Number(
    pickTime(item, [
      'start',
      'shiftTime',
      'handoverTime',
      'createTime',
      'insertTime',
      'updateTime',
      'dateTime',
      'timestamp',
    ]) || 0
  );

  const fieldEntries = [
    [t('system.shiftHandoverFieldNoteType'), formatRecordType(item.recordType ?? item.logType, t)],
    [t('system.shiftHandoverFieldNoteContent'), valueOrFallback(t, item.log, item.remark, item.shiftRemark, item.content, item.description)],
    [t('system.shiftHandoverFieldOperator'), valueOrFallback(t, person.personName, person.name, item.personName, item.userName)],
    [t('system.shiftHandoverFieldTime'), formatDateTime(sortTime || pickTime(item, ['handoverTime', 'createTime']), t)],
  ];

  return {
    id: `shift-${item.id || sortTime}`,
    rawId: item.id || '',
    type: 'shift',
    raw: item,
    sortTime,
    dateLabel: formatDateLabel(sortTime || pickTime(item, ['handoverTime', 'createTime']), t),
    title: t('system.shiftHandoverShiftTab'),
    fields: fieldEntries.map(([label, value]) => ({ label, value: valueOrFallback(t, value) })),
    actions: [
      { key: RECORD_ACTION_KEYS.delete, label: t('common.delete') },
      { key: RECORD_ACTION_KEYS.edit, label: t('common.edit') },
    ],
  };
};

/** 判断 detail 字段是否需要堆叠布局（时间/时长类长文本字段） */
export const isStackDetailField = (field, t) => {
  const label = `${field?.label || ''}`.trim();
  if (!label) return false;
  return (
    label === t('system.shiftHandoverFieldDuration') ||
    label === t('system.shiftHandoverFieldStopDuration') ||
    label === t('system.shiftHandoverFieldStopTime') ||
    label === t('system.shiftHandoverFieldStartTime') ||
    label === t('system.shiftHandoverFieldEndTime')
  );
};
