/** 驾驶舱图表与演示数据 i18n 辅助 */

export const SALES_CHART_MONTH_COUNT = 7;

export function getSalesChartMonths(t) {
  return Array.from({ length: SALES_CHART_MONTH_COUNT }, (_, index) =>
    t(`cockpit.chartMonth${index + 1}`)
  );
}
