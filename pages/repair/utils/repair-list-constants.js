import { $t } from '@/locale';

/**
 * tab.key -> processTodo（IN 取值）
 * getRepairTasks 会走 WorkflowQueryUtil.workflowQueryConditition，必须带 processTodo；
 * 旧版「全部」Tab 已注释，新版「全部」需传 0～3 覆盖待办/发起/已办/抄送
 */
export const TAB_PROCESS_TODO_MAP = {
  waitForMeNum: ['0'],
  inewlyCreatedNum: ['1'],
  ihaveDealtWithNum: ['2'],
  makeACopyForMeNum: ['3'],
  all: ['0', '1', '2', '3'],
};

/** 维修工单状态码 -> 展示文案 */
export const REPAIR_STATUS_LABEL = {
  XINJIAN: $t('repair.repairStatusDispatch'),
  DAIZHIXING: $t('repair.repairStatusPendingExec'),
  YIZHIXING: $t('repair.repairStatusExecuted'),
  YIYANSHOU: $t('common.completed'),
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
  { value: 'YIYANSHOU', label: $t('common.completed') },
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
      label: $t('common.processed'),
      badge: '',
    },
    { key: 'makeACopyForMeNum', label: $t('repair.repairTabCc'), badge: '' },
    { key: 'all', label: $t('common.all'), badge: '' },
  ];
}

export const REPAIR_LIST_REFRESH_KEY = 'repairListNeedRefresh';

export const PAGE_SIZE = 15;
