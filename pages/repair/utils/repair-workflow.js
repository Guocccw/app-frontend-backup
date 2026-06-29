import { API } from '@/api/index.js';
import { REPAIR_BUSINESS_KEY, REPAIR_PAGE_KEY } from './repair-enum.js';

/** 维修任务状态，与旧版 Constance.设备任务状态 一致 */
export const REPAIR_TASK_STATUS = {
  XINJIAN: 'XINJIAN',
  DAIZHIXING: 'DAIZHIXING',
  YIZHIXING: 'YIZHIXING',
  YIYANSHOU: 'YIYANSHOU',
};

/** 列表 Tab key，与旧版 eqtrepairmain activeName 一致 */
export const REPAIR_LIST_TAB = {
  WAIT_FOR_ME: 'waitForMeNum',
  PROCESSED: 'ihaveDealtWithNum',
  NEWLY_CREATED: 'inewlyCreatedNum',
};

/** 工作流按钮 operateVal 分类，与旧版 workflowmix.handleWorkFlowEqt 一致 */
export const getWorkflowActionKind = operateVal => {
  const val = String(operateVal || '');
  if (val === 'tongyi' || val === 'faqi') {
    return 'approve';
  }
  if (val === 'tuihui' || val === 'repeal') {
    return 'reject';
  }
  if (val === 'weipai') {
    return 'transfer';
  }
  return 'other';
};

export const isPrimaryWorkflowButton = btn =>
  getWorkflowActionKind(btn?.operateVal) === 'approve';

export const isRejectWorkflowButton = btn =>
  getWorkflowActionKind(btn?.operateVal) === 'reject';

export const isTransferWorkflowButton = btn =>
  getWorkflowActionKind(btn?.operateVal) === 'transfer';

/** 后端 operateName 常见英文值 → i18n 键 */
const WORKFLOW_NAME_I18N_KEY = {
  completion: 'repair.repairPendingExecSubmitAudit',
  complete: 'repair.repairPendingExecSubmitAudit',
  submit: 'repair.repairPendingExecSubmitAudit',
  submitaudit: 'repair.repairPendingExecSubmitAudit',
  agree: 'repair.repairWorkflowBtnApprove',
  approval: 'repair.repairWorkflowBtnApprove',
  approve: 'repair.repairWorkflowBtnApprove',
  reject: 'repair.repairWorkflowBtnReject',
  transfer: 'repair.repairPendingExecTransfer',
  dispatch: 'repair.repairWorkflowBtnDispatch',
  save: 'repair.repairTaskSave',
};

/** operateVal → i18n 键（operateName 无中文时的兜底） */
const WORKFLOW_VAL_I18N_KEY = {
  tongyi: 'repair.repairWorkflowBtnApprove',
  faqi: 'repair.repairPendingExecSubmitAudit',
  tuihui: 'repair.repairWorkflowBtnReject',
  repeal: 'repair.repairWorkflowBtnRevoke',
  weipai: 'repair.repairPendingExecTransfer',
};

/**
 * 工作流按钮展示文案：优先保留后端中文名，英文 operateName 映射为 i18n
 */
export const resolveWorkflowButtonLabel = (button, t) => {
  const name = String(button?.operateName || '').trim();
  const val = String(button?.operateVal || '').trim().toLowerCase();

  if (/[\u4e00-\u9fff]/.test(name)) {
    return name;
  }

  const normalizedName = name.toLowerCase().replace(/\s+/g, '');
  const nameKey = WORKFLOW_NAME_I18N_KEY[normalizedName];
  if (nameKey && typeof t === 'function') {
    return t(nameKey);
  }

  const valKey = WORKFLOW_VAL_I18N_KEY[val];
  if (valKey && typeof t === 'function') {
    return t(valKey);
  }

  return name || (typeof t === 'function' ? t('repair.repairConfirm') : '');
};

/** 派工类同意按钮：先 update 再提交流程 */
export const isDispatchWorkflowButton = btn => {
  const val = String(btn?.operateVal || '');
  const name = String(btn?.operateName || '');
  return val === 'tongyi' && name.includes('派工');
};

/**
 * 当前节点业务阶段：保存 / 派工 / 完工
 * 对齐旧版 eqtrepairdetail.disButton
 */
export const getRepairActionPhase = task => {
  if (!task?.id) {
    return 'save';
  }
  if (task.status === REPAIR_TASK_STATUS.XINJIAN) {
    return 'dispatch';
  }
  return 'complete';
};

/** 列表进入详情时是否携带 needWf=1（仅「待我处理」Tab） */
export const parseRepairNeedWfFromListTab = listTabKey =>
  listTabKey === REPAIR_LIST_TAB.WAIT_FOR_ME;

