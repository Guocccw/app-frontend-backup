/** 按设备层级码 + 任务编号排序，对齐归档 listTopatrolByEqt?isSort=true */
export function sortPatrolTasks(tasks = []) {
  return [...(Array.isArray(tasks) ? tasks : [])].sort((left, right) => {
    const levelDiff = compareText(
      left?.equipment?.levelCode,
      right?.equipment?.levelCode
    );
    if (levelDiff !== 0) return levelDiff;
    return compareText(left?.code || left?.id, right?.code || right?.id);
  });
}

/** 巡检项按 sortOrder、部位、id 排序 */
export function sortPatrolTaskItems(items = []) {
  return [...(Array.isArray(items) ? items : [])].sort((left, right) => {
    const leftOrder = Number(left?.sortOrder);
    const rightOrder = Number(right?.sortOrder);
    if (
      Number.isFinite(leftOrder) &&
      Number.isFinite(rightOrder) &&
      leftOrder !== rightOrder
    ) {
      return leftOrder - rightOrder;
    }
    const positionDiff = compareText(left?.position, right?.position);
    if (positionDiff !== 0) return positionDiff;
    return compareText(left?.id, right?.id);
  });
}

/** 按部位分组，用于详情页分区标题展示 */
export function groupPatrolItemsByPosition(items = []) {
  const sorted = sortPatrolTaskItems(items);
  const groups = [];
  const map = new Map();

  sorted.forEach(item => {
    const position = String(item?.position || '').trim();
    const key = position || '__default__';
    if (!map.has(key)) {
      const group = {
        position,
        items: [],
      };
      map.set(key, group);
      groups.push(group);
    }
    map.get(key).items.push(item);
  });

  return groups;
}

function compareText(left, right) {
  return String(left || '').localeCompare(String(right || ''), 'zh-CN', {
    numeric: true,
    sensitivity: 'base',
  });
}

