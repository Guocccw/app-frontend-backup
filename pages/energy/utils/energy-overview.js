/**
 * 能源概况 — 工具函数
 */
import { $t } from '@/locale';

const ENERGY_TREND_ICON_MAP = {
  'up-success': '/static/image/home-energy/energy-overview-trend-up-success.svg',
  'up-danger': '/static/image/home-energy/energy-overview-trend-up-danger.svg',
  'down-success': '/static/image/home-energy/energy-overview-trend-down-success.svg',
  'down-danger': '/static/image/home-energy/energy-overview-trend-down-danger.svg'
};

/**
 * 计算本期相对上期的变化率。上期为 0 时不强行计算，避免把无效数据展示为 0%。
 */
export function calculateEnergyChangeRate(currentValue, previousValue) {
  const current = Number(currentValue);
  const previous = Number(previousValue);

  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) {
    return null;
  }

  return Number((((current - previous) / previous) * 100).toFixed(2));
}

/**
 * 按接口 direction 判断涨跌是良好还是异常：
 * FORWARD 越大越好，BACKWARD 越小越好（能源消耗通常为 BACKWARD）。
 */
export function resolveEnergyTrend(rate, direction = 'BACKWARD') {
  const hasRate = rate !== null && rate !== undefined && String(rate).trim() !== '';
  const value = Number(rate);
  if (!hasRate || !Number.isFinite(value)) {
    return {
      movement: 'flat',
      tone: 'neutral',
      icon: '',
      text: '--'
    };
  }
  if (value === 0) {
    return {
      movement: 'flat',
      tone: 'neutral',
      icon: '',
      text: '0%'
    };
  }

  const movement = value > 0 ? 'up' : 'down';
  const normalizedDirection = String(direction || 'BACKWARD').toUpperCase();
  const isSuccess = normalizedDirection === 'FORWARD'
    ? value > 0
    : value < 0;
  const tone = isSuccess ? 'success' : 'danger';

  return {
    movement,
    tone,
    icon: ENERGY_TREND_ICON_MAP[`${movement}-${tone}`],
    text: `${value > 0 ? '+' : ''}${value}%`
  };
}

/**
 * 接口阈值统一转成最多两位小数；空值不会被误当成 0。
 */
export function normalizeEnergyLimit(value) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? Number(number.toFixed(2)) : null;
}

/**
 * 判断本期能耗是否超过上限或低于下限。
 */
export function isEnergyValueOutsideLimit(value, upperLimit, lowerLimit) {
  const number = Number(value);
  if (!Number.isFinite(number)) return false;

  return (upperLimit !== null && number > upperLimit)
    || (lowerLimit !== null && number < lowerLimit);
}

/**
 * 格式化图表坐标轴标签
 */
export function formatAxisLabel(date, spanCode) {
  switch (spanCode) {
    case 'DAY':
      return `${date.getHours()}:00`;
    case 'WEEK':
    case 'MONTH':
      return $t('energy.axisDayLabel', { day: date.getDate() });
    case 'YEAR':
      return $t('energy.axisMonthLabel', { month: date.getMonth() + 1 });
    default:
      return '';
  }
}

/**
 * 生成默认 x 轴数据（无数据时使用）
 */
export function generateXAxisData(spanCode, baseDatetime = Date.now()) {
  switch (spanCode) {
    case 'DAY':
      return Array.from({ length: 24 }, (_, i) => `${i}:00`);
    case 'WEEK': {
      const selectedDate = new Date(baseDatetime);
      const weekStart = Number.isNaN(selectedDate.getTime()) ? new Date() : selectedDate;
      // 周粒度横轴展示当周的真实日期，跨月时也依次按日期衔接。
      weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
      return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(weekStart);
        date.setDate(weekStart.getDate() + index);
        return $t('energy.axisDayLabel', { day: date.getDate() });
      });
    }
    case 'MONTH':
      return Array.from({ length: 30 }, (_, i) => $t('energy.axisDayLabel', { day: i + 1 }));
    case 'YEAR':
      return Array.from({ length: 12 }, (_, i) => $t('energy.axisMonthLabel', { month: i + 1 }));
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
  // i18n-skip 以下中文用于匹配后端返回的介质名称，属于数据解析而非界面文案
  const mediumName = String(medium.name || '').trim();
  if (mediumName.includes('水')) return 'water'; // i18n-skip
  if (mediumName.includes('火') || mediumName.includes('热') || mediumName.includes('气')) return 'fire'; // i18n-skip
  if (mediumName.includes('电')) return 'electric'; // i18n-skip
  if (mediumName.includes('工艺')) return 'technology'; // i18n-skip

  const candidates = [medium.icon, medium.code, medium.type, medium.name]
    .filter(Boolean)
    .map(item => String(item).trim().toUpperCase());

  const matchedKey = candidates.find(item => mediumIconMap[item]);
  if (matchedKey) return mediumIconMap[matchedKey];

  const matchedText = candidates.find(item => (
    item.includes('电') || // i18n-skip
    item.includes('水') || // i18n-skip
    item.includes('火') || // i18n-skip
    item.includes('热') || // i18n-skip
    item.includes('气') || // i18n-skip
    item.includes('工艺') // i18n-skip
  ));

  if (matchedText?.includes('水')) return 'water'; // i18n-skip
  if (matchedText?.includes('火') || matchedText?.includes('热') || matchedText?.includes('气')) return 'fire'; // i18n-skip
  if (matchedText?.includes('电')) return 'electric'; // i18n-skip
  return 'technology';
}

export function getMediumIcon(medium, isActive) {
  const iconType = resolveMediumIconType(medium);
  const activeSuffix = isActive ? '-active' : '';
  return `/static/image/home-energy/energy-medium-${iconType}${activeSuffix}.svg`;
}
