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
  LIJICHULI: $t('ehs.hiddenDanger.processModeImmediate'),
  LIERUJIHUA: $t('ehs.hiddenDanger.processModePlan'),
  HULVE: $t('ehs.hiddenDanger.processModeIgnore'),
  XIANCHANGYICHULI: $t('ehs.hiddenDanger.processModeOnSite'),
});

export const getBugRepairTypeLabelMap = () => ({
  WEIXIU: $t('ehs.hiddenDanger.processing.repairTypeRepair'),
  BAOYANG: $t('ehs.hiddenDanger.processing.repairTypeMaintenance'),
});

export const getMajorLabelMap = () => ({
  JIXIE: $t('ehs.hiddenDanger.add.majorMechanical'),
  DIANQI: $t('ehs.hiddenDanger.add.majorElectrical'),
  YIBIAO: $t('ehs.hiddenDanger.majorInstrument'),
  GONGYI: $t('ehs.hiddenDanger.add.majorProcess'),
});

export const getHazardStatusLabelMap = () => ({
  DAISHENHE: $t('ehs.hiddenDanger.list.statusPendingAudit'),
  XINJIAN: $t('ehs.hiddenDanger.list.statusNew'),
  TUIHUI: $t('ehs.hiddenDanger.info.statusReturned'),
  YICHULI: $t('ehs.hiddenDanger.list.tabProcessed'),
  YIYANSHOU: $t('ehs.hiddenDanger.statusCompleted'),
  YISHENHE: $t('ehs.hiddenDanger.statusProcessing'),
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
