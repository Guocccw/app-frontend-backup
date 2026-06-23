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

export const HIDDEN_DANGER_LIST_PAGE_SIZE = 15;

/** 隐患单状态码 -> 列表角标样式类 */
export const BUG_REPORT_STATUS_TAG_CLASS = {
  XINJIAN: 'hd-tag--new',
  TUIHUI: 'hd-tag--returned',
  DAISHENHE: 'hd-tag--audit',
  YICHULI: 'hd-tag--accepted',
  YIYANSHOU: 'hd-tag--accepted',
  YISHENHE: 'hd-tag--processing',
};

/** 接口 status 转页面路由用的 statusKey */
export const BUG_REPORT_STATUS_KEY = {
  XINJIAN: 'new',
  TUIHUI: 'returned',
  DAISHENHE: 'audit',
  YICHULI: 'processing',
  YIYANSHOU: 'accepted',
};

/** 进入隐患信息页：待审核可撤回，已验收为只读详情 */
export const INFO_NAV_STATUS_KEYS = ['accepted'];

export function createDefaultHiddenDangerTabs() {
  return [
    {
      key: 'waitForMeNum',
      label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerManage.49f3f6'),
      badge: '',
    },
    {
      key: 'inewlyCreatedNum',
      label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerManage.4750c7'),
      badge: '',
    },
    {
      key: 'ihaveDealtWithNum',
      label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerManage.d10ba9'),
      badge: '',
    },
    {
      key: 'makeACopyForMeNum',
      label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerManage.d39ac8'),
      badge: '',
    },
    {
      key: 'all',
      label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerManage.036aa4'),
      badge: '',
    },
  ];
}

export function createHiddenDangerStatusFilterOptions() {
  const hazardStatusLabel = getHazardStatusLabelMap();
  return [
    { value: 'all', label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerManage.036aa4') },
    { value: 'XINJIAN', label: hazardStatusLabel.XINJIAN },
    { value: 'TUIHUI', label: hazardStatusLabel.TUIHUI },
    { value: 'DAISHENHE', label: hazardStatusLabel.DAISHENHE },
    { value: 'YICHULI', label: hazardStatusLabel.YICHULI },
    { value: 'YIYANSHOU', label: hazardStatusLabel.YIYANSHOU },
  ];
}
