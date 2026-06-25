import { $t } from '@/locale';

/** tab.key -> processTodo；全部 Tab 不传 processTodo */
export const TAB_PROCESS_TODO_MAP = {
  waitForMeNum: '0',
  inewlyCreatedNum: '1',
  ihaveDealtWithNum: '2',
  makeACopyForMeNum: '3',
  all: null,
};

/** 维修工单状态码 -> 展示文案 */
export const REPAIR_STATUS_LABEL = {
  XINJIAN: $t('repair.repairStatusDispatch'),
  DAIZHIXING: $t('repair.repairStatusPendingExec'),
  YIZHIXING: $t('repair.repairStatusExecuted'),
  YIYANSHOU: $t('repair.repairStatusAccepted'),
};

/** 维修工单状态码 -> 列表角标样式类 */
export const REPAIR_STATUS_TAG_CLASS = {
  XINJIAN: 'rp-tag--dispatch',
  DAIZHIXING: 'rp-tag--pending',
  YIZHIXING: 'rp-tag--executed',
  YIYANSHOU: 'rp-tag--accepted',
};

export const STATUS_OPTIONS = [
  { value: 'all', label: $t('repair.repairFilterAll') },
  { value: 'XINJIAN', label: $t('repair.repairStatusDispatch') },
  { value: 'DAIZHIXING', label: $t('repair.repairStatusPendingExec') },
  { value: 'YIZHIXING', label: $t('repair.repairStatusExecuted') },
  { value: 'YIYANSHOU', label: $t('repair.repairStatusAccepted') },
];

/** Tab 顺序与旧版 eqtrepairmain 一致：发起 → 待办 → 已办 → 抄送 → 全部 */
export function createDefaultTabs() {
  return [
    {
      key: 'inewlyCreatedNum',
      label: $t('repair.repairTabInitiated'),
      badge: '',
    },
    { key: 'waitForMeNum', label: $t('repair.repairTabWaitForMe'), badge: '' },
    {
      key: 'ihaveDealtWithNum',
      label: $t('repair.repairTabProcessed'),
      badge: '',
    },
    { key: 'makeACopyForMeNum', label: $t('repair.repairTabCc'), badge: '' },
    { key: 'all', label: $t('repair.repairTabAll'), badge: '' },
  ];
}

export const REPAIR_LIST_REFRESH_KEY = 'repairListNeedRefresh';

export const PAGE_SIZE = 15;
