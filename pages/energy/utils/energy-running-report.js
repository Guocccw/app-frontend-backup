/**
 * 运行报告页面工具函数
 * 运行数据展示与兼容处理纯函数
 */

export function formatDateDisplay(date) {
  return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`;
}

/**
 * 从对象中取第一个非空值（兼容后端字段拼写不一致）
 */
export function getFirstValue(source, keys) {
  for (const key of keys) {
    const value = source?.[key];
    if (value !== null && value !== undefined && value !== '') {
      return value;
    }
  }
  return null;
}

export function formatPercent(value) {
  if (value === null || value === undefined || value === '') {
    return '0%';
  }
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) {
    return String(value);
  }
  const percentValue = Math.abs(numberValue) <= 1 ? numberValue * 100 : numberValue;
  const fixed = percentValue.toFixed(2).replace(/\.?0+$/, '');
  return `${fixed}%`;
}

export function formatPower(value) {
  if (value === null || value === undefined || value === '') {
    return '0';
  }
  const numberValue = Number(value);
  if (Number.isFinite(numberValue)) {
    return numberValue.toFixed(2).replace(/\.?0+$/, '');
  }
  return String(value);
}

/**
 * 将毫秒时长格式化为"X小时X分钟"
 * @param {Function} t - i18n 翻译函数
 */
export function formatDuration(value, t) {
  if (value === null || value === undefined || value === '') {
    return t('energy.peakAvoidDetailZeroMin');
  }
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue) || numberValue <= 0) {
    return t('energy.peakAvoidDetailZeroMin');
  }
  const totalMinutes = Math.round(numberValue / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return t('energy.durationHourMin', { hours, minutes });
  return t('energy.durationMinutes', { minutes });
}

export function normalizeRateNumber(value) {
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue) || numberValue <= 0) return 0;
  return Math.abs(numberValue) <= 1 ? numberValue * 100 : numberValue;
}
