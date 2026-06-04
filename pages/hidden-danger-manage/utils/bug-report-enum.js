/** 隐患（缺陷登记）工作流 pageKey / businessKey，与旧版 bugform 一致 */
export const BUG_REPORT_PAGE_KEY = 'bugReport';
export const BUG_REPORT_BUSINESS_KEY = 'bugReport';

export const PROCESS_MODE_LABEL = {
  LIJICHULI: '立即处理',
  LIERUJIHUA: '列入计划',
  HULVE: '忽略',
  XIANCHANGYICHULI: '现场已处理'
};

export const BUG_REPAIR_TYPE_LABEL = {
  WEIXIU: '维修',
  BAOYANG: '保养'
};

export const MAJOR_LABEL = {
  JIXIE: '机械',
  DIANQI: '电气',
  YIBIAO: '仪表',
  GONGYI: '工艺'
};

const invertMap = (map) => {
  const result = {};
  Object.keys(map).forEach((key) => {
    result[map[key]] = key;
  });
  return result;
};

export const PROCESS_MODE_CODE_BY_LABEL = invertMap(PROCESS_MODE_LABEL);
export const BUG_REPAIR_TYPE_CODE_BY_LABEL = invertMap(BUG_REPAIR_TYPE_LABEL);
export const MAJOR_CODE_BY_LABEL = invertMap(MAJOR_LABEL);

export const enumLabel = (val, map) => {
  if (val == null || val === '') {
    return '';
  }
  if (typeof val === 'object') {
    return val.name || val.label || map[val.code] || '';
  }
  return map[String(val).toUpperCase()] || String(val);
};

export const isDealedProcessMode = (code) => {
  const normalized = String(code || '').toUpperCase();
  return normalized === 'HULVE' || normalized === 'XIANCHANGYICHULI';
};
