import { DASHBOARD_DETAIL_DEMO, DASHBOARD_LIST_DEMO } from '../mock/home-dashboard.js';

const sleep = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

export const getDashboardListDemo = async () => {
  await sleep(220);
  return {
    code: 200,
    data: DASHBOARD_LIST_DEMO.map(item => ({ ...item })),
    msg: 'ok',
  };
};

/**
 * 关键契约说明：
 * 1) 统一由 dashboardId 指定驾驶舱，便于后续平滑替换真实查询参数；
 * 2) 在 API 层抛出可消费错误，页面仅负责兜底提示与回退状态。
 */
export const getDashboardDetailDemo = async (params = {}) => {
  await sleep(280);
  const dashboardId = params.dashboardId;
  if (!dashboardId) {
    throw new Error('dashboardId不能为空');
  }
  const detail = DASHBOARD_DETAIL_DEMO[dashboardId];
  if (!detail) {
    throw new Error('未找到对应驾驶舱详情数据');
  }
  return {
    code: 200,
    data: {
      dashboardId,
      mainMetrics: (detail.mainMetrics || []).map(item => ({ ...item })),
      extraMetrics: (detail.extraMetrics || []).map(item => ({ ...item })),
    },
    msg: 'ok',
  };
};
