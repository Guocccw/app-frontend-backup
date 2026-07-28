import { buildDateRangeBetween } from './report-date-range.js';

export const RAW_MATERIAL_DEFAULT_START = '2026-06-22';
export const RAW_MATERIAL_DEFAULT_END = '2026-06-22';

function buildHourlyTimeList(startDate, endDate) {
  const days = buildDateRangeBetween(startDate, endDate);
  const rows = [];
  days.forEach(day => {
    for (let h = 0; h < 24; h += 1) {
      rows.push(`${day} ${String(h).padStart(2, '0')}`);
    }
  });
  return rows;
}

function buildMetric(base, index) {
  return (base + (index % 10) * 0.3).toFixed(1);
}

/**
 * @param {object} query 来自 report-search 的 nextQuery
 * @param {string} query.startDate
 * @param {string} query.endDate
 * @param {string} [query.timeGrain] hour | day
 */
export function buildRawMaterialMockRows(query = {}) {
  const startDate = query.startDate || RAW_MATERIAL_DEFAULT_START;
  const endDate = query.endDate || RAW_MATERIAL_DEFAULT_END;
  const timeGrain = query.timeGrain || 'hour';

  const timeList =
    timeGrain === 'day'
      ? buildDateRangeBetween(startDate, endDate)
      : buildHourlyTimeList(startDate, endDate);

  const rows = timeList.map((time, index) => ({
    id: time,
    time,
    feedAmount: buildMetric(11.2, index),
    output: buildMetric(5.4, index),
    hourlyOutput: buildMetric(344, index),
    processPower: buildMetric(2100, index),
    mill1_millPower: buildMetric(1800, index),
    mill1_fan: buildMetric(900, index),
    mill1_classifier: buildMetric(600, index),
    mill1_exhaustFan: buildMetric(500, index),
    mill1_rate: index < 2 ? 0 : 90 + (index % 10),
  }));

  // 原型里的白班/中班/晚班/总计行（可选，后面再加）
  rows.push({
    id: 'shift-day',
    time: '白班',
    feedAmount: 120,
    output: 80,
    // ... 其它字段
  });

  return rows;
}
