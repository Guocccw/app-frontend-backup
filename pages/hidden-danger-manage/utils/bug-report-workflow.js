
import { $t } from '@/locale';
import { API } from '@/api/index.js';
import {
  BUG_REPORT_BUSINESS_KEY,
  BUG_REPORT_PAGE_KEY,
  enumLabel,
  getBugRepairTypeCodeByLabel,
  getBugRepairTypeLabelMap,
  getMajorCodeByLabel,
  getMajorLabelMap,
  getProcessModeCodeByLabel,
  getProcessModeLabelMap,
  isDealedProcessMode,
} from './bug-report-enum.js';

const personName = acc => acc?.personName || acc?.userName || '';

/** 工作流按钮 operateVal 分类，与旧版 workflowmix.handleWorkFlowEqt 一致 */
export const getWorkflowActionKind = operateVal => {
  const val = String(operateVal || '')
    .trim()
    .toLowerCase();
  if (
    val === 'tongyi' ||
    val === 'faqi' ||
    val === 'agree' ||
    val === 'approve' ||
    val === 'approval'
  ) {
    return 'approve';
  }
  if (
    val === 'tuihui' ||
    val === 'repeal' ||
    val === 'return' ||
    val === 'reject'
  ) {
    return 'reject';
  }
  if (val === 'weipai' || val === 'transfer' || val === 'delegate') {
    return 'transfer';
  }
  return 'other';
};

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
    creator: report.creator?.id || report.finderAccount?.id || null,
  });
  if (res?.status === 'success' && res?.data) {
    return res.data;
  }
  return null;
};

/** 新建/保存后拉取发起节点按钮（procInsId 可能尚未生成） */
export const fetchBugReportCreateWorkflow = async ({ report, orgId }) => {
  if (!orgId) {
    return null;
  }
  const res = await API.hiddenDanger.getWorkflowInsByParams({
    pageKey: BUG_REPORT_PAGE_KEY,
    procInsId: report?.wfInstanceId || null,
    orgId,
    taskId: report?.taskId || null,
    creator: report?.creator?.id || report?.finderAccount?.id || null,
  });
  if (res?.status === 'success' && res?.data) {
    return res.data;
  }
  return null;
};

/** 组装 actButtonByBtnID 的 variables */
export const buildWorkflowVariables = (report, extra = {}) => ({
  ...extra,
  bugReport: report,
});

/** 提交工作流按钮（确认/退回/转交） */
export const actWorkflowButton = async ({
  button,
  workFlowDef,
  report,
  comment,
  handlers,
}) => {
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
    variables,
  });
};

/** 审核表单默认值：待审核节点进入时与 bugverify 一致 */
export const createDefaultAuditForm = raw => {
  const processModeLabelMap = getProcessModeLabelMap();
  const bugRepairTypeLabelMap = getBugRepairTypeLabelMap();
  const majorLabelMap = getMajorLabelMap();
  const processMethod = enumLabel(raw?.processMode, processModeLabelMap);
  const repairType =
    enumLabel(raw?.bugRepairType, bugRepairTypeLabelMap) ||
    $t('ehs.processingRepairTypeRepair');
  return {
    processMethod: processMethod || '',
    repairType:
      getBugRepairTypeCodeByLabel(repairType) || raw?.bugRepairType || 'WEIXIU',
    specialty:
      getMajorCodeByLabel(enumLabel(raw?.major, majorLabelMap)) ||
      raw?.major ||
      'JIXIE',
    faultInfo:
      raw?.faultList
        ?.map(item => item.name)
        .filter(Boolean)
        .join(',') ||
      raw?.faultName ||
      '',
    // 关联计划展示编号，与旧版 disPlan 一致
    relatedPlan: raw?.inspectPlan?.code || '',
    maintLeader: personName(raw?.leadingAccount),
    techAdvice: raw?.suggestion || '',
  };
};

