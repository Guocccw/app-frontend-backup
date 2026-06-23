import { $t } from '@/locale';
import {
  BUG_REPAIR_TYPE_CODES,
  MAJOR_CODES,
  PROCESS_MODE_CODES,
  getBugRepairTypeLabelMap,
  getMajorLabelMap,
  getProcessModeLabelMap,
} from './bug-report-enum.js';
import { mapBugReportToDetailView } from './hidden-danger-info-form.js';

const processModeLabelMap = getProcessModeLabelMap();
const majorLabelMap = getMajorLabelMap();
const bugRepairTypeLabelMap = getBugRepairTypeLabelMap();

export function createEmptyProcessingInfoData() {
  return {
    equipment: '',
    faultPart: '',
    discoverer: '',
    discoverTime: '',
    discoverPlace: '',
    specialty: '',
    expectedTime: '',
    symptom: '',
    audioDuration: '',
    audioUrl: '',
    images: [],
  };
}

export function createEmptyAuditForm() {
  return {
    processMethod: '',
    repairType: 'repair',
    specialty: '',
    faultInfo: '',
    maintLeader: '',
    techAdvice: '',
  };
}

export function createRepairTypeOptions() {
  return [
    {
      value: 'repair',
      label: bugRepairTypeLabelMap[BUG_REPAIR_TYPE_CODES[0]],
    },
    {
      value: 'maintain',
      label: bugRepairTypeLabelMap[BUG_REPAIR_TYPE_CODES[1]],
    },
  ];
}

export function createProcessMethodColumns() {
  return [PROCESS_MODE_CODES.map(code => processModeLabelMap[code])];
}

export function createAuditSpecialtyColumns() {
  return [MAJOR_CODES.map(code => majorLabelMap[code])];
}

export function buildInfoPlainRows(infoData) {
  return [
    {
      key: 'discoverer',
      label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.5247e6'),
      value: infoData.discoverer,
    },
    {
      key: 'discoverTime',
      label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.a483c6'),
      value: infoData.discoverTime,
    },
    {
      key: 'discoverPlace',
      label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.0351d9'),
      value: infoData.discoverPlace,
    },
    {
      key: 'specialty',
      label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.e22fae'),
      value: infoData.specialty,
    },
    {
      key: 'expectedTime',
      label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.44e6a8'),
      value: infoData.expectedTime,
    },
  ];
}

/** 接口 bugRepairType 枚举 -> 页面 pill 的 value */
export function mapRepairTypeToForm(val) {
  const key = String(val || '').toUpperCase();
  if (key === 'BAOYANG') {
    return 'maintain';
  }
  return 'repair';
}

/** 将接口整编结果写入只读区与可编辑审核表单 */
export function mapProcessingPageState(raw) {
  const d = mapBugReportToDetailView(raw);
  return {
    infoData: {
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
    auditForm: {
      processMethod: d.processMethod || '',
      repairType: mapRepairTypeToForm(raw?.bugRepairType),
      specialty: d.auditSpecialty || d.specialty || '',
      faultInfo: d.faultInfo || '',
      maintLeader: d.maintLeader || '',
      techAdvice: d.techAdvice || '',
    },
  };
}

export function validateAuditForm(auditForm) {
  if (!auditForm.processMethod) {
    uni.showToast({
      title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerProcessing.fa43fa'),
      icon: 'none',
    });
    return false;
  }
  if (!auditForm.repairType) {
    uni.showToast({
      title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerProcessing.ec9266'),
      icon: 'none',
    });
    return false;
  }
  return true;
}

export function resolveProcessMethodLabel(index) {
  const code = PROCESS_MODE_CODES[index];
  return processModeLabelMap[code] || '';
}

export function resolveAuditSpecialtyLabel(index) {
  const code = MAJOR_CODES[index];
  return majorLabelMap[code] || '';
}

export function cloneAuditorList(list) {
  return list.map(item => ({ ...item }));
}

export function validateFlowAuditDraft(flowAuditDraft) {
  const selectedCount = flowAuditDraft.auditors.filter(
    item => item.selected
  ).length;
  if (selectedCount === 0) {
    uni.showToast({
      title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerProcessing.3fe8b8'),
      icon: 'none',
    });
    return false;
  }
  return true;
}
