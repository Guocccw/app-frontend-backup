function padDate(date) {
  return new Date(date);
}

export function getMonthDays(date) {
  const d = padDate(date);
  d.setDate(1);
  const first = d.getTime();
  const next = new Date(d);
  next.setMonth(next.getMonth() + 1);
  return (next.getTime() - first) / 86400000;
}

export function getDateStart(date) {
  const d = padDate(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function getDateEnd(date) {
  const d = padDate(date);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

export function getMonthDateStart(date) {
  const d = padDate(date);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function getMonthDateEnd(date, days) {
  const d = padDate(date);
  d.setDate(days);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

export function getYearDateStart(date) {
  const d = padDate(date);
  d.setMonth(0, 1);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function getYearDateEnd(date) {
  const d = padDate(date);
  d.setMonth(11, 31);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

export function buildStatDateRange(currentDate, spanId = 'MONTH') {
  const date = padDate(currentDate);
  if (spanId === 'DAY') {
    return {
      startTime: getDateStart(date),
      endTime: getDateEnd(date),
    };
  }
  if (spanId === 'YEAR') {
    return {
      startTime: getYearDateStart(date),
      endTime: getYearDateEnd(date),
    };
  }
  const days = getMonthDays(date);
  return {
    startTime: getMonthDateStart(date),
    endTime: getMonthDateEnd(date, days),
  };
}

export function formatStatDateText(currentDate, spanId, locale, t) {
  const date = padDate(currentDate);
  if (Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  if (String(locale).startsWith('en')) {
    if (spanId === 'YEAR') return `${y}`;
    if (spanId === 'MONTH') return `${y}/${m}`;
    return `${y}/${m}/${d}`;
  }
  if (spanId === 'YEAR') {
    return `${y}${t('statAnalysis.taskStatDateYear')}`;
  }
  if (spanId === 'MONTH') {
    return `${y}${t('statAnalysis.taskStatDateYear')}${m}${t('statAnalysis.taskStatDateMonth')}`;
  }
  return `${y}${t('statAnalysis.taskStatDateYear')}${m}${t('statAnalysis.taskStatDateMonth')}${d}${t('statAnalysis.taskStatDateDay')}`;
}

export function calcPercent(value, total) {
  const count = Number(value || 0);
  const sum = Number(total || 0);
  if (!sum) return 0;
  return Math.round((count / sum) * 100);
}
