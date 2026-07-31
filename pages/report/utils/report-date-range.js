/**
 * 报表查询：起止日期区间（支持跨月，如 2026-06-01 ~ 2026-07-15）
 */

// 定义一个小函数，名字叫 pad2，作用：数字不够 2 位，前面补一个 0
const pad2 = num => String(num).padStart(2, '0');

/** 解析 YYYY-MM-DD 为毫秒时间戳，供 u-datetime-picker 使用 */
// value：外面传进来的内容，就是类似 '2026-07-30' 这种日期字符串
// 原因：这个组件看不懂文字，只能识别数字时间戳，编辑回显时必须转成数字赋值给组件。
// 把文字日期翻译成一长串数字 给谁用？页面上弹出来的日期选择框 u-datetime-picker
export function parseReportDate(value) {
  // 删掉多余空格、空值兜底；
  const text = String(value || '').trim();
  // 匹配日期格式：YYYY-MM-DD 检查格式是不是 4位年-2位月-2位日，乱写直接返回 null；
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return null;
  }
  // 转成时间戳，这里其实就是 new Date('2026-07-30').getTime()
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const ts = date.getTime();
  //转成时间戳数字返回。
  return Number.isNaN(ts) ? null : ts;
}

/**
 * 按粒度解析展示值：year=YYYY / month=YYYY-MM / day=YYYY-MM-DD
 * @param {string} value
 * @param {'year'|'month'|'day'} mode
 */
// 上面函数的升级版，支持三种格式转时间戳：
// 适用场景：报表可以按年筛、按月筛、按天筛。
export function parseReportDateByMode(value, mode = 'day') {
  const text = String(value || '').trim();
  // 只传年份 2026 → 转时间戳（按当年 1 月 1 日算）  
  if (mode === 'year') {
    const match = text.match(/^(\d{4})$/);
    if (!match) return null;
    const ts = new Date(Number(match[1]), 0, 1).getTime();
    return Number.isNaN(ts) ? null : ts;
  }
  // 只传年月 2026-07 → 转时间戳（当月 1 号）
  if (mode === 'month') {
    const match = text.match(/^(\d{4})-(\d{2})$/);
    if (!match) return null;
    const ts = new Date(Number(match[1]), Number(match[2]) - 1, 1).getTime();
    return Number.isNaN(ts) ? null : ts;
  }
  // 传完整日期 → 调用上面普通方法
  // 最通用：YYYY-MM-DD 格式 → 转时间戳
  return parseReportDate(text);
}

/** 时间戳格式化为 YYYY-MM-DD */
//输入：时间戳长数字
//输出：标准日期字符串 2026-07-30
// 把长数字再翻译回文字日期
// 这里的入参数：timestamp就是一长串纯数字（毫秒时间戳），比如：1785484800000
// 来源就是前面 today.getTime() 算出来的数字。
export function formatReportDate(timestamp) {
  const date = new Date(Number(timestamp));
    // getTime：Date 对象自带的方法（功能函数）
    // Number.isNaN(xxx) 判断：是不是无效的、不是数字的坏日期
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * 按粒度格式化：year / month / day
 * @param {number} timestamp
 * @param {'year'|'month'|'day'} mode
 */
// 反向升级版，按需输出格式：
// 粒度 year → 只输出 2026
// 粒度 month → 输出 2026-07
// 默认 day → 输出 2026-07-30
// 👉 这 4 个函数配对关系记死：
// 前端组件 ↔ 时间戳 ↔ 这组函数 ↔ 日期文字 ↔ 后端接口
export function formatReportDateByMode(timestamp, mode = 'day') {
  const date = new Date(Number(timestamp));
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const y = date.getFullYear();
  if (mode === 'year') {
    return `${y}`;
  }
  if (mode === 'month') {
    return `${y}-${pad2(date.getMonth() + 1)}`;
  }
  return formatReportDate(timestamp);
}

/** 查询区展示文案 */
// 输入两个日期，拼接成：2026-07-01 ~ 2026-07-30
// 放在页面筛选标签上，告诉用户当前选了什么时间。
export function formatReportDateRangeLabel(startDate, endDate) {
  if (!startDate || !endDate) {
    return '';
  }
  return `${startDate} ~ ${endDate}`;
}

/** 校验起止日期：仅要求 start <= end，不限制是否同月 */
// 校验：用户会不会把开始日期选在结束日期后面
// 比如开始 7 月 30，结束 7 月 1 号 → 返回 false，阻止提交搜索，弹窗提示。
export function isValidReportDateRange(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00`).getTime();
  const end = new Date(`${endDate}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return false;
  }
  return start <= end;
}

/**
 * 快捷 / 默认区间：今日 / 最近一周 / 本周(周一~周日) / 本月 / 上月 / 近30天
 * @param {'today'|'pastWeek'|'week'|'month'|'lastMonth'|'last30'} preset
 * @param {Date} [base]
 * @returns {{ start: string, end: string }}
 */
// 就是你上一层 buildStateFromConfig 一直在调用的那个！（buildReportPresetRange）
// preset 是页面上按钮点击传过来的值，有 6 个可选值。
// 点【今日】按钮 → 代码调用工具：buildReportPresetRange('today')
//// 不传base，默认今天算上月 buildReportPresetRange('lastMonth')
//// 强制以2026-08-05为基准算上月 buildReportPresetRange('lastMonth', new Date('2026-08-05'))
  // buildReportPresetRange
  // 执行完返回：
// {
//   start: "2026-07-30",
//   end: "2026-07-30"
// }

export function buildReportPresetRange(preset, base = new Date()) {
  const today = new Date(base.getFullYear(), base.getMonth(), base.getDate());

  if (preset === 'today') {
    const text = formatReportDate(today.getTime());
    return { start: text, end: text };
  }


  // 最近一周：含今天共 7 天（滚动窗口，非日历本周）
  if (preset === 'pastWeek') {
    const end = today;
    const start = new Date(today);
    start.setDate(today.getDate() - 6);
    return {
      // 在这里等于说把startend带入了formatReportDate函数，然后formatReportDate函数又把startend转成了标准日期字符串。
      start: formatReportDate(start.getTime()),
      end: formatReportDate(end.getTime()),
    };
  }

  if (preset === 'week') {
    const weekDay = today.getDay();
    const mondayOffset = weekDay === 0 ? -6 : 1 - weekDay;
    const start = new Date(today);
    start.setDate(today.getDate() + mondayOffset);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return {
      start: formatReportDate(start.getTime()),
      end: formatReportDate(end.getTime()),
    };
  }

  if (preset === 'month') {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return {
      start: formatReportDate(start.getTime()),
      end: formatReportDate(end.getTime()),
    };
  }

  if (preset === 'lastMonth') {
    const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const end = new Date(today.getFullYear(), today.getMonth(), 0);
    return {
      start: formatReportDate(start.getTime()),
      end: formatReportDate(end.getTime()),
    };
  }

  // last30：含今天共 30 天
  const end = today;
  const start = new Date(today);
  start.setDate(today.getDate() - 29);
  return {
    start: formatReportDate(start.getTime()),
    end: formatReportDate(end.getTime()),
  };
}

/** 生成闭区间 [startDate, endDate] 内每日 YYYY-MM-DD 列表（mock / 联调用） */
export function buildDateRangeBetween(startDate, endDate) {
  const list = [];
  const cursor = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(cursor.getTime()) || Number.isNaN(end.getTime())) {
    return list;
  }
  while (cursor.getTime() <= end.getTime()) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    list.push(`${y}-${m}-${d}`);
    cursor.setDate(cursor.getDate() + 1);
  }
  return list;
}