/** 审核表单合并回接口数据结构 */
export const applyAuditFormToReport = (
  raw,
  auditForm,
  leadingAccount,
  faultList = null,
  inspectPlan = null
) => {
  const processMode =
    getProcessModeCodeByLabel(auditForm.processMethod) ||
    raw.processMode ||
    null;
  const bugRepairType =
    auditForm.repairType ||
    getBugRepairTypeCodeByLabel(auditForm.repairTypeLabel) ||
    raw.bugRepairType;
  const major =
    auditForm.specialty ||
    getMajorCodeByLabel(auditForm.specialtyLabel) ||
    raw.major;
  const dealed = isDealedProcessMode(processMode);
  const resolvedFaultList = Array.isArray(faultList)
    ? faultList
    : raw.faultList || [];
  const faultName =
    resolvedFaultList
      .map(item => item?.name)
      .filter(Boolean)
      .join(',') ||
    auditForm.faultInfo ||
    raw.faultName ||
    '';
  // 仅「列入计划」保留关联检修计划，切换其他方式时清空（对齐旧版 setDictionary）
  const resolvedInspectPlan =
    processMode === 'LIERUJIHUA'
      ? inspectPlan || raw.inspectPlan || null
      : null;

  return {
    ...raw,
    processMode,
    bugRepairType: dealed ? null : bugRepairType,
    major,
    suggestion: auditForm.techAdvice || '',
    leadingAccount: dealed
      ? null
      : leadingAccount || raw.leadingAccount || null,
    faultList: resolvedFaultList,
    faultName,
    inspectPlan: resolvedInspectPlan,
  };
};

/** 校验审核必填项，对齐 bugverify.validData */
export const validateAuditPayload = (auditForm, leadingAccount) => {
  const processMode = getProcessModeCodeByLabel(auditForm.processMethod);
  if (!processMode) {
    return {
      ok: false,
      message: $t('ehs.processingSelectMethodRequired'),
    };
  }
  // 忽略 / 现场已处理：须填写原因或处理情况，无需维修类型与负责人
  if (isDealedProcessMode(processMode)) {
    if (!String(auditForm.techAdvice || '').trim()) {
      return {
        ok: false,
        message:
          processMode === 'HULVE'
            ? $t('ehs.reviewIgnoreReasonRequired')
            : $t('ehs.reviewOnSiteSituationRequired'),
      };
    }
    return { ok: true };
  }
  if (!leadingAccount?.id && !auditForm.maintLeader) {
    return {
      ok: false,
      message: $t('ehs.workflowSelectMaintLeaderRequired'),
    };
  }
  if (!auditForm.repairType) {
    return {
      ok: false,
      message: $t('ehs.processingSelectRepairTypeRequired'),
    };
  }
  return { ok: true };
};

/** 从 getWorkflowInsByParams 返回的 operateInfoList 提取可展示按钮 */
export const getWorkflowButtons = workFlowDef => {
  if (!workFlowDef?.operateInfoList?.length) {
    return [];
  }
  return workFlowDef.operateInfoList.filter(
    btn => btn && (btn.id != null || btn.operateVal)
  );
};

/** 当前登录账号 ID（与登记页 creator.id 对齐） */
export const getCurrentAccountId = userInfo => {
  if (!userInfo) {
    return '';
  }
  return (
    userInfo.accountId ||
    userInfo.id ||
    userInfo.userId ||
    userInfo.accountUuid ||
    ''
  );
};

/**
 * 立即处理 + 同意：当前用户即维修负责人时，询问是否跳转派工
 * （与旧版 bugverify.afterWfSuccess 一致；维修单由后端审核通过后生成）
 */
export const shouldOfferImmediateDispatchAfterAudit = ({
  operateVal,
  report,
  userInfo,
}) => {
  if (String(operateVal || '') !== 'tongyi') {
    return false;
  }
  if (String(report?.processMode || '').toUpperCase() !== 'LIJICHULI') {
    return false;
  }
  const leaderId = report?.leadingAccount?.id;
  const currentId = getCurrentAccountId(userInfo);
  if (!leaderId || !currentId) {
    return false;
  }
  return String(leaderId) === String(currentId);
};

