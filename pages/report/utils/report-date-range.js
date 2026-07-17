/**
 * 报表查询：起止日期区间（支持跨月，如 2026-06-01 ~ 2026-07-15）
 */

/** 解析 YYYY-MM-DD 为毫秒时间戳，供 u-datetime-picker 使用 */
export function parseReportDate(value) {
  const text = String(value || '').trim();
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return null;
  }
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const ts = date.getTime();
  return Number.isNaN(ts) ? null : ts;
}

/** 时间戳格式化为 YYYY-MM-DD */
export function formatReportDate(timestamp) {
  const date = new Date(Number(timestamp));
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** 查询区展示文案 */
export function formatReportDateRangeLabel(startDate, endDate) {
  if (!startDate || !endDate) {
    return '';
  }
  return `${startDate} ~ ${endDate}`;
}

/** 校验起止日期：仅要求 start <= end，不限制是否同月 */
export function isValidReportDateRange(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00`).getTime();
  const end = new Date(`${endDate}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return false;
  }
  return start <= end;
}

/** 生成闭区间 [startDate, endDate] 内每日 YYYY-MM-DD 列表（mock / 联调用） */
export function buildDateRangeBetween(startDate, endDate) {
  const list = [];
  const cursor = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(cursor.getTime()) || Number.isNaN(end.getTime())) {
    return list;
  }
  while (cursor.getTime() <= end.getTime()) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    list.push(`${y}-${m}-${d}`);
    cursor.setDate(cursor.getDate() + 1);
  }
  return list;
}
