/**
 * 报表查询：起止日期区间（支持跨月，如 2026-06-01 ~ 2026-07-15）
 */

const pad2 = num => String(num).padStart(2, '0');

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

/**
 * 按粒度解析展示值：year=YYYY / month=YYYY-MM / day=YYYY-MM-DD
 * @param {string} value
 * @param {'year'|'month'|'day'} mode
 */
export function parseReportDateByMode(value, mode = 'day') {
  const text = String(value || '').trim();
  if (mode === 'year') {
    const match = text.match(/^(\d{4})$/);
    if (!match) return null;
    const ts = new Date(Number(match[1]), 0, 1).getTime();
    return Number.isNaN(ts) ? null : ts;
  }
  if (mode === 'month') {
    const match = text.match(/^(\d{4})-(\d{2})$/);
    if (!match) return null;
    const ts = new Date(Number(match[1]), Number(match[2]) - 1, 1).getTime();
    return Number.isNaN(ts) ? null : ts;
  }
  return parseReportDate(text);
}

/** 时间戳格式化为 YYYY-MM-DD */
export function formatReportDate(timestamp) {
  const date = new Date(Number(timestamp));
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * 按粒度格式化：year / month / day
 * @param {number} timestamp
 * @param {'year'|'month'|'day'} mode
 */
export function formatReportDateByMode(timestamp, mode = 'day') {
  const date = new Date(Number(timestamp));
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const y = date.getFullYear();
  if (mode === 'year') {
    return `${y}`;
  }
  if (mode === 'month') {
    return `${y}-${pad2(date.getMonth() + 1)}`;
  }
  return formatReportDate(timestamp);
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

/**
 * 快捷 / 默认区间：今日 / 最近一周 / 本周(周一~周日) / 本月 / 上月 / 近30天
 * @param {'today'|'pastWeek'|'week'|'month'|'lastMonth'|'last30'} preset
 * @param {Date} [base]
 * @returns {{ start: string, end: string }}
 */
export function buildReportPresetRange(preset, base = new Date()) {
  const today = new Date(base.getFullYear(), base.getMonth(), base.getDate());

  if (preset === 'today') {
    const text = formatReportDate(today.getTime());
    return { start: text, end: text };
  }

  // 最近一周：含今天共 7 天（滚动窗口，非日历本周）
  if (preset === 'pastWeek') {
    const end = today;
    const start = new Date(today);
    start.setDate(today.getDate() - 6);
    return {
      start: formatReportDate(start.getTime()),
      end: formatReportDate(end.getTime()),
    };
  }

  if (preset === 'week') {
    const weekDay = today.getDay();
    const mondayOffset = weekDay === 0 ? -6 : 1 - weekDay;
    const start = new Date(today);
    start.setDate(today.getDate() + mondayOffset);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return {
      start: formatReportDate(start.getTime()),
      end: formatReportDate(end.getTime()),
    };
  }

  if (preset === 'month') {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return {
      start: formatReportDate(start.getTime()),
      end: formatReportDate(end.getTime()),
    };
  }

  if (preset === 'lastMonth') {
    const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const end = new Date(today.getFullYear(), today.getMonth(), 0);
    return {
      start: formatReportDate(start.getTime()),
      end: formatReportDate(end.getTime()),
    };
  }

  // last30：含今天共 30 天
  const end = today;
  const start = new Date(today);
  start.setDate(today.getDate() - 29);
  return {
    start: formatReportDate(start.getTime()),
    end: formatReportDate(end.getTime()),
  };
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