/** 隐患单创建人账号 ID（兼容 creator / submitAccount / createdBy） */
export const getBugReportCreatorId = report => {
  if (!report) {
    return '';
  }
  return (
    report.submitAccount?.id ||
    report.createdBy ||
    report.finderAccount?.id ||
    ''
  );
};

/** 当前用户是否为隐患创建人 */
export const isBugReportCreator = (report, userInfo) => {
  const creatorId = getBugReportCreatorId(report);
  const currentId = getCurrentAccountId(userInfo);
  if (!creatorId || !currentId) {
    return false;
  }
  return String(creatorId) === String(currentId);
};

/** 隐患单是否处于待审核 */
export const isBugReportPendingAudit = report => {
  return String(report?.status || '').toUpperCase() === 'DAISHENHE';
};

/** 创建人且待审核：可展示撤回 */
export const canCreatorWithdrawBugReport = (report, userInfo) => {
  return (
    isBugReportPendingAudit(report) && isBugReportCreator(report, userInfo)
  );
};

/** 非创建人且待审核：可展示退回 */
export const canNonCreatorGoBackBugReport = (report, userInfo) => {
  return (
    isBugReportPendingAudit(report) && !isBugReportCreator(report, userInfo)
  );
};

/** 组装退回入参：与 wx-test verify.returnOk 一致 */
export const buildGoBackParams = (report, suggestion = '') => {
  const params = { ...report };
  params.status = 'TUIHUI';
  params.bugProcess = params.bugProcess ? { ...params.bugProcess } : {};
  params.bugProcess.businessOperate = 'TUIHUI';
  params.bugProcess.businessStatus = 'TUIHUI';
  if (suggestion) {
    params.bugProcess.suggestion = suggestion;
  }
  return params;
};

/** 工作流按钮是否为撤回（operateVal=repeal 或文案含「撤回」） */
export const isWithdrawWorkflowButton = btn => {
  const val = String(btn?.operateVal || '');
  if (val === 'repeal') {
    return true;
  }
  return String(btn?.operateName || '').includes('撤回');
};

/** 创建人待审核场景：仅展示撤回类工作流按钮 */
export const getCreatorWithdrawButtons = workFlowDef => {
  return getWorkflowButtons(workFlowDef).filter(isWithdrawWorkflowButton);
};

/**
 * 工作流按钮展示文案：优先按 operateVal 映射 i18n（避免接口返回英文名时中文界面仍显示 Return/Approve）
 * 无映射时再回退 operateName / operateVal
 */
export const resolveWorkflowButtonLabel = (button, t) => {
  const translate = typeof t === 'function' ? t : $t;
  const kind = getWorkflowActionKind(button?.operateVal);
  if (kind === 'approve') {
    return translate('ehs.workflowBtnApprove');
  }
  if (kind === 'reject') {
    const val = String(button?.operateVal || '')
      .trim()
      .toLowerCase();
    if (val === 'repeal') {
      return translate('ehs.workflowBtnRevoke');
    }
    return translate('ehs.workflowBtnReject');
  }
  if (kind === 'transfer') {
    return translate('ehs.workflowBtnTransfer');
  }

  const name = String(button?.operateName || '').trim();
  const nameLower = name.toLowerCase();
  if (nameLower === 'return' || nameLower === 'reject') {
    return translate('ehs.workflowBtnReject');
  }
  if (nameLower === 'approve' || nameLower === 'agree' || nameLower === 'approval') {
    return translate('ehs.workflowBtnApprove');
  }
  if (nameLower === 'delegate' || nameLower === 'transfer') {
    return translate('ehs.workflowBtnTransfer');
  }
  if (nameLower === 'revoke' || name.includes('撤回')) {
    return translate('ehs.workflowBtnRevoke');
  }
  if (name) {
    return name;
  }
  const val = String(button?.operateVal || '').trim();
  return val || translate('common.confirm');
};

