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

/**
 * 根据 searchConfig 生成初始查询对象（包括默认值）
 * @param {object} config
 * @returns {Record<string, string>}
 */
//buildStateFromConfig 函数里面写死判断这三个字段
// 自动打包工具 输入父组件的config配置规则，输出一个干净的初始筛选条件对象，直接给草稿本draftQuery用。
// 这个其实就是读取下面的规则配置，自动组装成后端能直接接收的查询对象，在report-search内部调用了
// 输入：前端自定义 UI 配置规则
// 输出：前后端约定好 key 名的查询参数
export function buildStateFromConfig(config = {}) {
  console.log('config',config)
  const state = {};

  // 处理 datePicker（单日日期）
  if (config.datePicker?.key) {
    const preset = config.datePicker.default;
    // 单日：preset 展开后起止相同，取 start
    state[config.datePicker.key] = preset
      ? buildReportPresetRange(preset).start
      : '';
  }

  //处理 dateRange（起止时间区间，最重要）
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

  //处理 grain 时间粒度（小时 / 天）
  if (config.grain?.key) {
    state[config.grain.key] = config.grain.default ?? 'day';
  }

  // 仅 chip 初始高亮，不改写起止；点快捷仍走 selectPreset
  //处理 presets 快捷标记
  if (config.presets?.key) {
    state[config.presets.key] = config.presets.default ?? '';
  }

  return state;
}

//经过 buildStateFromConfig 翻译后（直接丢给后端接口）
// {
//   startDate: "2026-07-29",
//   endDate: "2026-07-29",
//   timeGrain: "hour",
//   datePreset: ""
// }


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
    key: 'datePreset', //预设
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

/** 生产品质：样品类型走 #fields */
export const PRODUCTION_QUALITY_SEARCH_CONFIG = {
  dateRange: {
    startKey: 'startDate',
    endKey: 'endDate',
    default: 'pastWeek',
  },
};

/** 出场品质：样品类型走 #fields（与生产品质默认一致） */
export const OUTGOING_QUALITY_SEARCH_CONFIG = {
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

/** 峰尖谷平用电：仅时间区间，暂不设默认值 */
export const PEAK_VALLEY_ELECTRICITY_SEARCH_CONFIG = {
  dateRange: {
    startKey: 'startDate',
    endKey: 'endDate',
  },
};

/**
 * 根据 searchConfig 生成初始查询对象（包括默认值）
 * @param {object} config
 * @returns {Record<string, string>}
 */
//buildStateFromConfig 函数里面写死判断这三个字段
// 自动打包工具 输入父组件的config配置规则，输出一个干净的初始筛选条件对象，直接给草稿本draftQuery用。
// buildStateFromConfig 把说明书转成实际查询对象：
export function buildStateFromConfig(config = {}) {
  const state = {};


export const RAW_MATERIAL_SEARCH_CONFIG = {
  // 粒度：字段名grain前端自己约定的固定KEY不是后端给的，默认hour按小时
  grain: {
    // 后端接收参数名：timeGrain
    key: 'timeGrain', 
    default: 'hour', // 默认值：hour（后端枚举值 hour=按小时 day=按天）
  }, 
  // dateRange是前端的字段，不是后端给的
  dateRange: {
    // 后端入参：startDate
    startKey: 'startDate', 
     // 后端入参：endDate
    endKey: 'endDate', 
    defaultStart: '2026-06-22',
    defaultEnd: '2026-06-22',
  },
  presets: {
    key: 'datePreset', //// 快捷区间标记字段
    default: '',
  },
};


//经过函数转换后产出
// {
//   timeGrain: "hour",
//   startDate: "2026-06-22",
//   endDate: "2026-06-22",
//   datePreset: ""
// }

export const CLINKER_SEARCH_CONFIG = {
  grain: { key: 'timeGrain', default: 'hour' },
  dateRange: {
    startKey: 'startDate',
    endKey: 'endDate',
    defaultStart: '2026-06-22',
    defaultEnd: '2026-06-22',
  },
  presets: { key: 'datePreset', default: '' },
  
};

//这个用来传输给report-search，report-search :config=CEMENT_SEARCH_CONFIG接收
//这个属于前端配置规则，所以需要上面的buildStateFromConfig这个说明书把他翻译成后端借口约定好格式的请求参数对象
export const CEMENT_SEARCH_CONFIG = {
  grain: { key: 'timeGrain', default: 'hour' },
  dateRange: {
    startKey: 'startDate',
    endKey: 'endDate',
    default: 'today',   // ✅ 用 preset：today / week / pastWeek 等
  },
  presets: { key: 'datePreset', default: '' },
};
