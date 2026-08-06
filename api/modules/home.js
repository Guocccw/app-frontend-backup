import { DASHBOARD_DETAIL_DEMO, DASHBOARD_LIST_DEMO } from '../mock/home-dashboard.js';
import { POST } from '../service.js';

const REALTIME_MESSAGE_REQUEST_SETTINGS = {
  hideLoading: true,
};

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
    throw new Error('dashboardId不能为空'); // i18n-skip 参数校验，面向开发者
  }
  const detail = DASHBOARD_DETAIL_DEMO[dashboardId];
  if (!detail) {
    throw new Error('未找到对应驾驶舱详情数据'); // i18n-skip demo 数据缺失错误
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

const readStoredUserInfo = () => {
  try {
    const raw = uni.getStorageSync('userInfo');
    if (!raw) return {};
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch (e) {
    console.warn('read userInfo failed', e);
    return {};
  }
};

const resolveUserContext = () => {
  const user = readStoredUserInfo();
  return {
    orgId: user.currentOrgId,
    accountId: user.accountId,
  };
};

const createCondition = children => ({
  property: null,
  value: null,
  type: null,
  operator: null,
  connect: 'AND',
  children: children.filter(Boolean),
});

const createSingleCondition = (property, value, operator = 'EQ') => {
  const normalized = Array.isArray(value) ? value : [value];
  if (normalized.some(item => item === null || item === undefined || item === '')) {
    return null;
  }
  return {
    property,
    value: normalized,
    operator,
    connect: 'SINGLE',
    children: null,
  };
};

const createHomeTodoWebRequest = (params = {}) => {
  const { page = 0, size = 10, processType = '0', processStatus = '0' } = params;
  return {
    page: {
      orders: [{ property: 'taskId', direction: 'DESC' }],
      page,
      size,
    },
    condition: createCondition([
      createSingleCondition('processType', [`${processType}`], 'IN'),
      createSingleCondition('processStatus', [`${processStatus}`], 'IN'),
    ]),
    addition: null,
  };
};

/**
 * 首页「我的待办」列表。
 */
export const getHomeTodoTaskList = async (params = {}) => {
  const { page = 0, size = 10, processType = 0 } = params;
  return await POST(
    '/leapower-workflow/w/wfTask/getPageListToDoTaskByWebRequest',
    createHomeTodoWebRequest({ page, size, processType })
  );
};

/**
 * 首页「消息中心」消息列表。
 * msgLevel: TODO-待办，ALARM-报警，NOTICE-通知。
 */
export const getHomeMessageList = async (params = {}) => {
  const { page = 0, size = 10, msgLevel, clientType = 'WEB_SOCKET' } = params;
  const context = resolveUserContext();
  const orgId = params.orgId ?? context.orgId;
  const receiverId = params.receiverId ?? params.accountId ?? context.accountId;

  return await POST(
    '/leapower-user/w/message',
    {
      page: {
        orders: [
          { property: 'msg.receiveDate', direction: 'DESC' },
          { property: 'id', direction: 'DESC' },
        ],
        page,
        size,
      },
      condition: createCondition([
        createSingleCondition('orgId', orgId),
        createSingleCondition('isDelete', false),
        createSingleCondition('receiverId', receiverId),
        createSingleCondition('clientType', clientType),
        createSingleCondition('msgLevel', [msgLevel], 'IN'),
      ]),
      addition: {},
    },
    REALTIME_MESSAGE_REQUEST_SETTINGS
  );
};

/**
 * 首页一级工作区未读数量。
 */
export const getHomeUnreadMessagesCountForApp = async (params = {}) => {
  return await POST(
    '/leapower-user/w/message/getUnreadMessagesCountForApp',
    createHomeTodoWebRequest(params),
    REALTIME_MESSAGE_REQUEST_SETTINGS
  );
};

/**
 * 首页消息点击后标记已读。
 * 消息接收记录使用列表行的 id；嵌套 msg.id 仅用于消息去重。
 */
export const markHomeMessagesAsRead = async msgIds => {
  if (!Array.isArray(msgIds) || !msgIds.length) return null;
  return await POST(
    '/leapower-user/w/message/markMsgInfoAsReadUnreadByIds',
    {
      msgIds,
      isRead: true,
    },
    REALTIME_MESSAGE_REQUEST_SETTINGS
  );
};
