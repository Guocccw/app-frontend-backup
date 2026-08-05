import { $t } from '@/locale';

/**
 * 接口 status -> 详情页模式
 * returned：仅隐患信息；audit/audited：信息+审核；processed/accepted：三板块
 */
export const API_STATUS_TO_PAGE = {
  TUIHUI: 'returned',
  DAISHENHE: 'audit',
  YISHENHE: 'audited',
  YICHULI: 'processed',
  YIYANSHOU: 'accepted',
};

export function createHiddenDangerInfoTabs() {
  return [
    { key: 'detail', label: $t('ehs.infoPageTitle') },
    { key: 'progress', label: $t('ehs.infoProgressTab') },
  ];
}

/** 页面状态：决定水印样式、展示区块与底部操作 */
export function createStatusMeta() {
  return {
    // 已退回：只读详情仅隐患信息（创建人从列表进登记页重提，不走此模式办理）
    returned: {
      stampText: $t('ehs.infoStatusReturned'),
      sectionKeys: ['info'],
      showWithdraw: false,
      equipmentRequired: true,
    },
    // 待审核：隐患信息 + 隐患审核（与审核页板块一致；创建人可撤回）
    audit: {
      stampText: $t('ehs.listStatusPendingAudit'),
      sectionKeys: ['info', 'audit'],
      showWithdraw: true,
      equipmentRequired: true,
    },
    // 已审核（处理中）：隐患信息 + 隐患审核
    audited: {
      stampText: $t('common.processing'),
      sectionKeys: ['info', 'audit'],
      showWithdraw: false,
      equipmentRequired: true,
    },
    // 已处理：三板块
    processed: {
      stampText: $t('common.processed'),
      sectionKeys: ['info', 'audit', 'process'],
      showWithdraw: false,
      equipmentRequired: true,
    },
    // 已验收：三板块
    accepted: {
      stampText: $t('ehs.listStatusAccepted'),
      sectionKeys: ['info', 'audit', 'process'],
      showWithdraw: false,
      equipmentRequired: true,
    },
  };
}

export function createDefaultSectionExpanded() {
  return { info: true, audit: true, process: true };
}
