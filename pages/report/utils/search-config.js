/**
 * 报表筛选配置（每页一套，按需在此追加导出）
 *
 * 约定：
 * - 有 datePicker → 显示单日期；key / mode / default 按页配置
 * - 有 dateRange → 显示起止日期；startKey / endKey / defaultStart / defaultEnd 按页配置
 * - 有 grain → 按小时/按天互斥切换；key / default（hour|day）
 * - 有 presets → 快捷区间（依赖 dateRange）；key 记当前快捷项，default 可选
 * - 未配置的块不展示；业务字段仍走 #fields，不写进本配置
 *
 * buildStateFromConfig：由 config 生成初始条件对象（供组件 draft 或页面首请求）
 */

/** Demo：粒度 + 区间 + 快捷预设（正式页按需裁剪） */
export const INSPECTION_REPORT_SEARCH_CONFIG = {
  //   datePicker: {
  //   key: 'day',
  //   default: '2026-07-24',
  // },
  grain: {            
    key: 'timeGrain',
    default: 'day',
  },
  dateRange: {
    startKey: 'startDate',
    endKey: 'endDate',
    defaultStart: '2026-06-01',
    defaultEnd: '2026-07-15',
  },
  presets: {
    key: 'datePreset',
    default: '',
  },
};

/** 进厂品质：进厂日期区间（样品类型走 #fields） */
export const INCOMING_QUALITY_SEARCH_CONFIG = {
  dateRange: {
    startKey: 'startDate',
    endKey: 'endDate',
    defaultStart: '2026-06-01',
    defaultEnd: '2026-07-15',
  },
};

/** 生产品质：检验日期区间（品种走 #fields） */
export const PRODUCTION_QUALITY_SEARCH_CONFIG = {
  dateRange: {
    startKey: 'startDate',
    endKey: 'endDate',
    defaultStart: '2026-06-01',
    defaultEnd: '2026-07-15',
  },
};

/**
 * 根据 searchConfig 生成初始查询对象
 * @param {object} config
 * @returns {Record<string, string>}
 */
export function buildStateFromConfig(config = {}) {
  const state = {};

  if (config.datePicker?.key) {
    state[config.datePicker.key] = config.datePicker.default ?? '';
  }

  if (config.dateRange) {
    state[config.dateRange.startKey] = config.dateRange.defaultStart ?? '';
    state[config.dateRange.endKey] = config.dateRange.defaultEnd ?? '';
  }

  if (config.grain?.key) {
    state[config.grain.key] = config.grain.default ?? 'day';
  }

  if (config.presets?.key) {
    state[config.presets.key] = config.presets.default ?? '';
  }

  return state;
}
