/**
 * Demo mock：类型 A 宽表（时间行 + 表头 children 合并列）
 * 接真实 API 后由页面拉数并通过 dataSource 传入。
 */
import { buildDateRangeBetween } from './report-date-range.js';

/** 默认查询区间（跨月），与 Web 生料工序指标 demo 一致 */
export const MOCK_DEFAULT_START_DATE = '2026-06-01';
export const MOCK_DEFAULT_END_DATE = '2026-07-15';

/** 表头列配置：1#/2# 原料磨分组子指标 */
export const MOCK_RAW_MATERIAL_COLUMNS = [
  {
    name: 'time',
    title: '时间',
    width: 100,
    align: 'left',
  },
  {
    title: '1#原料磨',
    align: 'center',
    children: [
      { name: 'mill1_bodyPower', title: '本体电耗', width: 90 },
      { name: 'mill1_millPower', title: '磨机电耗', width: 90 },
      { name: 'mill1_be01', title: '斗提BE01电耗', width: 110 },
      { name: 'mill1_be02', title: '斗提BE02电耗', width: 110 },
      { name: 'mill1_fan', title: '循环风机电耗', width: 110 },
      { name: 'mill1_rate', title: '有效运转率', width: 100, type: 'rate' },
    ],
  },
  {
    title: '2#原料磨',
    align: 'center',
    children: [
      { name: 'mill2_bodyPower', title: '本体电耗', width: 90 },
      { name: 'mill2_millPower', title: '磨机电耗', width: 90 },
      { name: 'mill2_be01', title: '斗提BE01电耗', width: 110 },
      { name: 'mill2_rate', title: '有效运转率', width: 100, type: 'rate' },
    ],
  },
];

function randomMetric(base, index) {
  if (index < 2) {
    return '0.0';
  }
  return (base + (index % 10) * 0.3).toFixed(1);
}

/**
 * 按日期区间生成扁平行数据
 * @param {string} startDate YYYY-MM-DD
 * @param {string} endDate YYYY-MM-DD
 */
export function buildMockRawMaterialRowsByRange(
  startDate = MOCK_DEFAULT_START_DATE,
  endDate = MOCK_DEFAULT_END_DATE
) {
  return buildDateRangeBetween(startDate, endDate).map((time, index) => ({
    id: time,
    time,
    mill1_bodyPower: randomMetric(11.2, index),
    mill1_millPower: randomMetric(5.4, index),
    mill1_be01: randomMetric(3440, index),
    mill1_be02: randomMetric(2100, index),
    mill1_fan: randomMetric(1800, index),
    mill1_rate: index < 2 ? 0 : 90 + (index % 10),
    mill2_bodyPower: randomMetric(10.8, index),
    mill2_millPower: randomMetric(5.1, index),
    mill2_be01: randomMetric(3300, index),
    mill2_rate: index < 2 ? 0 : 88 + (index % 10),
  }));
}
