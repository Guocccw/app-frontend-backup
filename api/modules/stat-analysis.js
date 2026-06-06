import { POST } from '../service.js';

/** 巡检任务统计 */
export const getEqtPatrolState = async (data = {}) => {
  return POST('/imom-business-patrol/w/stas/eqtState', data);
};

/** 隐患任务统计 */
export const getBugReportStatusStatis = async (data = {}) => {
  return POST('/imom-business-equipment/w/equipments/getBugReportStatusStatis', data);
};

/** 维护任务统计 */
export const getTaskStatusStatis = async (data = {}) => {
  return POST('/imom-business-equipment/w/equipments/getTaskStatusStatis', data);
};

/** 保养提醒 */
export const getMaintReminderAndHistory = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/getMaintReminderAndHistory', data);
};

/** 保养润滑油消耗统计 */
export const getMaintMaterialConsume = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/getMaintMaterialConsume', data);
};

/** 工单来源统计 */
export const getTaskSourceStatistics = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/getTaskSourceStatistics', data);
};

/** 工单完成统计 */
export const getTaskStatusStatistics = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/getTaskStatusStatistics', data);
};

/** 隐患分析 */
export const getBugAnalysis = async (data = {}) => {
  return POST('/imom-business-equipment/w/bugReports/getBugAnalysis', data);
};

/** 故障分析 */
export const getBugFaultAnalysis = async (data = {}) => {
  return POST('/imom-business-equipment/w/bugReports/getBugFaultAnalysis', data);
};

/** 用料统计 TopN */
export const getTaskMaterialForStatisTopN = async (data = {}) => {
  return POST('/imom-business-equipment/w/taskItemMaterials/getTaskMaterialForStatisTopN', data);
};

/** 报警次数 TopN */
export const getAlarmEventNumStatisTopN = async (data = {}) => {
  return POST('/imom-business-equipment/w/alarmEvents/getAlarmEventNumStatisTopN', data);
};

/** 报警时长 TopN */
export const getAlarmEventDurationStatisTopN = async (data = {}) => {
  return POST('/imom-business-equipment/w/alarmEvents/getAlarmEventDurationStatisTopN', data);
};

/** 查询维护/维修工单列表（统计分析下钻） */
export const searchTasks = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks', data);
};

/** 查询巡检任务列表 */
export const searchPatrolTasks = async (data = {}) => {
  return POST('/imom-business-patrol/w/patrolTasks/searchPost', data);
};
