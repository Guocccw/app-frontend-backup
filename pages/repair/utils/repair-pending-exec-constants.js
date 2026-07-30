import { $t } from '@/locale';
import { REPAIR_LIST_REFRESH_KEY } from './repair-list-constants.js';

export { REPAIR_LIST_REFRESH_KEY };

export const PENDING_EXEC_MAX_IMAGE_COUNT = 9;

export const ENTRUST_TYPE_LABEL = {
  NEIBU: $t('repair.repairInOutInternal'),
  // 后端/归档正式值为 WEIWAI；WAIBU 仅作历史误写兼容展示
  WEIWAI: $t('repair.repairInOutExternal'),
  WAIBU: $t('repair.repairInOutExternal'),
};

export const MAJOR_LABEL = {
  JIXIE: $t('repair.hazardStatMechanical'),
  GONGYI: $t('repair.hazardStatProcess'),
  DIANQI: $t('repair.repairTaskSpecialtyElectrical'),
  OTHER: $t('repair.hazardStatOther'),
};

export function createPendingExecPageTabs() {
  return [
    { key: 'audit', label: $t('repair.repairPendingExecTabAudit') },
    { key: 'flow', label: $t('repair.repairPendingExecTabFlow') },
  ];
}
