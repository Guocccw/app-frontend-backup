import { POST } from '../service.js';

export const getMaintTaskStatNumByCurrentUser = async (data = {}) => {
  return POST(
    '/imom-business-equipment/w/operationApp/maintTaskStatNumByCurrentUser',
    data
  );
};

export const getMaintTasks = async data => {
  return POST('/imom-business-equipment/w/tasks/getMaintTasks', data);
};

export const getMaintReminder = async data => {
  return POST('/imom-business-equipment/w/tasks/getMaintReminder', data);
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

export const getMaintItems = async data => {
  return POST('/imom-business-equipment/w/maintTaskDispatch/getMaintItems', data);
};

export const checkMaintItemDuplicate = async data => {
  return POST('/imom-business-equipment/w/maintTaskDispatch/checkMaintItemDuplicate', data);
};

export const createMaintItem = async data => {
  return POST('/imom-business-equipment/w/maintTaskDispatch/createMaintItem', data);
};

export const dispatchMaintTask = async data => {
  return POST('/imom-business-equipment/w/maintTaskDispatch/dispatch', data);
};
