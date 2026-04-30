const YEAR_COUNT = 5;
const YEAR_ONLY_COUNT = 10;

const getSelectedValue = (pickerValue, index) => {
  if (!Array.isArray(pickerValue)) return null;
  const item = pickerValue[index];
  return Array.isArray(item) ? item[0] : item;
};

export const buildEnergyDatePickerState = (type, baseDate = new Date()) => {
  const currentYear = baseDate.getFullYear();
  const years = Array.from({ length: YEAR_COUNT }, (_, i) => `${currentYear - i}年`);
  const months = Array.from({ length: 12 }, (_, i) => `${i + 1}月`);
  const days = Array.from({ length: 31 }, (_, i) => `${i + 1}日`);

  switch (type) {
    case 'day':
      return {
        columns: [years, months, days],
        defaultIndex: [0, baseDate.getMonth(), baseDate.getDate() - 1],
      };
    case 'week':
      return {
        columns: [years, Array.from({ length: 52 }, (_, i) => `第${i + 1}周`)],
        defaultIndex: [0, 0],
      };
    case 'month':
      return {
        columns: [years, months],
        defaultIndex: [0, baseDate.getMonth()],
      };
    case 'year':
      return {
        columns: [Array.from({ length: YEAR_ONLY_COUNT }, (_, i) => `${currentYear - i}年`)],
        defaultIndex: [0],
      };
    default:
      return {
        columns: [years, months, days],
        defaultIndex: [0, baseDate.getMonth(), baseDate.getDate() - 1],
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
