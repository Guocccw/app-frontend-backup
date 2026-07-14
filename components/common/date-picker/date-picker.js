const DATE_TYPE_LIST = ['year', 'month', 'week', 'day'];
const DATE_VALUE_TYPE_LIST = ['timestamp', 'string', 'date'];

export const DATE_PICKER_TYPES = DATE_TYPE_LIST;
export const DATE_PICKER_VALUE_TYPES = DATE_VALUE_TYPE_LIST;

export const padDateUnit = value => String(value).padStart(2, '0');

export const isValidDate = value => value instanceof Date && !Number.isNaN(value.getTime());

const copyDate = value => new Date(value.getTime());

const parseFallback = fallback => {
  if (isValidDate(fallback)) return copyDate(fallback);
  if (typeof fallback === 'number' && Number.isFinite(fallback)) {
    const date = new Date(fallback);
    if (isValidDate(date)) return date;
  }
  return null;
};

export const parseDateValue = (value, fallback = null) => {
  if (isValidDate(value)) return copyDate(value);

  if (typeof value === 'number' && Number.isFinite(value)) {
    const timestamp = Math.abs(value) < 100000000000 ? value * 1000 : value;
    const date = new Date(timestamp);
    return isValidDate(date) ? date : parseFallback(fallback);
  }

  const text = String(value ?? '').trim();
  if (/^-?\d{10,13}$/.test(text)) {
    const numberValue = Number(text);
    const timestamp = text.replace('-', '').length === 10 ? numberValue * 1000 : numberValue;
    const date = new Date(timestamp);
    if (isValidDate(date)) return date;
  }

  // 中文说明：显式拆分日期字段，避免旧 Android WebView 将 YYYY-MM-DD 当作 UTC 或解析失败。
  const dateMatch = text.match(
    /^(\d{4})(?:[-/年](\d{1,2}))?(?:[-/月](\d{1,2}))?(?:年|月|日)?(?:[ T](\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}))?)?$/
  );
  if (dateMatch) {
    const year = Number(dateMatch[1]);
    const month = Math.min(12, Math.max(1, Number(dateMatch[2]) || 1));
    const maxDay = new Date(year, month, 0).getDate();
    const day = Math.min(maxDay, Math.max(1, Number(dateMatch[3]) || 1));
    const hour = Math.min(23, Math.max(0, Number(dateMatch[4]) || 0));
    const minute = Math.min(59, Math.max(0, Number(dateMatch[5]) || 0));
    const second = Math.min(59, Math.max(0, Number(dateMatch[6]) || 0));
    return new Date(year, month - 1, day, hour, minute, second, 0);
  }

  const timeMatch = text.match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
  if (timeMatch) {
    const anchor = parseFallback(fallback) || new Date();
    anchor.setHours(
      Math.min(23, Math.max(0, Number(timeMatch[1]) || 0)),
      Math.min(59, Math.max(0, Number(timeMatch[2]) || 0)),
      Math.min(59, Math.max(0, Number(timeMatch[3]) || 0)),
      0
    );
    return anchor;
  }

  return parseFallback(fallback);
};

export const normalizeDateValue = (value, fallback = new Date()) => {
  return parseDateValue(value, fallback) || new Date();
};

