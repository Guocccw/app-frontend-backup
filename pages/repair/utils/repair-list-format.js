import { $t } from '@/locale';
import {
  formatDateValue,
  parseDateValue,
} from '@/components/common/date-picker';
import {
  REPAIR_STATUS_LABEL,
  REPAIR_STATUS_TAG_CLASS,
} from './repair-list-constants.js';

export const normalizeStatusCode = status =>
  status ? String(status).toUpperCase() : '';

export const getStatusLabel = status => {
  const code = normalizeStatusCode(status);
  return REPAIR_STATUS_LABEL[code] || status || '';
};

export const getStatusTagClass = status => {
  const code = normalizeStatusCode(status);
  return REPAIR_STATUS_TAG_CLASS[code] || '';
};

export const formatOrderDate = value => {
  if (!value) {
    return '--';
  }
  return formatDateValue(value, 'YYYY-MM-DD HH:mm') || `${value}`;
};

/** 列表卡片时间：与设计稿一致 YYYY.M.D HH:mm:ss */
export const formatCardDatetime = value => {
  if (!value) {
    return '--';
  }
  return formatDateValue(value, 'YYYY.M.D HH:mm:ss') || `${value}`;
};

const TASK_TYPE_LABEL = {
  WEIXIU: $t('repair.repairTaskTypeRepair'),
  BAOYANG: $t('repair.repairTaskTypeMaint'),
};

export const getTaskTypeLabel = taskType => {
  const code = taskType ? String(taskType).toUpperCase() : '';
  return TASK_TYPE_LABEL[code] || '';
};

export const formatExecutorText = item => {
  const names = (item?.accountList || [])
    .map(row => row?.personName || row?.name || '')
    .filter(Boolean);
  if (names.length) {
    return names.join('、');
  }
  return item?.accountNames || '--';
};

/** 批量弹窗时间展示：YYYY/MM/DD HH:mm */
export const formatDisplayDatetime = value => {
  if (!value) {
    return '';
  }
  return formatDateValue(value, 'YYYY/MM/DD HH:mm');
};

export const parseDisplayDatetime = text => {
  if (!text) {
    return null;
  }
  const date = parseDateValue(text);
  return date ? date.getTime() : null;
};

/** 列表项补充展示字段，避免模板内重复查找 */
export const normalizeRepairItem = item => {
  const code = normalizeStatusCode(item?.status);
  const equipment = item?.equipment || {};
  const equipmentCode = equipment.code || '';
  const equipmentName = equipment.name || '';
  const equipmentTitle = equipmentCode
    ? `[${equipmentCode}] ${equipmentName}`
    : equipmentName || '--';
  const descText = (
    item?.maintDesc ||
    item?.bugReport?.description ||
    ''
  ).trim();
  // 验收结论角标：与旧版 eqtrepairmain.disCheck / disCheckTagStyle 一致
  let checkLabel = '';
  let checkTagClass = '';
  if (item?.checkConclusion === 'QUALIFIED') {
    checkLabel = $t('common.qualified');
    checkTagClass = 'rp-check-tag--qualified';
  } else if (item?.checkConclusion === 'UNQUALIFIED') {
    checkLabel = $t('common.unqualified');
    checkTagClass = 'rp-check-tag--unqualified';
  }
  return {
    ...item,
    equipmentTitle,
    orderDateText: formatOrderDate(item?.createdDate),
    executorText: formatExecutorText(item),
    planTimeText: formatCardDatetime(item?.scheduleStartDate),
    completeTimeText: formatCardDatetime(item?.maintTaskEndDate),
    taskTypeLabel: getTaskTypeLabel(item?.taskType),
    descText,
    checkLabel,
    checkTagClass,
    tagClass: getStatusTagClass(item?.status),
    statusLabel: getStatusLabel(item?.status),
    statusKey: code,
  };
};

export const formatBadge = num => {
  const value = Number(num) || 0;
  if (value <= 0) {
    return '';
  }
  return value > 99 ? '99+' : String(value);
};

