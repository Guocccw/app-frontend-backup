/**
 * 当前用户是否在详情 baseAccountDTOList（验收权限候选）
 * 对齐归档 eqtrepaircheck.hasConfirmAuth
 */
export const isRepairAcceptCandidate = (taskDetail, accountId) => {
  if (!accountId) {
    return false;
  }
  return (taskDetail?.baseAccountDTOList || []).some(
    item => item?.id && String(item.id) === String(accountId)
  );
};

/**
 * 是否可展示验收同意类操作（验收完成）
 * 对齐归档 showCheckBtn：状态已执行 + 结论未合格 + 有验收权限
 */
export const canShowRepairAcceptAction = (taskDetail, accountId) => {
  if (!taskDetail?.id) {
    return false;
  }
  if (taskDetail.status !== 'YIZHIXING') {
    return false;
  }
  const conclusion = taskDetail.checkConclusion;
  // 已合格则隐藏验收按钮；结论为空或不合格可继续验收
  if (conclusion === 'QUALIFIED') {
    return false;
  }
  // 无验收权限不显示按钮（用例 / 归档 hasConfirmAuth）
  if (!isRepairAcceptCandidate(taskDetail, accountId)) {
    return false;
  }
  return true;
};
