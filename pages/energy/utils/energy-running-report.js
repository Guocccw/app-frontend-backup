/**
 * 运行报告页面工具函数
 * 日期范围计算、格式化等纯函数
 */

export function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function endOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

/**
 * 根据预设 key 创建日期范围
 * @param {string} key - today/yesterday/last7/last30/month/lastMonth/custom
 */
export function createRangeByKey(key) {
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  if (key === 'today') {
    return { start: todayStart, end: todayEnd };
  }
  if (key === 'yesterday') {
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    return { start: startOfDay(yesterday), end: endOfDay(yesterday) };
  }
  if (key === 'last7') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    return { start: startOfDay(start), end: todayEnd };
  }
  if (key === 'last30') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
    return { start: startOfDay(start), end: todayEnd };
  }
  if (key === 'lastMonth') {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 0);
    return { start: startOfDay(start), end: endOfDay(end) };
  }
  // 默认本月
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { start: startOfDay(start), end: endOfDay(end) };
}

export function parseDateInput(value, end = false) {
  const parts = String(value || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(item => Number.isNaN(item))) {
    return end ? endOfDay(new Date()) : startOfDay(new Date());
  }
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return end ? endOfDay(date) : startOfDay(date);
}

export function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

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
    return t('energy.energyEnergyPeakAvoidanceDetail.1cda98');
  }
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue) || numberValue <= 0) {
    return t('energy.energyEnergyPeakAvoidanceDetail.1cda98');
  }
  const totalMinutes = Math.round(numberValue / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours}小时${minutes}分钟`;
  return `${minutes}分钟`;
}

export function normalizeRateNumber(value) {
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue) || numberValue <= 0) return 0;
  return Math.abs(numberValue) <= 1 ? numberValue * 100 : numberValue;
}
