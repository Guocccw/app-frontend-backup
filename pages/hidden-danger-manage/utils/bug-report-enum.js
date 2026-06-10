import { $t } from '@/locale';

/** 隐患（缺陷登记）工作流 pageKey / businessKey，与旧版 bugform 一致 */
export const BUG_REPORT_PAGE_KEY = 'bugReport';
export const BUG_REPORT_BUSINESS_KEY = 'bugReport';

export const PROCESS_MODE_CODES = [
  'LIJICHULI',
  'LIERUJIHUA',
  'HULVE',
  'XIANCHANGYICHULI',
];
export const BUG_REPAIR_TYPE_CODES = ['WEIXIU', 'BAOYANG'];
export const MAJOR_CODES = ['JIXIE', 'DIANQI', 'YIBIAO', 'GONGYI'];

export const getProcessModeLabelMap = () => ({
  LIJICHULI: $t('device.hazardManage.enum.processImmediate'),
  LIERUJIHUA: $t('device.hazardManage.enum.processPlan'),
  HULVE: $t('device.hazardManage.enum.processIgnore'),
  XIANCHANGYICHULI: $t('device.hazardManage.enum.processOnSite'),
});

export const getBugRepairTypeLabelMap = () => ({
  WEIXIU: $t('device.hazardManage.enum.repair'),
  BAOYANG: $t('device.hazardManage.enum.maintain'),
});

export const getMajorLabelMap = () => ({
  JIXIE: $t('device.hazardStatMechanical'),
  DIANQI: $t('device.hazardManage.majorElectrical'),
  YIBIAO: $t('device.hazardManage.enum.majorInstrument'),
  GONGYI: $t('device.hazardStatProcess'),
});

export const getHazardStatusLabelMap = () => ({
  DAISHENHE: $t('device.hazardStatusPendingAudit'),
  XINJIAN: $t('device.hazardStatusNew'),
  TUIHUI: $t('device.hazardStatusReturned'),
  YICHULI: $t('device.taskStatProcessed'),
  YIYANSHOU: $t('device.repairStatusAccepted'),
  YISHENHE: $t('device.hazardStatusInProgress'),
});

const resolveCodeByLabel = (label, getMap) => {
  if (!label) {
    return '';
  }
  const map = getMap();
  return Object.keys(map).find(key => map[key] === label) || '';
};

export const getProcessModeCodeByLabel = label =>
  resolveCodeByLabel(label, getProcessModeLabelMap);

export const getBugRepairTypeCodeByLabel = label =>
  resolveCodeByLabel(label, getBugRepairTypeLabelMap);

export const getMajorCodeByLabel = label =>
  resolveCodeByLabel(label, getMajorLabelMap);

/** @deprecated 使用 getProcessModeLabelMap() */
export const PROCESS_MODE_LABEL = getProcessModeLabelMap();
/** @deprecated 使用 getBugRepairTypeLabelMap() */
export const BUG_REPAIR_TYPE_LABEL = getBugRepairTypeLabelMap();
/** @deprecated 使用 getMajorLabelMap() */
export const MAJOR_LABEL = getMajorLabelMap();

/** @deprecated 使用 getProcessModeCodeByLabel() */
export const PROCESS_MODE_CODE_BY_LABEL = Object.fromEntries(
  PROCESS_MODE_CODES.map(code => [getProcessModeLabelMap()[code], code])
);
/** @deprecated 使用 getBugRepairTypeCodeByLabel() */
export const BUG_REPAIR_TYPE_CODE_BY_LABEL = Object.fromEntries(
  BUG_REPAIR_TYPE_CODES.map(code => [getBugRepairTypeLabelMap()[code], code])
);
/** @deprecated 使用 getMajorCodeByLabel() */
export const MAJOR_CODE_BY_LABEL = Object.fromEntries(
  MAJOR_CODES.map(code => [getMajorLabelMap()[code], code])
);

export const enumLabel = (val, map) => {
  if (val == null || val === '') {
    return '';
  }
  if (typeof val === 'object') {
    return val.name || val.label || map[val.code] || '';
  }
  return map[String(val).toUpperCase()] || String(val);
};

export const isDealedProcessMode = code => {
  const normalized = String(code || '').toUpperCase();
  return normalized === 'HULVE' || normalized === 'XIANCHANGYICHULI';
};
