import { normalizeRateNumber } from '../utils/energy-running-report.js';

const GAUGE_COLORS = {
  systemStop: '#ff5651',
  effective: '#0969f5',
  invalid: '#34ccd0',
  tick: '#d3e9ff',
  split: '#b8d7ff',
};

/**
 * 构建单张报告卡片的半环仪表盘 option
 * @param {object} card - reportCards 中的单项
 */
export function buildGaugeOption(card) {
  const sysStopRate = normalizeRateNumber(card.statusRows[0]?.rate);
  const effectRunRate = normalizeRateNumber(card.statusRows[1]?.rate);
  const ineffectiveRunRate = normalizeRateNumber(card.statusRows[2]?.rate);
  const totalRate = sysStopRate + effectRunRate + ineffectiveRunRate;
  const effectRunValue = totalRate > 0 ? (effectRunRate / totalRate) * 100 : 0;
  const ineffectiveRunValue =
    totalRate > 0 ? (ineffectiveRunRate / totalRate) * 100 : 0;
  // 色段从左到右按无效运行、有效运行、系统停止排列，既保留接口比例，也与 UI 的青蓝红半环一致。
  const ineffectiveEnd = ineffectiveRunValue / 100;
  const effectiveEnd = (ineffectiveRunValue + effectRunValue) / 100;

  return {
    animation: false,
    backgroundColor: 'transparent',
    series: [
      {
        type: 'gauge',
        radius: '118%',
        center: ['50%', '82%'],
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 10,
        silent: true,
        axisLine: { show: false },
        progress: { show: false },
        pointer: { show: false },
        anchor: { show: false },
        axisLabel: { show: false },
        axisTick: {
          show: true,
          splitNumber: 4,
          length: 7,
          distance: -18,
          lineStyle: { color: GAUGE_COLORS.tick, width: 1 },
        },
        splitLine: {
          show: true,
          length: 12,
          distance: -18,
          lineStyle: { color: GAUGE_COLORS.split, width: 2 },
        },
        title: { show: false },
        detail: { show: false },
        data: [{ value: 0 }],
      },
      {
        type: 'gauge',
        radius: '144%',
        center: ['50%', '82%'],
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        silent: true,
        axisLine: {
          roundCap: true,
          lineStyle: {
            width: 13,
            color: [
              [ineffectiveEnd, GAUGE_COLORS.invalid],
              [effectiveEnd, GAUGE_COLORS.effective],
              [1, GAUGE_COLORS.systemStop],
            ],
          },
        },
        progress: { show: false },
        pointer: { show: false },
        anchor: { show: false },
        axisLabel: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
        title: { show: false },
        detail: { show: false },
        data: [{ value: 0 }],
      },
    ],
  };
}
