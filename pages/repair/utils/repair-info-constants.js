import { $t } from '@/locale';
import { REPAIR_LIST_REFRESH_KEY } from './repair-list-constants.js';

export { REPAIR_LIST_REFRESH_KEY };

export const EQUIPMENT_SELECTION_KEY = 'hiddenDangerEquipmentSelection';
export const BUG_REPORT_SELECTION_KEY = 'repairTaskBugReportSelection';

/** 委外枚举：对齐归档 Constance.部门分类.委外 / 后端 EntrustTypeEnum = WEIWAI（非 WAIBU） */
export const REPAIR_ENTRUST_EXTERNAL = 'WEIWAI';

export const isRepairExternalEntrust = value =>
  value === REPAIR_ENTRUST_EXTERNAL || value === 'WAIBU';

export const IN_OUT_OPTIONS = [
  { value: 'NEIBU', label: $t('repair.repairInOutInternal') },
  { value: REPAIR_ENTRUST_EXTERNAL, label: $t('repair.repairInOutExternal') },
];

export const SPECIALTY_OPTIONS = [
  { value: '', label: $t('repair.repairTaskSpecialtyAny') },
  { value: 'JIXIE', label: $t('repair.hazardStatMechanical') },
  { value: 'GONGYI', label: $t('repair.hazardStatProcess') },
  { value: 'DIANQI', label: $t('repair.repairTaskSpecialtyElectrical') },
  { value: 'OTHER', label: $t('repair.hazardStatOther') },
];

/** 待派工详情 Tab：维修任务 / 流程记录 */
export function createRepairInfoPageTabs() {
  return [
    { key: 'task', label: $t('repair.repairInfoTabTask') },
    { key: 'flow', label: $t('repair.repairPendingExecTabFlow') },
  ];
}