/** 主按钮样式：同意/发起 */
export const isPrimaryWorkflowButton = btn => {
  return getWorkflowActionKind(btn?.operateVal) === 'approve';
};

/** 是否需弹窗填写处理意见（退回/撤回） */
export const isRejectWorkflowButton = btn => {
  return getWorkflowActionKind(btn?.operateVal) === 'reject';
};

/** 是否需选择转交人 */
export const isTransferWorkflowButton = btn => {
  return getWorkflowActionKind(btn?.operateVal) === 'transfer';
};

/** 登记页「提交上报」：发起/同意类工作流按钮 */
export const getSubmitReportWorkflowButton = workFlowDef => {
  return getWorkflowButtons(workFlowDef).find(
    btn => getWorkflowActionKind(btn?.operateVal) === 'approve'
  );
};

/**
 * 登记页是否展示「保存」：对齐 Imom addrecord.showSaveBtn
 * 无 id，或已有 id 但尚未产生 wfInstanceId → 保存；否则展示 operateInfoList
 */
export const shouldShowBugReportSave = (recordId, wfInstanceId) => {
  if (!recordId) {
    return true;
  }
  return wfInstanceId == null || wfInstanceId === '';
};

/**
 * 对齐 Imom afterWorkflow：保存后若仅一个发起按钮则自动提交
 */
export const getAutoFaqiWorkflowButton = workFlowDef => {
  const buttons = getWorkflowButtons(workFlowDef);
  if (buttons.length !== 1) {
    return null;
  }
  const val = String(buttons[0]?.operateVal || '')
    .trim()
    .toLowerCase();
  if (val === 'faqi') {
    return buttons[0];
  }
  return null;
};

/**
 * 是否为请求层断网/超时类失败（api/service fail 已 toast 网络文案）
 * 业务 catch 应跳过二次提示，避免覆盖「网络异常，请检查网络连接」
 */
export const isNetworkRequestError = err => {
  const msg = String(
    err?.errMsg || err?.message || err?.errmsg || err || ''
  ).toLowerCase();
  if (!msg) {
    return false;
  }
  return (
    msg.includes('request:fail') ||
    msg.includes('upload:fail') ||
    msg.includes('timeout') ||
    msg.includes('network') ||
    msg.includes('net::') ||
    msg.includes('failed to fetch') ||
    msg.includes('networkerror')
  );
};

/**
 * 从隐患接口 failure 响应提取可读错误文案（优先 errors[0].errmsg）
 * 并发审核等场景后端常只回 errors，顶层无 message
 */
export const resolveBugReportApiErrorMessage = (err, fallbackMessage = '') => {
  if (!err) {
    return fallbackMessage || '';
  }
  if (typeof err === 'string') {
    return err;
  }
  const fromErrors =
    err?.errors?.[0]?.errmsg ||
    err?.data?.errors?.[0]?.errmsg ||
    err?.response?.data?.errors?.[0]?.errmsg;
  if (fromErrors) {
    return String(fromErrors);
  }
  const fromFields = err?.message || err?.errmsg || err?.msg || err?.errMsg;
  if (fromFields) {
    return String(fromFields);
  }
  return fallbackMessage || '';
};

/**
 * 提交类操作失败提示：断网时依赖底层已提示，表单数据保留可重试
 * 文案优先级：接口 errmsg → 调用方 fallback（如状态已变更）→ 空则不 toast
 */
export const toastBugReportRequestError = (err, fallbackMessage) => {
  if (isNetworkRequestError(err)) {
    return;
  }
  const title = resolveBugReportApiErrorMessage(err, fallbackMessage);
  if (!title) {
    return;
  }
  showNoticeModal({
    title: String(title),
    icon: 'none',
  });
};

