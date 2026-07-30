/**
 * 出场品质表尾对齐（页面私有）
 * - 空白区：出厂日期～检验人（5 列）首行 rowspan
 * - 标签区：库别（1 列）
 * - 数值区：动态品质列
 */

import { buildTableColumnConfig } from './report-table-columns.js';

/** 左侧空白占叶子列数（出厂日期～检验人） */
export const OUTGOING_FOOTER_BLANK_COLSPAN = 5;

/** 中间标签占叶子列数（库别） */
export const OUTGOING_FOOTER_LABEL_COLSPAN = 1;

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
export function buildOutgoingQualityFooterRows(stats, columns) {
  const leafCols = buildTableColumnConfig(columns || []).newCols;

  const blankColspan = OUTGOING_FOOTER_BLANK_COLSPAN;
  const labelColspan = OUTGOING_FOOTER_LABEL_COLSPAN;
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
