/**
 * 报表筛选配置（每页一套，按需在此追加导出）
 *
 * 约定：
 * - 有 datePicker → 单日期；key / mode / default（preset：today 等，经 buildReportPresetRange 取当天）
 * - 有 dateRange → 起止；startKey / endKey / default（preset：today / pastWeek / week …）
 * - 有 grain → key / default（hour|day），非日期 preset
 * - 有 presets → 快捷 chips；key 记当前选中项，default 为初始高亮（可空），与 dateRange.default 独立
 * - 未配置的块不展示；业务字段仍走 #fields
 *
 * buildStateFromConfig：由 config 生成初始条件（draft / 首屏请求）
 * 快捷点选仍走 selectPreset → buildReportPresetRange，与 default 同源，互不影响
 */

import { buildReportPresetRange } from './report-date-range.js';

/** Demo：粒度 + 区间 + 快捷预设（正式页按需裁剪） */
export const INSPECTION_REPORT_SEARCH_CONFIG = {
  // datePicker: {
  //   key: 'day',
  //   mode: 'day',
  //   default: 'today',
  // },
  grain: {
    key: 'timeGrain',
    default: 'day',
  },
  dateRange: {
    startKey: 'startDate',
    endKey: 'endDate',
    default: 'pastWeek',
  },
  presets: {
    key: 'datePreset',
    default: '',
  },
};

/** 进厂品质：默认当天；样品类型走 #fields */
export const INCOMING_QUALITY_SEARCH_CONFIG = {
  dateRange: {
    startKey: 'startDate',
    endKey: 'endDate',
    default: 'pastWeek',
  },
  presets: {
    key: 'datePreset',
    default: '',
  },
};

/** 生产品质：检验日期区间（品种走 #fields） */
export const PRODUCTION_QUALITY_SEARCH_CONFIG = {
  dateRange: {
    startKey: 'startDate',
    endKey: 'endDate',
    default: 'pastWeek',
  },
};

/** 全厂综合用电：仅查询时间区间 */
export const PLANT_ELECTRICITY_SEARCH_CONFIG = {
  dateRange: {
    startKey: 'startDate',
    endKey: 'endDate',
    default: 'pastWeek',
  },
};

/**
 * 根据 searchConfig 生成初始查询对象（包括默认值）
 * @param {object} config
 * @returns {Record<string, string>}
 */
export function buildStateFromConfig(config = {}) {
  console.log('config',config)
  const state = {};

  if (config.datePicker?.key) {
    const preset = config.datePicker.default;
    // 单日：preset 展开后起止相同，取 start
    state[config.datePicker.key] = preset
      ? buildReportPresetRange(preset).start
      : '';
  }

  if (config.dateRange) {
    const { startKey, endKey, default: preset } = config.dateRange;
    if (preset) {
      const range = buildReportPresetRange(preset);
      state[startKey] = range.start;
      state[endKey] = range.end;
    } else {
      state[startKey] = '';
      state[endKey] = '';
    }
  }

  if (config.grain?.key) {
    state[config.grain.key] = config.grain.default ?? 'day';
  }

  // 仅 chip 初始高亮，不改写起止；点快捷仍走 selectPreset
  if (config.presets?.key) {
    state[config.presets.key] = config.presets.default ?? '';
  }

  return state;
}
