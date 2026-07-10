/** 驾驶舱 header 日期默认值（yyyy-MM-dd） */
export const COCKPIT_DEFAULT_DATE = '2026-06-12';

export function formatCockpitDate(timestamp) {
  const d = new Date(Number(timestamp));
  if (Number.isNaN(d.getTime())) {
    return COCKPIT_DEFAULT_DATE;
  }
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 解析 yyyy-MM-dd 为毫秒时间戳，供 u-datetime-picker 使用 */
export function parseCockpitDate(value) {
  const text = String(value || '').trim();
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return null;
  }
  const d = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3])
  );
  const ts = d.getTime();
  return Number.isNaN(ts) ? null : ts;
}
