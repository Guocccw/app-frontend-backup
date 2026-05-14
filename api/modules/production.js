import { POST } from '../service.js';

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
    {
      hideLoading: true,
      ContentType: 'application/json;charset=UTF-8',
      header: {
        'Terminal-Type': 'OPEX',
        Accept: 'application/json, text/javascript, */*; q=0.01',
        'X-Requested-With': 'XMLHttpRequest',
      },
    }
  );
};
