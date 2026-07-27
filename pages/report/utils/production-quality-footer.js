/**
 * 生产品质表尾对齐（页面私有）
 * - 空白区：首行 colspan + rowspan（跨全部统计行）
 * - 标签区：每行 labelColspan
 * - 数值区：剩余叶子列，按 name 取 values（动态项目自适应）
 */

import { buildTableColumnConfig } from './report-table-columns.js';

/** 左侧空白占叶子列数 */
export const PRODUCTION_FOOTER_BLANK_COLSPAN = 4;

/** 中间标签占叶子列数 */
export const PRODUCTION_FOOTER_LABEL_COLSPAN = 2;

function cellText(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return value;
}

/**
 * stats: [{ key, label, values }]
 * columns: 当前完整列配置（内部展平叶子）
 */
export function buildProductionQualityFooterRows(stats, columns) {
  const leafCols = buildTableColumnConfig(columns || []).newCols;

  const blankColspan = PRODUCTION_FOOTER_BLANK_COLSPAN;
  const labelColspan = PRODUCTION_FOOTER_LABEL_COLSPAN;
  const valueCols = leafCols.slice(blankColspan + labelColspan);
  const list = stats || [];
  const blankRowspan = list.length;

  return list.map((row, index) => {
    const values = row.values || {};
    const cells = [];

    if (index === 0 && blankColspan > 0 && blankRowspan > 0) {
      cells.push({
        colspan: blankColspan,
        rowspan: blankRowspan,
        text: '',
        align: 'center',
      });
    }

    cells.push({
      colspan: labelColspan,
      text: row.label || '',
      align: 'center',
    });

    valueCols.forEach(col => {
      cells.push({
        text: cellText(values[col.name]),
        align: col.align || 'right',
      });
    });

    return {
      key: row.key || row.label,
      cells,
    };
  });
}
