/**
 * 能源概况 — 工具函数
 */

/**
 * 格式化图表坐标轴标签
 */
export function formatAxisLabel(date, spanCode) {
  switch (spanCode) {
    case 'DAY':
      return `${date.getHours()}:00`;
    case 'WEEK': {
      const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
      return weekdays[date.getDay()];
    }
    case 'MONTH':
      return `${date.getDate()}日`;
    case 'YEAR':
      return `${date.getMonth() + 1}月`;
    default:
      return '';
  }
}

/**
 * 生成默认 x 轴数据（无数据时使用）
 */
export function generateXAxisData(spanCode) {
  switch (spanCode) {
    case 'DAY':
      return Array.from({ length: 24 }, (_, i) => `${i}:00`);
    case 'WEEK':
      return ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    case 'MONTH':
      return Array.from({ length: 30 }, (_, i) => `${i + 1}日`);
    case 'YEAR':
      return ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    default:
      return [];
  }
}

/**
 * 介质类型到图标名的映射逻辑
 */
const mediumIconMap = {
  TECHNOLOGY: 'technology',
  PROCESS: 'technology',
  CRAFT: 'technology',
  ELECTRIC: 'electric',
  ELECTRICITY: 'electric',
  POWER: 'electric',
  WATER: 'water',
  FIRE: 'fire',
  HEAT: 'fire',
  GAS: 'fire'
};

export function resolveMediumIconType(medium = {}) {
  const mediumName = String(medium.name || '').trim();
  if (mediumName.includes('水')) return 'water';
  if (mediumName.includes('火') || mediumName.includes('热') || mediumName.includes('气')) return 'fire';
  if (mediumName.includes('电')) return 'electric';
  if (mediumName.includes('工艺')) return 'technology';

  const candidates = [medium.icon, medium.code, medium.type, medium.name]
    .filter(Boolean)
    .map(item => String(item).trim().toUpperCase());

  const matchedKey = candidates.find(item => mediumIconMap[item]);
  if (matchedKey) return mediumIconMap[matchedKey];

  const matchedText = candidates.find(item => (
    item.includes('电') ||
    item.includes('水') ||
    item.includes('火') ||
    item.includes('热') ||
    item.includes('气') ||
    item.includes('工艺')
  ));

  if (matchedText?.includes('水')) return 'water';
  if (matchedText?.includes('火') || matchedText?.includes('热') || matchedText?.includes('气')) return 'fire';
  if (matchedText?.includes('电')) return 'electric';
  return 'technology';
}

export function getMediumIcon(medium, isActive) {
  const iconType = resolveMediumIconType(medium);
  const activeSuffix = isActive ? '-active' : '';
  return `/static/image/home-energy/energy-medium-${iconType}${activeSuffix}.svg`;
}
