/**
 * 设备台账 API（与旧版 eqtdao / 设备发卡共用设备域接口）
 */
import { GET, POST } from '../service.js';

/** 区域 + 设备树（旧版 areaAndEquipmentTree） */
export const getAreaAndEquipmentTree = async orgId => {
  return GET(`/imom-business-equipment/w/equipments/${orgId}/areaAndEquipmentTree`);
};

/** 按编码/名称搜索设备（旧版 equipments POST） */
export const searchEquipments = async webRequest => {
  return POST('/imom-business-equipment/w/equipments', webRequest);
};

/** 树节点下设备分页（含 myCollection 收藏筛选） */
export const getChildEquipmentsOfTreeNode = async webRequest => {
  return POST('/imom-business-equipment/w/equipments/childEquipmentsOfTreeNode', webRequest);
};

/** 收藏中心：收藏/取消收藏（管理端 collectionCenter，type 固定 EQT_INFO） */
export const addOrDelCollection = async payload => {
  return POST('/imom-business-equipment/w/collectionCenter/addOrDelCollection', payload);
};

/** 设备详情（旧版 eqtdao.getEqtDetail） */
export const getEqtDetail = async id => {
  return GET(`/imom-business-equipment/w/equipments/${id}/get`);
};

/** 累计/本次运行时间（旧版 eqtdao.getSumAndLastDuration） */
export const getSumAndLastDuration = async payload => {
  return POST('/leapower-business-manufacturing/w/dwhStatDurations/getSumAndLastDuration', payload);
};

/** SOP 巡检标准（旧版 eqtTpmInspectionStandards） */
export const eqtTpmInspectionStandards = async webRequest => {
  return POST('/imom-business-equipment/w/eqtTpmInspectionStandards', webRequest);
};

/** SOP 润滑标准（旧版 eqtTpmStandardLubrications） */
export const eqtTpmStandardLubrications = async webRequest => {
  return POST('/imom-business-equipment/w/eqtTpmStandardLubrications', webRequest);
};

/** SOP 备件更换标准（旧版 eqtTpmSparePartsReplacements） */
export const eqtTpmSparePartsReplacements = async webRequest => {
  return POST('/imom-business-equipment/w/eqtTpmSparePartsReplacements', webRequest);
};

/** 运维巡检记录（旧版 getOpPatrol） */
export const searchPatrolTasks = async webRequest => {
  return POST('/imom-business-patrol/w/patrolTasks/searchPost', webRequest);
};

/** 运维隐患记录（旧版 getBugList → dao.getBugListByEqt） */
export const getBugListByEqt = async webRequest => {
  return POST('/imom-business-equipment/w/bugReports', webRequest);
};

/** 运维隐患（别名，与 getBugListByEqt 相同） */
export const searchBugReports = getBugListByEqt;

/** 运维润滑任务（旧版 getOpInfo） */
export const searchTaskItems = async webRequest => {
  return POST('/imom-business-equipment/w/taskItems/searchPost', webRequest);
};

/** 运维备件更换（旧版 getOpPart） */
export const searchTaskItemMaterials = async webRequest => {
  return POST('/imom-business-equipment/w/taskItemMaterials/searchPost', webRequest);
};

/** 运维维护记录（旧版 getTasks） */
export const searchTasks = async webRequest => {
  return POST('/imom-business-equipment/w/tasks', webRequest);
};

/** 设备驾驶舱 - 在线监测设备 */
// export const getEquipmentCockpitOnlineMonitor = async () => {
//   return GET('/imom-business-equipment/w/equipmentCockpit/onlineMonitor');
// };

/** 设备驾驶舱 - 核心功勋运转率（params: { period: 'today' | 'yesterday' | 'month' }） */
// export const getEquipmentCockpitOperationRate = async params => {
//   return GET('/imom-business-equipment/w/equipmentCockpit/operationRate', params);
// };

/** 设备驾驶舱 - 运维看板（params: { period, tab }） */
// export const getEquipmentCockpitOmBoard = async params => {
//   const { tab, ...rest } = params || {};
//   return GET(`/imom-business-equipment/w/equipmentCockpit/omBoard/${tab}`, rest);
// };

/** 设备驾驶舱 - 设备报警次数 TOP5（params: { period: 'today' | 'yesterday' | 'month' }） */
// export const getEquipmentCockpitAlarmTop5 = async params => {
//   return GET('/imom-business-equipment/w/equipmentCockpit/alarmTop5', params);
// };
