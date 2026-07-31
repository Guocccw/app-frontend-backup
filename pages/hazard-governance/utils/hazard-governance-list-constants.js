/** 分页大小（对齐归档 Constance.pageSize） */
export const HAZARD_GOV_PAGE_SIZE = 10;

/** 字典 */
export const HAZARD_LEVEL_DICT = 'hidden_danger_level';
export const HAZARD_STATUS_DICT = 'hidden_danger_status';

/**
 * Tab：设计稿含「全部」；其余对齐归档 processTodo
 * replace「00」仅用于 UI，请求时转为 ["0"]
 */
export const HAZARD_GOV_TABS = [
  { key: 'all', processTodo: null, countKey: null, labelKey: 'ehs.hgTabAll' },
  {
    key: 'created',
    processTodo: '1',
    countKey: 'inewlyCreatedNum',
    labelKey: 'ehs.hgTabCreated',
  },
  {
    key: 'todo',
    processTodo: '00',
    countKey: 'waitForMeNum',
    labelKey: 'ehs.hgTabTodo',
  },
  {
    key: 'done',
    processTodo: '2',
    countKey: 'ihaveDealtWithNum',
    labelKey: 'ehs.hgTabDone',
  },
  {
    key: 'cc',
    processTodo: '3',
    countKey: 'makeACopyForMeNum',
    labelKey: 'ehs.hgTabCc',
  },
];

/** 默认进入待办（对齐归档 processTodo: "00"） */
export const HAZARD_GOV_DEFAULT_TAB_KEY = 'todo';

export const HAZARD_GOV_LIST_REFRESH_KEY = 'HAZARD_GOV_LIST_NEED_REFRESH';
