import { GET, POST } from '../service.js';

const PROCESS_TYPE_ORDER_FIELD = {
  0: 'taskToTime',
  1: 'startTime',
  2: 'actualTime',
  3: 'taskToTime',
};

/**
 * 获取待办任务列表（分页）
 * @param {Object} params - 请求参数
 * @param {number} params.page - 当前页码（从0开始）
 * @param {number} params.size - 每页条数
 * @param {number} params.processType - 任务类型：0-待我处理，1-我已发起，2-我已处理，3-抄送我的
 * @returns {Promise}
 */
export const getTodoTaskList = async (params = {}) => {
  const { page = 0, size = 10, processType = 0 } = params;
  const orderField = PROCESS_TYPE_ORDER_FIELD[processType] || 'taskToTime';

  const requestData = {
    page: {
      orders: [
        {
          property: orderField,
          direction: 'DESC',
        },
      ],
      page,
      size,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: [
        {
          property: 'processType',
          value: [processType],
          operator: 'IN',
          connect: 'SINGLE',
          children: null,
        },
      ],
    },
    addition: null,
  };

  return await POST(
    '/leapower-workflow/w/wfTask/getPageListToDoTaskByWebRequest',
    requestData
  );
};

export const getFormVariable = async (params = {}) => {
  return await POST('/leapower-workflow/w/wfTask/getFormVariable', {
    businessKey: '',
    processInstId: params.processInstId,
    taskId: params.taskId,
  });
};

export const getRepairDetail = async (id) => {
  return await GET(`/imom-business-equipment/w/tasks/${id}/get`);
};

export const getBugDetail = async (id) => {
  return await GET(`/imom-business-equipment/w/bugReports/${id}/get`);
};

export const getHiDangerDetail = async (id) => {
  return await GET(`/imom-business-hse/w/dangerManagers/${id}/get`);
};