export const startOfDay = value => {
  const date = normalizeDateValue(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

export const endOfDay = value => {
  const date = normalizeDateValue(value);
  date.setHours(23, 59, 59, 999);
  return date;
};

export const addDateDays = (value, days) => {
  const date = normalizeDateValue(value);
  date.setDate(date.getDate() + Number(days || 0));
  return date;
};

export const clampDate = (value, minDate, maxDate) => {
  const date = normalizeDateValue(value);
  const min = parseDateValue(minDate);
  const max = parseDateValue(maxDate);
  if (min && date.getTime() < min.getTime()) return min;
  if (max && date.getTime() > max.getTime()) return max;
  return date;
};

export const getWeekStart = value => {
  const date = startOfDay(value);
  const offset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - offset);
  return date;
};

export const getWeekStartByYear = (year, week) => {
  const firstWeekStart = getWeekStart(new Date(Number(year), 0, 1));
  return addDateDays(firstWeekStart, (Math.max(1, Number(week)) - 1) * 7);
};

export const getWeekCountByYear = year => {
  const start = getWeekStartByYear(year, 1);
  const next = getWeekStartByYear(Number(year) + 1, 1);
  return Math.round((next.getTime() - start.getTime()) / 604800000);
};

export const getWeekNumber = value => {
  const date = getWeekStart(value);
  const year = normalizeDateValue(value).getFullYear();
  const firstWeekStart = getWeekStartByYear(year, 1);
  const week = Math.floor((date.getTime() - firstWeekStart.getTime()) / 604800000) + 1;
  if (week < 1) return { year: year - 1, week: getWeekCountByYear(year - 1) };
  const weekCount = getWeekCountByYear(year);
  if (week > weekCount) return { year: year + 1, week: 1 };
  return { year, week };
};

export const getPeriodRange = (value, type = 'day') => {
  const date = normalizeDateValue(value);
  let start;
  let end;

  if (type === 'year') {
    start = new Date(date.getFullYear(), 0, 1, 0, 0, 0, 0);
    end = new Date(date.getFullYear(), 11, 31, 23, 59, 59, 999);
  } else if (type === 'month') {
    start = new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
    end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
  } else if (type === 'week') {
    start = getWeekStart(date);
    end = endOfDay(addDateDays(start, 6));
  } else {
    start = startOfDay(date);
    end = endOfDay(date);
  }

  return {
    start,
    end,
    startTimestamp: start.getTime(),
    endTimestamp: end.getTime(),
  };
};

export const getDefaultDateFormat = (type = 'day') => {
  if (type === 'year') return 'YYYY';
  if (type === 'month') return 'YYYY-MM';
  return 'YYYY-MM-DD';
};

export const getDefaultDateTimeFormat = (mode = 'datetime', precision = 'minute') => {
  if (mode === 'date') return 'YYYY-MM-DD';
  if (mode === 'time') return precision === 'second' ? 'HH:mm:ss' : 'HH:mm';
  return precision === 'second' ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD HH:mm';
};

export const formatDateValue = (value, pattern = 'YYYY-MM-DD') => {
  const date = parseDateValue(value);
  if (!date) return '';
  const parts = {
    YYYY: String(date.getFullYear()),
    MM: padDateUnit(date.getMonth() + 1),
    DD: padDateUnit(date.getDate()),
    HH: padDateUnit(date.getHours()),
    mm: padDateUnit(date.getMinutes()),
    ss: padDateUnit(date.getSeconds()),
    M: String(date.getMonth() + 1),
    D: String(date.getDate()),
    H: String(date.getHours()),
    m: String(date.getMinutes()),
    s: String(date.getSeconds()),
  };
  return String(pattern).replace(/YYYY|MM|DD|HH|mm|ss|M|D|H|m|s/g, token => parts[token]);
};

export const serializeDateValue = (dateValue, valueType = 'timestamp', format = 'YYYY-MM-DD') => {
  const date = normalizeDateValue(dateValue);
  if (valueType === 'date') return date;
  if (valueType === 'string') return formatDateValue(date, format);
  return date.getTime();
};

export const createDatePayload = (dateValue, options = {}) => {
  const type = options.type || 'day';
  const date = normalizeDateValue(dateValue);
  const format = options.format || getDefaultDateFormat(type);
  const valueType = DATE_VALUE_TYPE_LIST.includes(options.valueType)
    ? options.valueType
    : 'timestamp';
  return {
    type,
    date,
    timestamp: date.getTime(),
    text: formatDateValue(date, format),
    value: serializeDateValue(date, valueType, format),
  };
};

const createNumberRange = (start, end) => {
  if (start > end) return [];
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
};

const isEmptyBoundary = value => value === '' || value === null || value === undefined;

const resolveDateBoundaries = (baseDate, options = {}) => {
  const now = new Date();
  const pastYears = Math.max(0, Number(options.pastYears ?? 9));
  const futureYears = Math.max(0, Number(options.futureYears ?? 0));
  const parsedMin = isEmptyBoundary(options.minDate)
    ? null
    : parseDateValue(options.minDate);
  const parsedMax = isEmptyBoundary(options.maxDate)
    ? null
    : parseDateValue(options.maxDate);
  const hasMin = Boolean(parsedMin);
  const hasMax = Boolean(parsedMax);
  let min = hasMin
    ? parsedMin
    : new Date(now.getFullYear() - pastYears, 0, 1, 0, 0, 0, 0);
  let max = hasMax
    ? parsedMax
    : new Date(now.getFullYear() + futureYears, 11, 31, 23, 59, 59, 999);

  if (!hasMin && baseDate.getTime() < min.getTime()) min = startOfDay(baseDate);
  if (!hasMax && baseDate.getTime() > max.getTime()) max = endOfDay(baseDate);
  if (min.getTime() > max.getTime()) [min, max] = [max, min];
  return { min, max, hasMin, hasMax };
};

const intersects = (start, end, min, max) => {
  return end.getTime() >= min.getTime() && start.getTime() <= max.getTime();
};

const getColumnValues = values => values.map(item => Number(item?.value ?? item));

export const parseDatePickerValue = (type, pickerValue) => {
  const values = getColumnValues(Array.isArray(pickerValue) ? pickerValue : []);
  const year = values[0];
  if (!Number.isFinite(year)) return new Date(NaN);
  if (type === 'year') return new Date(year, 0, 1, 0, 0, 0, 0);
  if (type === 'week') return getWeekStartByYear(year, values[1]);
  const month = values[1];
  if (!Number.isFinite(month)) return new Date(NaN);
  if (type === 'month') return new Date(year, month - 1, 1, 0, 0, 0, 0);
  const maxDay = new Date(year, month, 0).getDate();
  const day = Math.min(maxDay, Math.max(1, values[2] || 1));
  return new Date(year, month - 1, day, 0, 0, 0, 0);
};

export const buildDatePickerState = (type, baseValue = new Date(), options = {}) => {
  const safeType = DATE_TYPE_LIST.includes(type) ? type : 'day';
  const rawBase = normalizeDateValue(baseValue);
  const boundaries = resolveDateBoundaries(rawBase, options);
  const base = clampDate(rawBase, boundaries.min, boundaries.max);
  const years = createNumberRange(boundaries.min.getFullYear(), boundaries.max.getFullYear());
  if (options.yearOrder !== 'asc') years.reverse();

  let selectedYear = base.getFullYear();
  let selectedMonth = base.getMonth() + 1;
  let selectedDay = base.getDate();
  let selectedWeek = getWeekNumber(base).week;

  if (safeType === 'week') {
    const weekInfo = getWeekNumber(base);
    selectedYear = weekInfo.year;
    selectedWeek = weekInfo.week;
    if (!years.includes(selectedYear)) selectedYear = years[0];
  }

  const months = createNumberRange(1, 12).filter(month => {
    const start = new Date(selectedYear, month - 1, 1, 0, 0, 0, 0);
    const end = new Date(selectedYear, month, 0, 23, 59, 59, 999);
    return intersects(start, end, boundaries.min, boundaries.max);
  });
  if (!months.includes(selectedMonth)) selectedMonth = months[0] || 1;

  const days = createNumberRange(1, new Date(selectedYear, selectedMonth, 0).getDate()).filter(day => {
    const start = new Date(selectedYear, selectedMonth - 1, day, 0, 0, 0, 0);
    const end = new Date(selectedYear, selectedMonth - 1, day, 23, 59, 59, 999);
    return intersects(start, end, boundaries.min, boundaries.max);
  });
  if (!days.includes(selectedDay)) selectedDay = days[0] || 1;

  const weeks = createNumberRange(1, getWeekCountByYear(selectedYear)).filter(week => {
    const start = getWeekStartByYear(selectedYear, week);
    const end = endOfDay(addDateDays(start, 6));
    return intersects(start, end, boundaries.min, boundaries.max);
  });
  if (!weeks.includes(selectedWeek)) selectedWeek = weeks[0] || 1;

  let columns = [years];
  let selectedValues = [selectedYear];
  if (safeType === 'month') {
    columns = [years, months];
    selectedValues = [selectedYear, selectedMonth];
  } else if (safeType === 'week') {
    columns = [years, weeks];
    selectedValues = [selectedYear, selectedWeek];
  } else if (safeType === 'day') {
    columns = [years, months, days];
    selectedValues = [selectedYear, selectedMonth, selectedDay];
  }

  const defaultIndex = columns.map((column, index) => {
    return Math.max(0, column.indexOf(selectedValues[index]));
  });
  return { columns, defaultIndex, selectedValues, minDate: boundaries.min, maxDate: boundaries.max };
};

export const formatDatePickerDisplay = (dateValue, type, format = '') => {
  return formatDateValue(dateValue, format || getDefaultDateFormat(type));
};

const createPrefixRange = (start, end) => ({ start, end });

const filterDateTimeValues = (values, createRange, min, max) => {
  return values.filter(value => {
    const range = createRange(value);
    return intersects(range.start, range.end, min, max);
  });
};

export const buildDateTimePickerState = (baseValue = new Date(), options = {}) => {
  const mode = options.mode || 'datetime';
  const precision = options.precision === 'second' ? 'second' : 'minute';
  const rawBase = normalizeDateValue(baseValue, options.anchorDate || new Date());
  const boundaries = resolveDateBoundaries(rawBase, {
    ...options,
    pastYears: options.pastYears ?? 10,
    futureYears: options.futureYears ?? 10,
  });
  const base = clampDate(rawBase, boundaries.min, boundaries.max);

  if (mode === 'time') {
    const anchor = normalizeDateValue(options.anchorDate, base);
    const year = anchor.getFullYear();
    const month = anchor.getMonth();
    const day = anchor.getDate();
    const hours = createNumberRange(0, 23);
    const minutes = createNumberRange(0, 59);
    const seconds = createNumberRange(0, 59);
    const selectedValues = [base.getHours(), base.getMinutes()];
    const columns = [hours, minutes];
    if (precision === 'second') {
      selectedValues.push(base.getSeconds());
      columns.push(seconds);
    }
    return {
      columns,
      defaultIndex: columns.map((column, index) => column.indexOf(selectedValues[index])),
      selectedValues,
      anchorDate: new Date(year, month, day),
      minDate: boundaries.min,
      maxDate: boundaries.max,
    };
  }

  const years = createNumberRange(boundaries.min.getFullYear(), boundaries.max.getFullYear());
  let year = base.getFullYear();
  let month = base.getMonth() + 1;
  let day = base.getDate();
  let hour = base.getHours();
  let minute = base.getMinutes();
  let second = base.getSeconds();

  const months = filterDateTimeValues(
    createNumberRange(1, 12),
    value => createPrefixRange(
      new Date(year, value - 1, 1, 0, 0, 0, 0),
      new Date(year, value, 0, 23, 59, 59, 999)
    ),
    boundaries.min,
    boundaries.max
  );
  if (!months.includes(month)) month = months[0] || 1;

  const days = filterDateTimeValues(
    createNumberRange(1, new Date(year, month, 0).getDate()),
    value => createPrefixRange(
      new Date(year, month - 1, value, 0, 0, 0, 0),
      new Date(year, month - 1, value, 23, 59, 59, 999)
    ),
    boundaries.min,
    boundaries.max
  );
  if (!days.includes(day)) day = days[0] || 1;

  const hours = filterDateTimeValues(
    createNumberRange(0, 23),
    value => createPrefixRange(
      new Date(year, month - 1, day, value, 0, 0, 0),
      new Date(year, month - 1, day, value, 59, 59, 999)
    ),
    boundaries.min,
    boundaries.max
  );
  if (!hours.includes(hour)) hour = hours[0] || 0;

  const minutes = filterDateTimeValues(
    createNumberRange(0, 59),
    value => createPrefixRange(
      new Date(year, month - 1, day, hour, value, 0, 0),
      new Date(year, month - 1, day, hour, value, 59, 999)
    ),
    boundaries.min,
    boundaries.max
  );
  if (!minutes.includes(minute)) minute = minutes[0] || 0;

  const seconds = filterDateTimeValues(
    createNumberRange(0, 59),
    value => createPrefixRange(
      new Date(year, month - 1, day, hour, minute, value, 0),
      new Date(year, month - 1, day, hour, minute, value, 999)
    ),
    boundaries.min,
    boundaries.max
  );
  if (!seconds.includes(second)) second = seconds[0] || 0;

  const columns = [years, months, days, hours, minutes];
  const selectedValues = [year, month, day, hour, minute];
  if (precision === 'second') {
    columns.push(seconds);
    selectedValues.push(second);
  }
  return {
    columns,
    defaultIndex: columns.map((column, index) => Math.max(0, column.indexOf(selectedValues[index]))),
    selectedValues,
    minDate: boundaries.min,
    maxDate: boundaries.max,
  };
};

export const parseDateTimePickerValue = (pickerValue, options = {}) => {
  const values = getColumnValues(Array.isArray(pickerValue) ? pickerValue : []);
  const mode = options.mode || 'datetime';
  if (mode === 'time') {
    const anchor = normalizeDateValue(options.anchorDate, new Date());
    anchor.setHours(values[0] || 0, values[1] || 0, values[2] || 0, 0);
    return anchor;
  }
  return new Date(
    values[0],
    (values[1] || 1) - 1,
    values[2] || 1,
    values[3] || 0,
    values[4] || 0,
    values[5] || 0,
    0
  );
};

export const resolveDateRangeShortcut = (shortcut, nowValue = new Date()) => {
  const preset = shortcut?.preset || shortcut?.key || 'custom';
  const now = normalizeDateValue(nowValue);
  if (preset === 'custom') return null;
  if (preset === 'today') return { start: startOfDay(now), end: endOfDay(now) };
  if (preset === 'todayToNow') return { start: startOfDay(now), end: now };
  if (preset === 'yesterday') {
    const yesterday = addDateDays(now, -1);
    return { start: startOfDay(yesterday), end: endOfDay(yesterday) };
  }
  if (preset === 'month') {
    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0),
      end: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999),
    };
  }
  if (preset === 'monthToDate') {
    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0),
      end: endOfDay(now),
    };
  }
  if (preset === 'lastMonth') {
    return {
      start: new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0),
      end: new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999),
    };
  }
  if (preset === 'year') {
    return {
      start: new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0),
      end: new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999),
    };
  }
  if (preset === 'yearToDate') {
    return {
      start: new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0),
      end: endOfDay(now),
    };
  }
  const days = Math.max(1, Number(shortcut?.days || 1));
  if (preset === 'rollingDays') {
    return {
      start: new Date(now.getTime() - days * 86400000),
      end: now,
    };
  }
  if (preset === 'naturalDays') {
    return {
      start: startOfDay(addDateDays(now, -days + 1)),
      end: endOfDay(now),
    };
  }
  return null;
};

export const combineDateAndTime = (dateValue, timeValue) => {
  const date = normalizeDateValue(dateValue);
  const time = parseDateValue(timeValue, date);
  date.setHours(time.getHours(), time.getMinutes(), time.getSeconds(), 0);
  return date;
};
