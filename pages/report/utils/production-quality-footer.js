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

// 把每一行分成了三个部分，空白部分
export function buildProductionQualityFooterRows(stats, columns) {
  const leafCols = buildTableColumnConfig(columns || []).newCols;

  const blankColspan = PRODUCTION_FOOTER_BLANK_COLSPAN; // 空白列Colspan
  const labelColspan = PRODUCTION_FOOTER_LABEL_COLSPAN; // label列Colspan
  const valueCols = leafCols.slice(blankColspan + labelColspan); // 动态列Colspan
  const list = stats || [];
  const blankRowspan = list.length; // 空白列 Rowspan，按后端返回的统计行数

  // 遍历每一行
  return list.map((row, index) => {
    const values = row.values || {};
    const cells = [];

    // 空白列处理，第一行我们push进去，后续行不处理
    if (index === 0 && blankColspan > 0 && blankRowspan > 0) {
      cells.push({
        colspan: blankColspan,
        rowspan: blankRowspan,
        text: '',
        align: 'center',
      });
    }

    // label列colspan处理
    cells.push({
      colspan: labelColspan,
      text: row.label || '',
      align: 'center',
    });

    // 动态列处理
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
