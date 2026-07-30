import { DELETE, GET, POST, PUT, UPLOAD } from '../service.js';

// 统计工作流各状态数量
export const getBugReportWorkFlowCountStateNum = async (params = {}) => {
  return await POST(
    '/imom-business-equipment/w/bugReportWorkFlow/countStateNum',
    params
  );
};

// 获取信息
export const getReportsInfo = async id => {
  return GET(`/imom-business-equipment/w/bugReports/${id}/get`);
};

// 创建隐患
export const createBugReport = async (params = {}) => {
  return await POST(`/imom-business-equipment/w/bugReports/create`, params);
};

export const getProcessSectionById = async (params = {}) => {
  const { id = null } = params;
  return await POST(
    `/imom-business-equipment/w/bugReports/getProcessSectionById`,
    params
  );
};

/** 隐患/维修等工作流执行进度（与旧版 prohistorywf getAllWorkFlowInfo 一致） */
export const getAllWorkFlowInfo = async (params = {}) => {
  return await POST(
    '/imom-business-equipment/w/operationApp/getAllWorkFlowInfo',
    params
  );
};

// 撤回缺陷登记
export const goWithdraw = async (params = {}) => {
  const { id = null } = params;
  return await PUT(
    `/imom-business-equipment/w/bugReports/${id}/goWithdraw`,
    params
  );
};

// 退回缺陷登记
export const goBackReport = async (params = {}) => {
  const { id = null } = params;
  return await PUT(
    `/imom-business-equipment/w/bugReports/${id}/goBack`,
    params
  );
};

// 更新缺陷登记
export const updateReport = async (params = {}) => {
  const { id = null } = params;
  return await PUT(
    `/imom-business-equipment/w/bugReports/${id}/update`,
    params
  );
};

// 工作流接口
export const getWorkflowInsByParams = async (params = {}) => {
  return await GET(
    `/leapower-workflow/w/wfTask/getWorkflowInsByParams/${params.pageKey}/${params.procInsId}/${params.orgId}/${params.taskId}/${params.creator}`
  );
};

// 执行流程办理
export const actButtonByBtnID = async (params = {}) => {
  return await POST(
    `/leapower-workflow/w/wfTask/actButtonByBtnID/${params.id}`,
    params
  );
};

// 获取下一节点可选处理人
export const getProcessUser = async (params = {}) => {
  const { pageKey, orgId, workflowNextProcDTO } = params;
  return await POST(
    `/leapower-workflow/w/wfTask/startGetProcessUser/${pageKey}/${orgId}`,
    workflowNextProcDTO
  );
};

// 删除隐患登记（缺陷登记）
export const deleteReport = async (params = {}) => {
  const { id = null } = params;
  return await DELETE(`/imom-business-equipment/w/bugReports/${id}/delete`, {});
};

const BUG_REPORT_UPLOAD_PATH =
  '/file/leapower-oss/upload/imom-business-equipment/opBugManage?';

/** 隐患登记附件上传（与旧版 attadd + opBugManage 一致） */
export const uploadBugReportAttachments = async (params = {}) =>
  UPLOAD(BUG_REPORT_UPLOAD_PATH, params, {
    timeout: 120000,
    hideLoading: true,
    header: {
      'terminal-type': 'OPEX',
      'X-Requested-With': 'XMLHttpRequest',
    },
  });

/** 故障信息列表（多选弹框，与旧版 listMulti from=fault 一致） */
export const getFaults = async (params = {}) => {
  return await POST('/imom-business-equipment/w/faults', params);
};

/** 检修计划列表（单选关联计划，与旧版 listSingle bizCode=plan 一致） */
export const getInspectPlans = async (params = {}) => {
  return await POST('/imom-business-equipment/w/inspectPlans', params);
};

