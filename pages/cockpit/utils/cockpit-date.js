import {
  formatDateValue,
  parseDateValue,
} from '@/components/common/date-picker';

/** 驾驶舱 header 日期默认值（yyyy-MM-dd） */
export const COCKPIT_DEFAULT_DATE = '2026-06-12';

export function formatCockpitDate(timestamp) {
  return formatDateValue(timestamp, 'YYYY-MM-DD') || COCKPIT_DEFAULT_DATE;
}

/** 解析 yyyy-MM-dd 为公共日期组件使用的毫秒时间戳 */
export function parseCockpitDate(value) {
  const date = parseDateValue(value);
  return date ? date.getTime() : null;
}
