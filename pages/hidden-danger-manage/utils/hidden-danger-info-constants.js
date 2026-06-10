import { $t } from '@/locale';

/** 接口 status -> 详情页模式（与列表 statusKey 一致） */
export const API_STATUS_TO_PAGE = {
  DAISHENHE: 'audit',
  YIYANSHOU: 'accepted',
};

export function createHiddenDangerInfoTabs() {
  return [
    { key: 'detail', label: $t('device.hazardManage.tabDetail') },
    { key: 'progress', label: $t('device.hazardManage.tabProgress') },
  ];
}

/** 页面状态：决定水印样式、展示区块与底部操作 */
export function createStatusMeta() {
  return {
    audit: {
      stampText: $t('device.hazardManage.statusPendingAudit'),
      sectionKeys: ['info'],
      showWithdraw: true,
      equipmentRequired: true,
    },
    accepted: {
      stampText: $t('device.hazardManage.statusAccepted'),
      sectionKeys: ['info', 'audit', 'process'],
      showWithdraw: false,
      equipmentRequired: true,
    },
  };
}

export function createDefaultSectionExpanded() {
  return { info: true, audit: true, process: true };
}