/**
 * 是否请求工作流按钮
 * 对齐 eqtrepairdetail.getDetail：needWf || 已处理 Tab 且待完工
 */
export const shouldFetchRepairWorkflow = ({
  task,
  listTabKey,
  needWfFromRoute = false,
}) => {
  if (needWfFromRoute) {
    return true;
  }
  if (
    listTabKey === REPAIR_LIST_TAB.PROCESSED &&
    task?.status === REPAIR_TASK_STATUS.DAIZHIXING
  ) {
    return true;
  }
  return false;
};

/**
 * afterWorkflow 后处理
 * 已处理 Tab + 待完工 + 多按钮 → 隐藏操作区（只读查看）
 */
export const resolveRepairWorkflowDef = ({ workFlowDef, task, listTabKey }) => {
  if (!workFlowDef) {
    return null;
  }
  // console.log('workFlowDef', workFlowDef);
  const buttons = workFlowDef.operateInfoList || [];
  if (
    task?.status === REPAIR_TASK_STATUS.DAIZHIXING &&
    listTabKey === REPAIR_LIST_TAB.PROCESSED &&
    buttons.length > 1
  ) {
    return null;
  }
  return workFlowDef;
};

/**
 * 无流程实例时展示「保存」底栏
 * 对齐 wfInstanceId == null && from == edit → from = add
 */
export const shouldUseLegacySaveMode = ({
  task,
  workFlowDef,
  isCreateMode = false,
}) => {
  if (isCreateMode) {
    return true;
  }
  if (!task?.id) {
    return true;
  }
  if (!task.wfInstanceId && task.status === REPAIR_TASK_STATUS.XINJIAN) {
    return !getWorkflowButtons(workFlowDef).length;
  }
  return false;
};

/** 撤回态：首个按钮为 repeal 时界面只读 */
export const isRepairWorkflowRepeal = workFlowDef => {
  const first = workFlowDef?.operateInfoList?.[0];
  return first?.operateVal === 'repeal';
};

/** 维修任务创建人 ID */
export const getRepairTaskCreatorId = task => {
  if (!task) {
    return '';
  }
  return (
    task.creator?.id || task.leadingAccount?.id || task.leaderAccount?.id || ''
  );
};

/** 拉取当前任务可操作按钮 */
export const fetchRepairTaskWorkflow = async ({ task, orgId }) => {
  if (!orgId) {
    return null;
  }
  const res = await API.repair.getWorkflowInsByParams({
    pageKey: REPAIR_PAGE_KEY,
    procInsId: task?.wfInstanceId || null,
    orgId,
    taskId: task?.taskId || null,
    creator: getRepairTaskCreatorId(task) || null,
  });
  if (res?.status === 'success' && res?.data) {
    return res.data;
  }
  return null;
};

/**
 * 加载详情后统一解析工作流定义
 */
export const loadRepairTaskWorkflowDef = async ({
  task,
  orgId,
  listTabKey = '',
  needWfFromRoute = false,
}) => {
  if (!shouldFetchRepairWorkflow({ task, listTabKey, needWfFromRoute })) {
    return null;
  }
  const raw = await fetchRepairTaskWorkflow({ task, orgId });
  return resolveRepairWorkflowDef({ workFlowDef: raw, task, listTabKey });
};

export const getWorkflowButtons = workFlowDef => {
  if (!workFlowDef?.operateInfoList?.length) {
    return [];
  }
  return workFlowDef.operateInfoList.filter(
    btn => btn && (btn.id != null || btn.operateVal)
  );
};

/** 是否展示工作流底栏（不含「保存」模式） */
export const shouldShowRepairWorkflowFooter = workFlowDef =>
  getWorkflowButtons(workFlowDef).length > 0;

/** 组装 actButtonByBtnID 的 variables（键名与旧版 assemblyVariables menuNo 一致） */
export const buildWorkflowVariables = (task, extra = {}) => ({
  ...extra,
  inspectWork: task,
});

/** 提交工作流按钮 */
export const actRepairWorkflowButton = async ({
  button,
  workFlowDef,
  task,
  comment,
  handlers,
}) => {
  const variables = buildWorkflowVariables(task);
  if (handlers) {
    variables.handlers = handlers;
  }
  return API.repair.actButtonByBtnID({
    id: button.id,
    businessKey: REPAIR_BUSINESS_KEY,
    comment: comment || null,
    processDefinitionKey: workFlowDef.workflowDefinitionKey,
    taskId: workFlowDef.taskId,
    variables,
  });
};

