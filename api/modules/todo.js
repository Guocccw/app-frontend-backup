import { POST } from '../service.js';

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

  const requestData = {
    page: {
      orders: [
        {
          property: 'startTime',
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

