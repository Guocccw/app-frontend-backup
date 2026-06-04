/** 与 risk-control 编辑页读写一致 */
export const RISK_CONTROL_DRAFT_KEY = 'repairTaskRiskControlDraft';
export const RISK_CONTROL_SELECTION_KEY = 'repairTaskRiskControlSelection';
/** 与 risk-control-show 只读页读写一致 */
export const RISK_CONTROL_SHOW_DRAFT_KEY = 'repairTaskRiskControlShowDraft';

const RISK_EDIT_PAGE = '/pages/repair/risk-control';
const RISK_SHOW_PAGE = '/pages/repair/risk-control-show';

/** 从任务详情解析风险控制列表（与旧版 riskList 字段对齐） */
export const mapRiskListFromDetail = (data) => {
  const raw = data?.riskList || data?.dangerWorkRiskList || [];
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.map((row, index) => ({
    localKey: row.id || row.localKey || `risk-${index}`,
    sortOrder: row.sortOrder || index + 1,
    riskAnalysis: row.riskAnalysis || '',
    controlMeasures: row.controlMeasures || '',
    remark: row.remark || '',
  }));
};

const cloneRiskList = (list) => (Array.isArray(list) ? list.map((item) => ({ ...item })) : []);

/** 旧版 eqtrepairdetail：仅 XINJIAN（待派工/新建）可编辑，其余状态只读展示 */
export const isRiskControlEditable = (status) => status === 'XINJIAN';

/** 打开可编辑风险控制页（riskControlAdd） */
export const openRiskControlEdit = (riskList, { failToast } = {}) => {
  uni.setStorageSync(RISK_CONTROL_DRAFT_KEY, {
    list: cloneRiskList(riskList),
    time: Date.now(),
  });
  uni.navigateTo({
    url: RISK_EDIT_PAGE,
    fail: () => {
      if (failToast) {
        uni.showToast({ title: failToast, icon: 'none' });
      }
    },
  });
};

/** 打开只读风险控制页（riskControlShow） */
export const openRiskControlShow = (riskList, { failToast } = {}) => {
  uni.setStorageSync(RISK_CONTROL_SHOW_DRAFT_KEY, {
    list: cloneRiskList(riskList),
    time: Date.now(),
  });
  uni.navigateTo({
    url: RISK_SHOW_PAGE,
    fail: () => {
      if (failToast) {
        uni.showToast({ title: failToast, icon: 'none' });
      }
    },
  });
};

/** 按任务状态跳转：XINJIAN 编辑，其它状态只读（与 eqtrepairdetail / eqtrepaircheck 一致） */
export const openRiskControlByStatus = (status, riskList, options = {}) => {
  if (isRiskControlEditable(status)) {
    openRiskControlEdit(riskList, options);
  } else {
    openRiskControlShow(riskList, options);
  }
};

/** 从编辑页返回后消费选择结果 */
export const consumeRiskControlSelection = () => {
  const selection = uni.getStorageSync(RISK_CONTROL_SELECTION_KEY);
  if (!selection) {
    return null;
  }
  uni.removeStorageSync(RISK_CONTROL_SELECTION_KEY);
  const list = selection.list;
  return Array.isArray(list) ? list : null;
};
