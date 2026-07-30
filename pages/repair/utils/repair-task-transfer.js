/** 维修人 ID 列表（排序后），用于对比是否变更 */
const toSortedAccountIds = list =>
  (list || [])
    .map(item => item?.id)
    .filter(Boolean)
    .map(String)
    .sort();

/** 维修人是否有变化，与旧版 eqtrepairdetail clickChange 一致 */
export const hasRepairAccountListChanged = (prevList, nextList) => {
  const prevIds = toSortedAccountIds(prevList);
  const nextIds = toSortedAccountIds(nextList);
  if (prevIds.length !== nextIds.length) {
    return true;
  }
  return prevIds.some((id, index) => id !== nextIds[index]);
};

/** 详情中的维修负责人账号 ID（兼容 leaderAccount / leadingAccount） */
export const getRepairLeaderAccountId = taskDetail =>
  taskDetail?.leaderAccount?.id || taskDetail?.leadingAccount?.id || '';

/** 当前登录账号 ID */
export const getCurrentAccountId = userInfo =>
  userInfo?.accountId ||
  userInfo?.id ||
  userInfo?.userId ||
  userInfo?.accountUuid ||
  '';

/**
 * 是否可转交：内部任务且当前用户为维修负责人
 * 对齐旧版 eqtrepairdetail.disChangeBtn
 */
export const canTransferRepairTask = (taskDetail, userInfo) => {
  if (!taskDetail?.id || taskDetail.entrustType !== 'NEIBU') {
    return false;
  }
  const leaderId = getRepairLeaderAccountId(taskDetail);
  const currentId = getCurrentAccountId(userInfo);
  if (!leaderId || !currentId) {
    return false;
  }
  return String(leaderId) === String(currentId);
};

/**
 * 是否可变更维修人（待执行）
 * 对齐旧版 disChangeBtn：内部 + 待执行；用例允许维修负责人或维修人本人
 */
export const canChangeRepairPersons = (taskDetail, userInfo) => {
  if (!taskDetail?.id || taskDetail.status !== 'DAIZHIXING') {
    return false;
  }
  if (taskDetail.entrustType !== 'NEIBU') {
    return false;
  }
  const currentId = getCurrentAccountId(userInfo);
  if (!currentId) {
    return false;
  }
  const leaderId = getRepairLeaderAccountId(taskDetail);
  if (leaderId && String(leaderId) === String(currentId)) {
    return true;
  }
  return (taskDetail.accountList || []).some(
    item => item?.id && String(item.id) === String(currentId)
  );
};

/** 将 accountList 转为人员选择器 defaultUser */
export const mapAccountListToPickerUsers = accountList =>
  (accountList || [])
    .filter(item => item?.id)
    .map(item => ({
      ...item,
      id: item.id,
      personName: item.personName || item.name || '',
      name: item.personName || item.name || '',
    }));
