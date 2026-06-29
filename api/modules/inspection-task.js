import { GET, POST, UPLOAD } from '../service.js';

/** 待检/已检/漏检分组列表（按巡检计划分组） */
export const queryOpexPatrolList = async (data = {}) => {
  return POST('/imom-business-patrol/w/patrolTasks/queryOpexPatrolList', data);
};

/** 按条件树查询巡检任务（列表底栏扫码校验待检任务是否存在） */
export const searchPatrolTasks = async (data = {}) => {
  return POST('/imom-business-patrol/w/patrolTasks/searchPost', data);
};

/** 批量提交漏检说明 */
export const submitPatrolLoss = async (data = []) => {
  return POST('/imom-business-patrol/w/patrolTasks/loss', data);
};

/** 待检/漏检等 OPEX 任务数量统计 */
export const countPatrolOpex = async (data = {}) => {
  return POST('/imom-business-patrol/w/stas/countPatrolOpex', data);
};

/** 按计划与设备查询巡检任务列表（详情页多方案分组） */
export const listPatrolByParams = async (data = {}) => {
  return POST('/imom-business-patrol/w/patrolTasks/listPatrolByParams', data);
};

/** 设备待检任务（无计划维度） */
export const listTopatrolByEqt = async (eqtId, query = {}) => {
  const params = new URLSearchParams({
    isNow: 'true',
    isSort: 'true',
    ...query,
  });
  return GET(
    `/imom-business-patrol/w/patrolTasks/${eqtId}/listTopatrolByEqt?${params.toString()}`
  );
};

/** 巡检任务详情 */
export const getPatrolTask = async id => {
  return GET(`/imom-business-patrol/w/patrolTasks/${id}/get`);
};

/** 设备运行状态 */
export const findEqtRunningStatus = async eqtId => {
  return GET(
    `/imom-business-equipment/w/factoryObjectParams/${eqtId}/findEqtRunningStatus`
  );
};

/** 巡检任务项振动波形/频谱 */
export const getPatrolTaskVibra = async taskItemId => {
  return GET(`/imom-business-patrol/w/patrolTasks/${taskItemId}/getVibra`);
};

/** 隐患/在途工单警告类型 */
export const queryBugReportViewType = async eqtId => {
  return POST(
    `/imom-business-equipment/w/bugReports/queryBugReportViewType/${eqtId}`,
    {}
  );
};

/** 隐患/在途工单警告明细 */
export const queryBugReportRecent = async (eqtId, bugReportViewTypeEnum) => {
  return POST(
    `/imom-business-equipment/w/bugReports/queryBugReportRecent/${eqtId}/${bugReportViewTypeEnum}/3`,
    {}
  );
};
