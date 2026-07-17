/**
 * 报表列配置工具（类型 A：表头 children 合并）
 * - buildTableColumnConfig：展平叶子列并算总宽
 * - isTotalRow / formatCellValue：行样式与单元格展示
 */

/** 将 columns 配置展平为 tbody 可用的叶子列，并计算表格总宽 */
export function buildTableColumnConfig(columns) {
  const newCols = [];
  let width = 0;

  (columns || []).forEach(col => {
    if (col.children && col.children.length) {
      col.children.forEach(childCol => {
        const colWidth = childCol.width || 80;
        width += colWidth;
        newCols.push({ ...childCol, parentName: col.title });
      });
      return;
    }
    const colWidth = col.width || 80;
    width += colWidth;
    newCols.push(col);
  });

  return {
    newCols,
    width,
    childCols: newCols.filter(col => col.parentName),
  };
}

/** 合计行加粗底色（对齐智脑 ts-table） */
export function isTotalRow(data) {
  return (
    data?.orgName?.indexOf('合计') > -1 ||
    data?.region?.indexOf('合计') > -1 ||
    data?.region?.indexOf('总计') > -1 ||
    data?.name?.indexOf('合计') > -1 ||
    (data?.bold && data?.name !== '综合水泥(含熟料)')
  );
}

/** 单元格展示：demo 阶段不引入 ts-rate，rate 类型仅追加 % */
export function formatCellValue(data, col) {
  const value = data?.[col.name];
  if (value === null || value === undefined || value === '') {
    return '--';
  }
  if (col.type === 'rate' && !col.hidePercent) {
    return `${value}%`;
  }
  return value;
}
