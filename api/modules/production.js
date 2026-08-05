import { POST } from '../service.js';

const getKanbanRequestOptions = () => ({
  hideLoading: true,
  ContentType: 'application/json;charset=UTF-8',
  header: {
    'Terminal-Type': 'OPEX',
    Accept: 'application/json, text/javascript, */*; q=0.01',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

/**
 * 生产看板菜单对应的图表配置与趋势数据。
 * @param {Object} params
 * @param {string} params.menuCode 菜单编码
 * @param {number} params.startDate 开始时间戳（毫秒）
 * @param {number} params.endDate 结束时间戳（毫秒）
 * @param {string} params.gran 统计粒度（固定 DAY）
 * @param {string} params.orgId 组织ID
 */
export const getKanbanConfigsByMenu = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/kanbanConfigs/menu',
    params,
    getKanbanRequestOptions()
  );
};

/**
 * 获取生产看板每个指标的当前值与单位。
 * web 端在每次查询条件变化时与 menu 接口一起调用此接口。
 * @param {Object} params
 * @param {string} params.menuCode 菜单编码
 * @param {number} params.startDate 开始时间戳（毫秒）
 * @param {number} params.endDate 结束时间戳（毫秒）
 * @param {string} params.gran 统计粒度
 * @param {string} params.orgId 组织ID
 */
export const getKanbanCountValue = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/kanbanConfigs/getCountValue',
    params,
    getKanbanRequestOptions()
  );
};
