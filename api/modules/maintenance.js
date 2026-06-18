import { GET, POST, PUT, UPLOAD } from '../service.js';

export const getMaintTaskStatNumByCurrentUser = async (data = {}) => {
  return POST(
    '/imom-business-equipment/w/operationApp/maintTaskStatNumByCurrentUser',
    data
  );
};

export const getMaintTasks = async data => {
  return POST('/imom-business-equipment/w/tasks/getMaintTasks', data);
};

export const getMaintTasksByTimeLimit = async data => {
  return POST('/imom-business-equipment/w/tasks/getMaintTasksByTimeLimit', data);
};

export const getMaintTaskDetail = async id => {
  return GET(`/imom-business-equipment/w/tasks/${id}/get`);
};

export const updateMaintTask = async (id, data) => {
  return PUT(`/imom-business-equipment/w/tasks/${id}/update`, data, {
    header: {
      'terminal-type': 'OPEX',
      'X-Requested-With': 'XMLHttpRequest',
    },
  });
};

export const submitMaintanceComplete = async params => {
  return UPLOAD('/file/leapower-oss/upload/imom-business-equipment/opMaintance?', params, {
    timeout: 120000,
    header: {
      'terminal-type': 'OPEX',
      'X-Requested-With': 'XMLHttpRequest',
    },
  });
};

export const getMaintReminder = async data => {
  return POST('/imom-business-equipment/w/tasks/getMaintReminder', data);
};

/** 保养分析 - 保养提醒（环形图） */
export const getMaintReminderAndHistory = async data => {
  return POST('/imom-business-equipment/w/tasks/getMaintReminderAndHistory', data);
};

/** 保养分析 - 保养油耗统计 TopN */
export const getMaintMaterialConsume = async data => {
  return POST('/imom-business-equipment/w/tasks/getMaintMaterialConsume', data);
};

export const getAnalysisTeam = async data => {
  return POST('/leapower-user/w/teams', data);
};

export const getChildAccountsByMainAccIdOrOrgUuid = async data => {
  return POST('/leapower-user/w/accountMains/getChildAccountsByMainAccIdOrOrgUuid', data);
};

export const getChildEquipmentsOfTreeNode = async data => {
  return POST('/imom-business-equipment/w/equipments/childEquipmentsOfTreeNode', data);
};

export const getEquipmentMaintItems = async data => {
  return POST('/imom-business-equipment/w/equipmentMaintItems', data);
};

export const getEquipmentMaintItemsByEqtId = async id => {
  return GET(`/imom-business-equipment/w/equipmentMaintItems/${id}/get`);
};

export const quickMaintenance = async data => {
  return POST('/imom-business-equipment/w/tasks/quickMaintenance', data);
};

export const getMaintItemCatalog = async data => {
  return POST('/imom-business-equipment/w/maintItems', data);
};

export const batchUpdateEquipmentMaintItems = async (equipmentId, data) => {
  return POST(`/imom-business-equipment/w/equipmentMaintItems/${equipmentId}/batchUpdate`, data);
};

export const getMaterials = async data => {
  return POST('/leapower-storage/w/materials', data);
};

export const getMaterialDocNo = async data => {
  return PUT('/leapower-storage/w/materials/docNo', data);
};

export const getMaterialSequenceRules = async data => {
  return POST('/leapower-user/w/sysSequenceRules', data);
};

export const getMaterialCategories = async data => {
  return POST('/leapower-storage/w/materialCategorys', data);
};

export const getUnits = async data => {
  return POST('/leapower-user/w/units', data);
};

export const createMaterial = async data => {
  return POST('/leapower-storage/w/materials/create', data);
};

export const submitMaintTask = async data => {
  return POST('/imom-business-equipment/w/tasks/submitMaintTask', data);
};
