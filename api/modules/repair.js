import { GET, POST, fetch } from '../service.js';

/** 获取维修任务分页列表 */
export const getRepairTasks = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/getRepairTasks', data);
};

/** 统计维修工作流各 Tab 数量 */
export const getRepairTaskWorkFlowCountStateNum = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasksWorkFlow/countStateNum', data);
};

/** 获取维修任务详情（待派工/编辑） */
export const getRepairTaskDetail = async (id) => {
  return GET(`/imom-business-equipment/w/tasks/${id}/get`);
};

/** 更新维修任务（派工保存，与旧版 tasks/{id}/update 一致） */
export const updateRepairTask = async (id, data = {}) => {
  return fetch({
    url: `/imom-business-equipment/w/tasks/${id}/update`,
    data: { ...data, id },
    method: 'PUT',
  });
};

/** 批量派工 */
export const batchDispatchRepairTasks = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/batchDispatch', data);
};

/** 批量完工 */
export const batchCompleteRepairTasks = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/batchComplete', data);
};

/** 批量延期说明 */
export const batchDelayRepairTasks = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/batchDelay', data);
};
