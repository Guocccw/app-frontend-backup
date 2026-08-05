import { GET, POST, UPLOAD, fetch } from '../service.js';

/** 工作流：获取当前节点可操作按钮 */
export const getWorkflowInsByParams = async (params = {}) => {
  return GET(
    `/leapower-workflow/w/wfTask/getWorkflowInsByParams/${params.pageKey}/${params.procInsId}/${params.orgId}/${params.taskId}/${params.creator}`
  );
};

/** 工作流：执行流程办理（body 对齐旧版 doFlowwork，buttonId 只在 URL） */
export const actButtonByBtnID = async (params = {}) => {
  const { id, ...body } = params;
  return POST(`/leapower-workflow/w/wfTask/actButtonByBtnID/${id}`, body);
};

/** 工作流：获取下一节点可选处理人（对齐旧版 startGetProcessUser） */
export const getProcessUser = async (params = {}) => {
  const { pageKey, orgId, workflowNextProcDTO } = params;
  return POST(
    `/leapower-workflow/w/wfTask/startGetProcessUser/${pageKey}/${orgId}`,
    workflowNextProcDTO
  );
};

/** 审核配置分页（维修验收人 WEIXIUYANSHOUREN） */
export const getAuditConfigs = async (data = {}) => {
  return POST('/imom-business-equipment/w/auditConfigs', data);
};

/** App 专用维修任务分页（部分场景条数少于通用 /w/tasks，列表请优先 getTasks） */
export const getRepairTasks = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/getRepairTasks', data);
};

/**
 * 工单通用分页（/w/tasks）
 * 对齐旧版 eqtrepairmain.onListLoadTask（dao.getTasks），维修列表主查询用此接口
 */
export const getTasks = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/searchForApp', data);
};

/** 统计维修工作流各 Tab 数量 */
export const getRepairTaskWorkFlowCountStateNum = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasksWorkFlow/countStateNum', data);
};

/** 获取维修任务详情 */
export const getRepairTaskDetail = async id => {
  return GET(`/imom-business-equipment/w/tasks/${id}/get`);
};

const REPAIR_TASK_UPLOAD_PATH =
  '/file/leapower-oss/upload/imom-business-equipment/inspectWork?';

/** 维修任务完工附件上传（与旧版 inspectWork menuNo 一致） */
export const uploadRepairTaskAttachments = async (params = {}) =>
  UPLOAD(REPAIR_TASK_UPLOAD_PATH, params, {
    timeout: 120000,
    hideLoading: true,
    header: {
      'terminal-type': 'OPEX',
      'X-Requested-With': 'XMLHttpRequest',
    },
  });

/** 更新维修任务（派工/完工保存） */
export const updateRepairTask = async (id, data = {}) => {
  return fetch({
    url: `/imom-business-equipment/w/tasks/${id}/update`,
    data: { ...data, id },
    method: 'PUT',
  });
};

/** 新建维修任务（发起 Tab 保存，与旧版 submitXinjianTask 一致） */
export const createRepairTask = async (data = {}) => {
  return POST(
    '/imom-business-equipment/w/tasks/create?menuNo=inspectWork',
    data
  );
};

/** App 新增派工 */
export const submitRepairTask = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/submitRepairTask', data);
};

/** 提交维修验收 */
export const submitRepairTaskCheck = async (data = {}) => {
  return POST('/imom-business-equipment/w/taskChecks/create', data);
};

/** 变更维修人 */
export const changeRepairTaskPersons = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/changeTaskRepairList', data);
};

/** 扫码/RFID 查询设备 */
export const queryEquipmentByCodeOrRfid = async (data = {}) => {
  return POST(
    '/imom-business-equipment/w/equipments/queryEquipmentByCodeOrRfid',
    data
  );
};

export const findEqtRunningStatus = async id => {
  return GET(
    `/imom-business-equipment/w/factoryObjectParams/${id}/findEqtRunningStatus`
  );
};

export const comprehensiveStas = async (data = {}) => {
  return POST('/imom-business-equipment/w/eqt/stas/comprehensiveStasForApp', data);
};

export const comprehensiveDaiZhiXingNum = async (data = {}) => {
  return POST(
    '/imom-business-equipment/w/operationApp/comprehensiveDaiZhiXingNum',
    data
  );
};

export const createEqtScanCodeRecord = async (data = {}) => {
  return POST('/imom-business-equipment/w/eqtScanCodeRecords/create', data);
};

/** 批量派工 */
export const batchDispatchRepairTasks = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/batchDispatch', data);
};

/** 批量完工 */
export const batchCompleteRepairTasks = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/batchCompleteForApp', data);
};

/** 批量延期说明 */
export const batchDelayRepairTasks = async (data = {}) => {
  return POST('/imom-business-equipment/w/tasks/batchDelay', data);
};

/** 物料分页搜索（选择维修项目物料，与旧版 leapower-storage materials 列表一致） */
export const searchMaterials = async (data = {}) => {
  return POST('/leapower-storage/w/materials', data);
};

/** 维修/隐患等工作流执行进度（与旧版 prohistorywf getAllWorkFlowInfo 一致） */
export const getAllWorkFlowInfo = async (params = {}) => {
  return POST(
    '/imom-business-equipment/w/operationApp/getAllWorkFlowInfo',
    params
  );
};
