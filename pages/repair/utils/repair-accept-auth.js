import { API } from '@/api/index.js';

/** 审核配置类型：维修验收人（对齐归档 WEIXIUYANSHOUREN） */
export const REPAIR_ACCEPT_AUDIT_TYPE = 'WEIXIUYANSHOUREN';

/**
 * 当前用户是否在详情 baseAccountDTOList（验收权限候选）
 * 对齐归档 eqtrepaircheck.hasConfirmAuth
 */
export const isInRepairAcceptAccountList = (taskDetail, accountId) => {
  if (!accountId) {
    return false;
  }
  return (taskDetail?.baseAccountDTOList || []).some(
    item => item?.id && String(item.id) === String(accountId)
  );
};

/** 是否维修创建人 */
export const isRepairTaskCreator = (taskDetail, accountId) => {
  if (!accountId || !taskDetail) {
    return false;
  }
  const creatorId = taskDetail.creator?.id;
  return creatorId != null && String(creatorId) === String(accountId);
};

/** 是否隐患发现人（详情或关联隐患单） */
export const isRepairHazardFinder = (taskDetail, accountId) => {
  if (!accountId || !taskDetail) {
    return false;
  }
  const finderId =
    taskDetail.bugReport?.finderAccount?.id ||
    taskDetail.finderAccount?.id ||
    taskDetail.bug?.finderAccount?.id;
  return finderId != null && String(finderId) === String(accountId);
};

/**
 * 同步可判定的验收候选人：
 * 审核配置验收人 / 隐患发现人 / 维修创建人（baseAccountDTOList 通常含后两者）
 */
export const isRepairAcceptCandidate = (taskDetail, accountId) => {
  if (!accountId) {
    return false;
  }
  return (
    isInRepairAcceptAccountList(taskDetail, accountId) ||
    isRepairTaskCreator(taskDetail, accountId) ||
    isRepairHazardFinder(taskDetail, accountId)
  );
};

/** 审核配置列表中是否包含当前用户 */
export const isAccountInRepairAcceptAuditRows = (rows, accountId) => {
  if (!accountId) {
    return false;
  }
  return (Array.isArray(rows) ? rows : []).some(row =>
    (row?.auditAccountList || []).some(
      account => account?.id && String(account.id) === String(accountId)
    )
  );
};

/**
 * 拉取「维修验收人」审核配置，判断当前用户是否在验收人名单
 * 对齐归档 eqtrepaircheck.getAuditConfig
 *
 * 注意：验收页已按 Imom 停用该请求（mounted 中 getAuditConfig 已注释），
 * 权限改走详情 baseAccountDTOList / 创建人 / 隐患发现人。保留实现备查。
 */
export const fetchRepairAcceptAuditAuth = async (orgId, accountId) => {
  if (!orgId || !accountId) {
    return false;
  }
  try {
    const res = await API.repair.getAuditConfigs({
      page: {
        orders: [{ property: 'id', direction: 'ASC' }],
        page: 0,
        size: 200,
      },
      addition: { forListView: false },
      condition: {
        property: null,
        value: null,
        type: null,
        operator: null,
        connect: 'AND',
        children: [
          {
            property: 'orgId',
            value: [orgId],
            operator: 'EQ',
            connect: 'SINGLE',
            children: null,
          },
          {
            property: 'auditType',
            value: [REPAIR_ACCEPT_AUDIT_TYPE],
            operator: 'EQ',
            connect: 'SINGLE',
            children: null,
          },
        ],
      },
    });
    if (res?.status && res.status !== 'success') {
      return false;
    }
    const rows = res?.data ?? res;
    return isAccountInRepairAcceptAuditRows(rows, accountId);
  } catch (error) {
    console.error('[维修验收] 拉取审核配置失败:', error);
    return false;
  }
};

/**
 * 是否可展示验收操作
 * 对齐用例：已执行 + 结论为空/不合格 + 具备验收权限
 * @param {object} [extra]
 * @param {boolean} [extra.hasAuditAcceptAuth] 审核配置验收人（异步结果）
 */
export const canShowRepairAcceptAction = (
  taskDetail,
  accountId,
  extra = {}
) => {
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
  if (isRepairAcceptCandidate(taskDetail, accountId)) {
    return true;
  }
  // 审核配置中的验收人（详情 list 可能未收录）
  if (extra.hasAuditAcceptAuth) {
    return true;
  }
  return false;
};
