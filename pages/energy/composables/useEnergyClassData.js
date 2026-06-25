/**
 * 班组绩效 — 数据加载与时间计算
 */
import { ref } from 'vue';
import { getAreaTree, getTeamPerformance } from '@/api/modules/energy.js';
import { userInfoStore } from '@/stores/user.js';

/**
 * 加载区域设备树，返回区域列表
 */
export async function loadAreaTreeData() {
  const userStore = userInfoStore();
  const orgId = userStore.userInfo?.currentOrgId;
  if (!orgId) {
    console.warn('[班组绩效] 未获取到组织ID');
    return [];
  }

  const res = await getAreaTree(orgId);
  if (res.status === 'success' && res.data && res.data.length > 0) {
    const areas = [];
    const extractAreas = (nodes) => {
      nodes.forEach(node => {
        if (node.type === 'AREA') {
          areas.push({ id: node.id, name: node.name });
        }
        if (node.children && node.children.length > 0) {
          extractAreas(node.children);
        }
      });
    };
    extractAreas(res.data);
    return areas;
  }
  return [];
}

/**
 * 根据日期范围类型和选择的年月，计算请求所需的时间戳与粒度
 */
export function computeTimestampAndGran(dateRangeType, selectedDateInfo) {
  const { year, month } = selectedDateInfo;
  let date;
  let gran;

  if (dateRangeType === 'year') {
    date = new Date(year, 0, 1);
    gran = 'YEAR';
  } else if (dateRangeType === 'lastMonth') {
    const lastMonth = month - 1;
    const lastMonthYear = lastMonth === 0 ? year - 1 : year;
    const lastMonthValue = lastMonth === 0 ? 12 : lastMonth;
    date = new Date(lastMonthYear, lastMonthValue - 1, 1);
    gran = 'MONTH';
  } else {
    date = new Date(year, month - 1, 1);
    gran = 'MONTH';
  }

  return { timestamp: date.getTime(), gran };
}

/**
 * 加载班组绩效数据
 * @returns {{ tableData, rankingData }} 解析后的表格与排名数据
 */
export async function fetchTeamPerformance(areaId, dateRangeType, selectedDateInfo) {
  const userStore = userInfoStore();
  const orgId = userStore.userInfo?.currentOrgId;
  if (!orgId || !areaId) {
    console.warn('[班组绩效] 参数不完整');
    return { tableData: [], rankingData: [] };
  }

  const { timestamp, gran } = computeTimestampAndGran(dateRangeType, selectedDateInfo);

  const params = { areaId, orgId, gran, date: timestamp };
  const res = await getTeamPerformance(params);

  let tableData = [];
  let rankingData = [];

  if (res.status === 'success' && res.data) {
    if (res.data.table && res.data.table.length > 0) {
      tableData = res.data.table.map(item => {
        const row = { project: item.project };
        item.data.forEach(d => { row[d.name] = d.value; });
        return row;
      });
    }
    if (res.data.paiming && res.data.paiming.length > 0) {
      rankingData = res.data.paiming;
    }
  }

  return { tableData, rankingData };
}
