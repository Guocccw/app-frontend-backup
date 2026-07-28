/**
 * 进厂品质表尾对齐（页面私有）
 * - 左侧 labelColspan 合并文案
 * - 合计行：标签 + 三个重量列均为「合计」文案（对齐设计稿）
 * - 其它统计行：重量列取 values；动态品质列按 leafCols 补空或取值
 */

import { buildTableColumnConfig } from './report-table-columns.js';

/** 表尾文案合并：检验状态…运输编号 */
export const INCOMING_FOOTER_LABEL_COLSPAN = 7;

/** 标签右侧有数的固定列，根据后端字段调整 */
export const INCOMING_FOOTER_VALUE_NAMES = [
  'netWeight',
  'deductWeight',
  'finalWeight',
];

function cellText(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return value;
}

/**
 * stats: [{ key, label, values }]（接口或 mock） => 行数据
 * columns: 当前完整列配置（内部展平叶子） => 列数据
 */
export function buildIncomingQualityFooterRows(stats, columns) {
  const leafCols = buildTableColumnConfig(columns || []).newCols; // 总的列个数

  const labelColspan = INCOMING_FOOTER_LABEL_COLSPAN; // 表尾合并列Colspan
  const valueNames = INCOMING_FOOTER_VALUE_NAMES; // 合计列
  const fixedLeafCount = labelColspan + valueNames.length; // 总列数
  const dynamicCols = leafCols.slice(fixedLeafCount); // 动态列数量
  const list = stats || [];

  return list.map(row => {
    const isSum = row.key === 'sum' || row.label === '合计';
    const values = row.values || {};

    // 首列
    const cells = [
      {
        colspan: labelColspan,
        text: row.label || '',
        align: 'center',
      },
    ];

    // 计算每一列的值（只包含三个重量）
    valueNames.forEach(name => {
      cells.push({
        text: isSum ? '合计' : cellText(values[name]),
        align: 'right',
      });
    });

    // 动态空列填充
    dynamicCols.forEach(col => {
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
