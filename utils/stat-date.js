import {
  getPeriodRange,
  parseDateValue,
  startOfDay,
} from '@/components/common/date-picker';

function padDate(date) {
  return parseDateValue(date, new Date()) || new Date();
}

export function getDateStart(date) {
  return startOfDay(date).getTime();
}

export function buildStatDateRange(currentDate, spanId = 'MONTH') {
  const type = String(spanId).toLowerCase();
  const range = getPeriodRange(currentDate, type);
  return {
    startTime: range.startTimestamp,
    endTime: range.endTimestamp,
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
