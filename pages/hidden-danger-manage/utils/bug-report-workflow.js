import { API } from '@/api/index.js';
import {
  BUG_REPORT_BUSINESS_KEY,
  BUG_REPORT_PAGE_KEY,
  BUG_REPAIR_TYPE_CODE_BY_LABEL,
  BUG_REPAIR_TYPE_LABEL,
  MAJOR_CODE_BY_LABEL,
  MAJOR_LABEL,
  PROCESS_MODE_CODE_BY_LABEL,
  PROCESS_MODE_LABEL,
  enumLabel,
  isDealedProcessMode
} from './bug-report-enum.js';

const personName = (acc) => acc?.personName || acc?.userName || '';

/** 拉取当前任务可操作按钮（角色/节点由服务端工作流决定） */
export const fetchBugReportWorkflow = async ({ report, orgId }) => {
  if (!orgId || !report) {
    return null;
  }
  const res = await API.hiddenDanger.getWorkflowInsByParams({
    pageKey: BUG_REPORT_PAGE_KEY,
    procInsId: report.wfInstanceId || null,
    orgId,
    taskId: report.taskId || null,
    creator: report.creator?.id || report.finderAccount?.id || null
  });
  if (res?.status === 'success' && res?.data) {
    return res.data;
  }
  return null;
};

/** 组装 actButtonByBtnID 的 variables */
export const buildWorkflowVariables = (report, extra = {}) => ({
  ...extra,
  bugReport: report
});

/** 提交工作流按钮（确认/退回/转交） */
export const actWorkflowButton = async ({ button, workFlowDef, report, comment, handlers }) => {
  const variables = buildWorkflowVariables(report);
  if (handlers) {
    variables.handlers = handlers;
  }
  return API.hiddenDanger.actButtonByBtnID({
    id: button.id,
    businessKey: BUG_REPORT_BUSINESS_KEY,
    comment: comment || null,
    processDefinitionKey: workFlowDef.workflowDefinitionKey,
    taskId: workFlowDef.taskId,
    variables
  });
};

/** 审核表单默认值：待审核节点进入时与 bugverify 一致 */
export const createDefaultAuditForm = (raw) => {
  const status = String(raw?.status || '').toUpperCase();
  const processMethod = enumLabel(raw?.processMode, PROCESS_MODE_LABEL);
  const repairType = enumLabel(raw?.bugRepairType, BUG_REPAIR_TYPE_LABEL) || '维修';
  return {
    processMethod: processMethod || '',
    repairType: BUG_REPAIR_TYPE_CODE_BY_LABEL[repairType] || raw?.bugRepairType || 'WEIXIU',
    specialty: MAJOR_CODE_BY_LABEL[enumLabel(raw?.major, MAJOR_LABEL)] || raw?.major || 'JIXIE',
    faultInfo: raw?.faultList?.map((item) => item.name).filter(Boolean).join(',') || raw?.faultName || '',
    maintLeader: personName(raw?.leadingAccount),
    techAdvice: raw?.suggestion || ''
  };
};

/** 审核表单合并回接口数据结构 */
export const applyAuditFormToReport = (raw, auditForm, leadingAccount, faultList = null) => {
  const processMode =
    PROCESS_MODE_CODE_BY_LABEL[auditForm.processMethod] || raw.processMode || null;
  const bugRepairType =
    auditForm.repairType || BUG_REPAIR_TYPE_CODE_BY_LABEL[auditForm.repairTypeLabel] || raw.bugRepairType;
  const major = auditForm.specialty || MAJOR_CODE_BY_LABEL[auditForm.specialtyLabel] || raw.major;
  const dealed = isDealedProcessMode(processMode);
  const resolvedFaultList = Array.isArray(faultList) ? faultList : raw.faultList || [];
  const faultName =
    resolvedFaultList.map((item) => item?.name).filter(Boolean).join(',') ||
    auditForm.faultInfo ||
    raw.faultName ||
    '';

  return {
    ...raw,
    processMode,
    bugRepairType: dealed ? null : bugRepairType,
    major,
    suggestion: auditForm.techAdvice || '',
    leadingAccount: dealed ? null : leadingAccount || raw.leadingAccount || null,
    faultList: resolvedFaultList,
    faultName
  };
};

/** 校验审核必填项，对齐 bugverify.validData */
export const validateAuditPayload = (auditForm, leadingAccount) => {
  const processMode = PROCESS_MODE_CODE_BY_LABEL[auditForm.processMethod];
  if (!processMode) {
    return { ok: false, message: '请选择处理方式' };
  }
  if (!isDealedProcessMode(processMode) && !leadingAccount?.id && !auditForm.maintLeader) {
    return { ok: false, message: '请选择维修负责人' };
  }
  if (!isDealedProcessMode(processMode) && !auditForm.repairType) {
    return { ok: false, message: '请选择维修类型' };
  }
  return { ok: true };
};

export const getWorkflowButtons = (workFlowDef) => {
  if (!workFlowDef?.operateInfoList?.length) {
    return [];
  }
  return workFlowDef.operateInfoList.filter((btn) => btn?.id);
};

export const isPrimaryWorkflowButton = (btn) => {
  const val = String(btn?.operateVal || '');
  return val === 'tongyi' || val === 'faqi';
};
