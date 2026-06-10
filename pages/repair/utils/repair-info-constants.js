import { $t } from '@/locale';
import { REPAIR_LIST_REFRESH_KEY } from './repair-list-constants.js';

export { REPAIR_LIST_REFRESH_KEY };

export const EQUIPMENT_SELECTION_KEY = 'hiddenDangerEquipmentSelection';
export const BUG_REPORT_SELECTION_KEY = 'repairTaskBugReportSelection';

export const IN_OUT_OPTIONS = [
  { value: 'NEIBU', label: $t('device.repairInOutInternal') },
  { value: 'WAIBU', label: $t('device.repairInOutExternal') },
];

export const SPECIALTY_OPTIONS = [
  { value: '', label: $t('device.repairTaskSpecialtyAny') },
  { value: 'JIXIE', label: $t('device.hazardStatMechanical') },
  { value: 'GONGYI', label: $t('device.hazardStatProcess') },
  { value: 'DIANQI', label: $t('device.repairTaskSpecialtyElectrical') },
  { value: 'OTHER', label: $t('device.hazardStatOther') },
];
