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
    datePicker: {
    key: 'day',
    default: '2026-07-24',
  },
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
    key: 'datePreset', //预设
    default: '',
  },
};

/**
 * 根据 searchConfig 生成初始查询对象
 * @param {object} config
 * @returns {Record<string, string>}
 */
//buildStateFromConfig 函数里面写死判断这三个字段
// 自动打包工具 输入父组件的config配置规则，输出一个干净的初始筛选条件对象，直接给草稿本draftQuery用。
// buildStateFromConfig 把说明书转成实际查询对象：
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
