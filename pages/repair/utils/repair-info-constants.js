import { $t } from '@/locale';
import { REPAIR_LIST_REFRESH_KEY } from './repair-list-constants.js';

export { REPAIR_LIST_REFRESH_KEY };

export const EQUIPMENT_SELECTION_KEY = 'hiddenDangerEquipmentSelection';
export const BUG_REPORT_SELECTION_KEY = 'repairTaskBugReportSelection';

export const IN_OUT_OPTIONS = [
  { value: 'NEIBU', label: $t('repair.repairInOutInternal') },
  { value: 'WAIBU', label: $t('repair.repairInOutExternal') },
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
