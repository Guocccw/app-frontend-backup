import { $t } from '@/locale';
import {
  BUG_REPAIR_TYPE_CODES,
  getBugRepairTypeLabelMap,
  getMajorLabelMap,
} from './bug-report-enum.js';
import { createDefaultAuditForm } from './bug-report-workflow.js';
import {
  buildWithdrawParams,
  mapBugReportToDetailView,
} from './hidden-danger-info-form.js';

export { buildWithdrawParams };

const majorLabelMap = getMajorLabelMap();
const bugRepairTypeLabelMap = getBugRepairTypeLabelMap();

export function getReviewMajorLabelMap() {
  return majorLabelMap;
}

export function createReviewRepairTypeOptions() {
  return BUG_REPAIR_TYPE_CODES.map(code => ({
    value: code,
    label: bugRepairTypeLabelMap[code],
  }));
}

export function buildReviewInfoPlainRows(detailData) {
  return [
    {
      key: 'discoverer',
      label: $t('ehs.infoFinder'),
      value: detailData.discoverer,
    },
    {
      key: 'discoverTime',
      label: $t('ehs.addFieldFindTime'),
      value: detailData.discoverTime,
    },
    {
      key: 'discoverPlace',
      label: $t('ehs.addFieldFindPlace'),
      value: detailData.discoverPlace,
    },
    {
      key: 'specialty',
      label: $t('ehs.addFieldMajor'),
      value: detailData.specialty,
    },
    {
      key: 'expectedTime',
      label: $t('ehs.addFieldExpectedHandleTime'),
      value: detailData.expectedTime,
    },
  ];
}

/** 将详情映射为审核页只读区与表单初始值 */
export function mapReviewPageState(raw) {
  const d = mapBugReportToDetailView(raw);
  return {
    detailData: {
      equipment: d.equipment,
      faultPart: d.faultPart,
      discoverer: d.discoverer,
      discoverTime: d.discoverTime,
      discoverPlace: d.discoverPlace,
      specialty: d.specialty,
      expectedTime: d.expectedTime,
      symptom: d.symptom,
      audioDuration: d.audioDuration,
      audioUrl: d.audioUrl,
      images: d.images || [],
    },
    infoData: {
      faultPart: d.faultPart,
      symptom: d.symptom,
      audioDuration: d.audioDuration,
      audioUrl: d.audioUrl,
      images: d.images || [],
    },
    auditForm: applyAuditFormFromRaw(raw),
    faultList: Array.isArray(raw?.faultList) ? [...raw.faultList] : [],
    leadingAccount: raw?.leadingAccount || null,
    inspectPlan: raw?.inspectPlan || null,
    equipmentAreaId: raw?.equipment?.areaId || '',
  };
}

/** 从接口数据回填审核表单（与 bugverify 默认项一致） */
export function applyAuditFormFromRaw(raw) {
  const defaults = createDefaultAuditForm(raw);
  const auditForm = {
    processMethod: defaults.processMethod,
    repairType: defaults.repairType,
    specialty: defaults.specialty,
    faultInfo: defaults.faultInfo,
    relatedPlan: defaults.relatedPlan,
    maintLeader: defaults.maintLeader,
    techAdvice: defaults.techAdvice,
  };
  if (
    raw?.status === 'DAISHENHE' &&
    raw?.wfInstanceId &&
    !auditForm.repairType
  ) {
    auditForm.repairType = 'WEIXIU';
  }
  return auditForm;
}
