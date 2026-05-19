const YEAR_COUNT = 5;
const YEAR_ONLY_COUNT = 10;

const buildYearOptions = (count, selectedYear) => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: count }, (_, i) => currentYear - i);

  if (selectedYear && !years.includes(selectedYear)) {
    years.push(selectedYear);
  }

  return years.sort((a, b) => b - a).map(year => `${year}年`);
};

const getYearDefaultIndex = (years, selectedYear) => {
  const index = years.findIndex(year => parseInt(year, 10) === selectedYear);
  return index >= 0 ? index : 0;
};

const getSelectedValue = (pickerValue, index) => {
  if (!Array.isArray(pickerValue)) return null;
  const item = pickerValue[index];
  return Array.isArray(item) ? item[0] : item;
};

export const buildEnergyDatePickerState = (type, baseDate = new Date()) => {
  const selectedYear = baseDate.getFullYear();
  const years = buildYearOptions(YEAR_COUNT, selectedYear);
  const yearDefaultIndex = getYearDefaultIndex(years, selectedYear);
  const months = Array.from({ length: 12 }, (_, i) => `${i + 1}月`);
  const days = Array.from({ length: 31 }, (_, i) => `${i + 1}日`);

  switch (type) {
    case 'day':
      return {
        columns: [years, months, days],
        defaultIndex: [yearDefaultIndex, baseDate.getMonth(), baseDate.getDate() - 1],
      };
    case 'week':
      return {
        columns: [years, Array.from({ length: 52 }, (_, i) => `第${i + 1}周`)],
        defaultIndex: [yearDefaultIndex, 0],
      };
    case 'month':
      return {
        columns: [years, months],
        defaultIndex: [yearDefaultIndex, baseDate.getMonth()],
      };
    case 'year': {
      const yearOnlyOptions = buildYearOptions(YEAR_ONLY_COUNT, selectedYear);
      return {
        columns: [yearOnlyOptions],
        defaultIndex: [getYearDefaultIndex(yearOnlyOptions, selectedYear)],
      };
    }
    default:
      return {
        columns: [years, months, days],
        defaultIndex: [yearDefaultIndex, baseDate.getMonth(), baseDate.getDate() - 1],
      };
  }
};

export const parseEnergyPickerDate = (type, pickerValue) => {
  if (type === 'day') {
    const year = parseInt((getSelectedValue(pickerValue, 0) || '').replace('年', ''), 10);
    const month = parseInt((getSelectedValue(pickerValue, 1) || '').replace('月', ''), 10) - 1;
    const day = parseInt((getSelectedValue(pickerValue, 2) || '').replace('日', ''), 10);
    return new Date(year, month, day);
  }

  if (type === 'week') {
    const year = parseInt((getSelectedValue(pickerValue, 0) || '').replace('年', ''), 10);
    const week = parseInt((getSelectedValue(pickerValue, 1) || '').replace('第', '').replace('周', ''), 10);
    const firstDayOfYear = new Date(year, 0, 1);
    const daysOffset = (week - 1) * 7 - firstDayOfYear.getDay() + 1;
    return new Date(year, 0, 1 + daysOffset);
  }

  if (type === 'month') {
    const year = parseInt((getSelectedValue(pickerValue, 0) || '').replace('年', ''), 10);
    const month = parseInt((getSelectedValue(pickerValue, 1) || '').replace('月', ''), 10) - 1;
    return new Date(year, month, 1);
  }

  if (type === 'year') {
    const year = parseInt((getSelectedValue(pickerValue, 0) || '').replace('年', ''), 10);
    return new Date(year, 0, 1);
  }

  return new Date('');
};

export const formatEnergyDisplayDate = (timestamp, type) => {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  if (type === 'month') return `${year}-${month}`;
  if (type === 'year') return `${year}年`;
  return `${year}-${month}-${day}`;
};
