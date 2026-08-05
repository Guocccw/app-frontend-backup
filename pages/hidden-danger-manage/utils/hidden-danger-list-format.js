import { $t } from '@/locale';
import { getHazardStatusLabelMap } from './bug-report-enum.js';
import {
  BUG_REPORT_STATUS_KEY,
  BUG_REPORT_STATUS_TAG_CLASS,
} from './hidden-danger-list-constants.js';

const HAZARD_STATUS_LABEL = getHazardStatusLabelMap();

export function normalizeStatusCode(status) {
  return status ? String(status).toUpperCase() : '';
}

export function getStatusLabel(status, processMode) {
  // 忽略类处理方式：列表优先展示「已忽略」（与用例终态文案对齐）
  if (String(processMode || '').toUpperCase() === 'HULVE') {
    return $t('ehs.listStatusIgnored');
  }
  const code = normalizeStatusCode(status);
  return HAZARD_STATUS_LABEL[code] || status || '';
}

export function getStatusTagClass(status) {
  const code = normalizeStatusCode(status);
  return BUG_REPORT_STATUS_TAG_CLASS[code] || '';
}

/** 列表项补充展示字段，避免模板内重复查找 */
export function normalizeBugReportItem(item) {
  const code = normalizeStatusCode(item?.status);
  const equipment = item?.equipment || {};
  const equipmentCode = equipment.code || '';
  const equipmentName = equipment.name || '';
  const equipmentTitle = equipmentCode
    ? `[${equipmentCode}]${equipmentName}`
    : equipmentName || '--';
  const finderName =
    item?.finderAccount?.personName || item?.submitAccount?.personName || '--';
  // 列表展示症状（对齐 Imom bugmain description / 原型「症状」），不再展示当前节点
  const symptomText = String(item?.description || '').trim() || '--';
  return {
    ...item,
    equipmentTitle,
    initiatorName: finderName,
    symptomText,
    showArrow: true,
    tagClass: getStatusTagClass(item?.status),
    statusLabel: getStatusLabel(item?.status, item?.processMode),
    statusKey: BUG_REPORT_STATUS_KEY[code] || '',
  };
}

/** 发现时间：接口为时间戳或 ISO 字符串，展示为 yyyy.MM.dd HH:mm:ss */
export function formatFindDate(value) {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return `${value}`;
  }
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function formatTabBadge(num) {
  const value = Number(num) || 0;
  if (value <= 0) return '';
  return value > 99 ? '99+' : String(value);
}

/** 解析分页列表：兼容 data 为数组或 Page.content */
export function parseBugReportRows(res) {
  if (Array.isArray(res?.data)) {
    return res.data;
  }
  if (Array.isArray(res?.data?.content)) {
    return res.data.content;
  }
  return [];
}

/** 列表默认按发现时间倒序（与产品要求一致，非单据编号） */
export function buildListOrders() {
  return [{ property: 'findDate', direction: 'DESC' }];
}
