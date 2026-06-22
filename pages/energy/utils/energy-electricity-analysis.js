/**
 * 电量分析 — 工具函数
 */

export const startOfDay = date => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
export const endOfDay = date => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999).getTime();

/**
 * 根据预设 key 设置起止时间戳
 */
export function computePresetRange(key) {
  const now = new Date();
  if (key === 'today') {
    return { start: startOfDay(now), end: endOfDay(now) };
  }
  if (key === 'yesterday') {
    const prev = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    return { start: startOfDay(prev), end: endOfDay(prev) };
  }
  if (key === 'last7') {
    return { start: startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6)), end: endOfDay(now) };
  }
  if (key === 'last30') {
    return { start: startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29)), end: endOfDay(now) };
  }
  if (key === 'lastMonth') {
    const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return {
      start: startOfDay(new Date(prevMonth.getFullYear(), prevMonth.getMonth(), 1)),
      end: endOfDay(new Date(prevMonth.getFullYear(), prevMonth.getMonth() + 1, 0))
    };
  }
  // 默认本月
  return { start: startOfDay(new Date(now.getFullYear(), now.getMonth(), 1)), end: endOfDay(now) };
}

export function formatShortDate(timestamp) {
  const date = new Date(timestamp);
  return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`;
}

export function formatNumber(value, digits = 1) {
  const number = Number(value);
  if (!Number.isFinite(number)) return Number(0).toFixed(digits);
  return number.toLocaleString('zh-CN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}

export function formatCompactNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '0';
  if (number >= 10000) return `${(number / 10000).toFixed(2)}万`;
  return number.toFixed(0);
}

/**
 * 标准化设备树节点
 */
export function normalizeTreeNode(node, fallbackName) {
  if (!node) return null;
  const id = String(node.id ?? node.data?.id ?? '');
  return {
    id,
    name: node.name || node.data?.name || fallbackName || '',
    type: node.type || node.data?.type || 'AREA',
    data: node.data || {},
    root: Boolean(node.root),
    children: Array.isArray(node.children) ? node.children.map(n => normalizeTreeNode(n, fallbackName)).filter(Boolean) : []
  };
}
