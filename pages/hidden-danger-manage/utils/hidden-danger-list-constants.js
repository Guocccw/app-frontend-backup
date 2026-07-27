import { $t } from '@/locale';
import { getHazardStatusLabelMap } from './bug-report-enum.js';

/** tab.key -> processTodo：0 待我处理 / 1 已发起 / 2 已处理 / 3 抄送；全部 Tab 不传 processTodo */
export const TAB_PROCESS_TODO_MAP = {
  waitForMeNum: '0',
  inewlyCreatedNum: '1',
  ihaveDealtWithNum: '2',
  makeACopyForMeNum: '3',
  all: null,
};

/** 列表默认每页条数：与产品要求一致，按发现时间倒序拉取 20 条 */
export const HIDDEN_DANGER_LIST_PAGE_SIZE = 20;

/** 隐患单状态码 -> 列表角标样式类 */
export const BUG_REPORT_STATUS_TAG_CLASS = {
  XINJIAN: 'hd-tag--new',
  TUIHUI: 'hd-tag--returned',
  DAISHENHE: 'hd-tag--audit',
  YICHULI: 'hd-tag--accepted',
  YIYANSHOU: 'hd-tag--accepted',
  YISHENHE: 'hd-tag--processing',
  YIJIESHU: 'hd-tag--accepted',
};

/** 接口 status 转页面路由用的 statusKey（与详情页 createStatusMeta 键一致） */
export const BUG_REPORT_STATUS_KEY = {
  XINJIAN: 'new',
  TUIHUI: 'returned',
  DAISHENHE: 'audit',
  YISHENHE: 'audited',
  YICHULI: 'processed',
  YIYANSHOU: 'accepted',
  YIJIESHU: 'accepted',
};

/** 进入隐患信息只读详情页的 statusKey（办理页除外） */
export const INFO_NAV_STATUS_KEYS = [
  'returned',
  'audit',
  'audited',
  'processed',
  'accepted',
];

export function createDefaultHiddenDangerTabs() {
  return [
    {
      key: 'waitForMeNum',
      label: $t('ehs.listTabWaitForMe'),
      badge: '',
    },
    {
      key: 'inewlyCreatedNum',
      label: $t('ehs.listTabInitiated'),
      badge: '',
    },
    {
      key: 'ihaveDealtWithNum',
      label: $t('common.processed'),
      badge: '',
    },
    {
      key: 'makeACopyForMeNum',
      label: $t('ehs.listTabCopy'),
      badge: '',
    },
    {
      key: 'all',
      label: $t('ehs.listTabAll'),
      badge: '',
    },
  ];
}

export function createHiddenDangerStatusFilterOptions() {
  const hazardStatusLabel = getHazardStatusLabelMap();
  return [
    { value: 'all', label: $t('ehs.listTabAll') },
    { value: 'XINJIAN', label: hazardStatusLabel.XINJIAN },
    { value: 'TUIHUI', label: hazardStatusLabel.TUIHUI },
    { value: 'DAISHENHE', label: hazardStatusLabel.DAISHENHE },
    { value: 'YICHULI', label: hazardStatusLabel.YICHULI },
    { value: 'YIYANSHOU', label: hazardStatusLabel.YIYANSHOU },
  ];
}
