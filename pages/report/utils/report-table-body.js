/**
 * tbody 行数据处理：嵌套分组展平 + rowspan 标记
 * - 无 children / children 为 null / []：视为扁平行
 * - 非空 children：展平为扁平行，首行 __groupRowspan=N，其余为 0
 * - 合并列在父节点，展平时拷进每一行（与 newCols.name 对齐）
 */

/** 判断是否为嵌套分组数据源（至少一项含非空 children） */
function hasNestedBodyGroups(list) {
  return list.some(item => Array.isArray(item.children) && item.children.length > 0);
}

/**
 * 规范 tbody 数据源
 * @param {Array} dataSource 后端原始数据
 * @returns {{ rows: Array, hasBodyMerge: boolean }}
 */
export function buildTableBodyRows(dataSource) {
  const list = Array.isArray(dataSource) ? dataSource : [];
  // 全部扁平（无 children / null / []）则原样返回
  if (!list.length || !hasNestedBodyGroups(list)) {
    return { rows: list, hasBodyMerge: false };
  }

  const rows = [];
  list.forEach(group => {
    const children = Array.isArray(group.children) ? group.children : [];

    // 该项无有效 children：当作一行扁平数据（去掉 children 字段，不然空[]会渲染成空行）
    if (!children.length) {
      const { children: _omit, ...rest } = group;
      rows.push(rest);
      return;
    }

    // 把父级除了children的部分放进展平的数组中
    const { children:_omit, ...parentRest } = group;
    children.forEach((child, childIndex) => {
      rows.push({
        ...child,
        ...parentRest,
        // 组内首行 rowspan=N；后续行 0 表示 merge 列不渲染 td
        __groupRowspan: childIndex === 0 ? children.length : 0,
      });
    });
  });

  return { rows, hasBodyMerge: true };
}
