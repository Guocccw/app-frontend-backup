import { $t } from '@/locale';
import { REPAIR_LIST_REFRESH_KEY } from './repair-list-constants.js';

export { REPAIR_LIST_REFRESH_KEY };

export const PENDING_EXEC_MAX_IMAGE_COUNT = 9;

export const ENTRUST_TYPE_LABEL = {
  NEIBU: $t('device.repairInOutInternal'),
  WAIBU: $t('device.repairInOutExternal'),
};

export const MAJOR_LABEL = {
  JIXIE: $t('device.hazardStatMechanical'),
  GONGYI: $t('device.hazardStatProcess'),
  DIANQI: $t('device.repairTaskSpecialtyElectrical'),
  OTHER: $t('device.hazardStatOther'),
};

export function createPendingExecPageTabs() {
  return [
    { key: 'audit', label: $t('device.repairPendingExecTabAudit') },
    { key: 'flow', label: $t('device.repairPendingExecTabFlow') },
  ];
}
