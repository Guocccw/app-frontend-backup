import { normalizeRateNumber } from '../utils/energy-running-report.js';

/**
 * 构建单张报告卡片的半环仪表盘 option
 * @param {object} card - reportCards 中的单项
 */
export function buildGaugeOption(card) {
  const sysStopRate = normalizeRateNumber(card.statusRows[0]?.rate);
  const effectRunRate = normalizeRateNumber(card.statusRows[1]?.rate);
  const ineffectiveRunRate = normalizeRateNumber(card.statusRows[2]?.rate);
  const totalRate = sysStopRate + effectRunRate + ineffectiveRunRate;
  const sysStopValue = totalRate > 0 ? sysStopRate / totalRate * 100 : 100;
  const effectRunValue = totalRate > 0 ? effectRunRate / totalRate * 100 : 0;
  const ineffectiveRunValue = totalRate > 0 ? ineffectiveRunRate / totalRate * 100 : 0;

  return {
    animation: false,
    backgroundColor: 'transparent',
    series: [
      {
        type: 'gauge',
        radius: '118%',
        center: ['50%', '90%'],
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
          lineStyle: { color: '#c6d0dc', width: 1 }
        },
        splitLine: {
          show: true,
          length: 12,
          distance: -18,
          lineStyle: { color: '#9aa8b5', width: 2 }
        },
        title: { show: false },
        detail: { show: false },
        data: [{ value: 0 }]
      },
      {
        type: 'pie',
        radius: ['135%', '155%'],
        center: ['50%', '90%'],
        startAngle: 180,
        clockwise: true,
        silent: true,
        avoidLabelOverlap: false,
        label: { show: false },
        labelLine: { show: false },
        data: [
          { value: sysStopValue, itemStyle: { color: '#ff6464' } },
          { value: effectRunValue, itemStyle: { color: '#2da3ff' } },
          { value: ineffectiveRunValue, itemStyle: { color: '#ffc12b' } },
          { value: 100, itemStyle: { color: 'transparent' } }
        ]
      }
    ]
  };
}
