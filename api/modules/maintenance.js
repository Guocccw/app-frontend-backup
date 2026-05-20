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

export const getMaintSpecialties = async (data = {}) => {
  return POST('/imom-business-equipment/w/maintTaskDispatch/getSpecialties', data);
};

export const getMaintTeams = async (data = {}) => {
  return POST('/imom-business-equipment/w/maintTaskDispatch/getTeams', data);
};

export const getMaintPlanExecutors = async (data = {}) => {
  return POST('/imom-business-equipment/w/maintTaskDispatch/getPlanExecutors', data);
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
