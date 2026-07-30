/**
 * 电量分析 — 工具函数
 */
import i18n from '@/locale';

export function formatShortDate(timestamp) {
  const date = new Date(timestamp);
  return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`;
}

export function formatNumber(value, digits = 1) {
  const number = Number(value);
  const precision = Number.isInteger(digits) ? Math.min(Math.max(digits, 0), 20) : 1;
  const fixedValue = (Number.isFinite(number) ? number : 0).toFixed(precision);
  const [integerPart, decimalPart] = fixedValue.split('.');
  // 部分手机 WebView 不支持 toLocaleString 的小数位选项，手动补零并添加千分位以保证跨端显示一致。
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decimalPart === undefined ? formattedInteger : `${formattedInteger}.${decimalPart}`;
}

export function formatCompactNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '0';
  // 中文按万缩写，英文按 k 缩写，避免单位直译造成数值误读
  if (i18n.global.locale.value === 'en-US') {
    if (number >= 1000) return `${(number / 1000).toFixed(1)}k`;
    return number.toFixed(0);
  }
  if (number >= 10000) return `${(number / 10000).toFixed(2)}万`; // i18n-skip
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
