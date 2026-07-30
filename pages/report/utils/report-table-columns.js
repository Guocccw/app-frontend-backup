/**
 * 报表列配置工具
 * - buildTableColumnConfig：递归多级表头矩阵 + 叶子列展平 + 总宽
 * - isTotalRow / formatCellValue：行样式与单元格展示
 */

/** 叶子列数量（用于父级 colspan） */
function getLeafCount(col) {
  if (!col.children?.length) return 1;
  return col.children.reduce((sum, child) => sum + getLeafCount(child), 0);
}

/** 单列树深度 */
function getDepth(col) {
  if (!col.children?.length) return 1;
  return 1 + Math.max(...col.children.map(getDepth));
}

/** 收集叶子列（tbody 用） */
function collectLeaves(columns, out = []) {
  (columns || []).forEach(col => {
    if (col.children?.length) {
      collectLeaves(col.children, out);
    } else {
      out.push(col);
    }
  });
  return out;
}

/**
 * 按 children 深度生成 thead 二维行
 * 每格：{ title, colspan, rowspan, width?, align?, name? }
 */
function buildHeaderRows(columns) {
  const list = columns || [];
  const maxDepth = list.length ? Math.max(...list.map(getDepth)) : 1;
  const rows = Array.from({ length: maxDepth }, () => []);

  const walk = (cols, depth) => {
    cols.forEach(col => {
      if (!col.children?.length) {
        rows[depth].push({
          title: col.title,
          name: col.name,
          colspan: 1,
          rowspan: maxDepth - depth,
          width: col.width,
          align: col.align,
        });
        return;
      }
      rows[depth].push({
        title: col.title,
        colspan: getLeafCount(col),
        rowspan: 1,
        align: col.align,
      });
      walk(col.children, depth + 1);
    });
  };

  walk(list, 0);
  return rows;
}

/** 将 columns 配置展平为叶子列，并生成多级 headerRows */
export function buildTableColumnConfig(columns) {
  const newCols = collectLeaves(columns);
  let width = 0;
  newCols.forEach(col => {
    width += col.width || 80;
  });

  return {
    newCols,
    width,
    headerRows: buildHeaderRows(columns),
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
