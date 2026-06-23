import { $t } from '@/locale';
import {
  parseBugReportAttachments,
  resolveBugReportImageUrl,
} from './bug-report-attachment.js';
import {
  enumLabel,
  getBugRepairTypeLabelMap,
  getMajorLabelMap,
  getProcessModeLabelMap,
} from './bug-report-enum.js';
import { API_STATUS_TO_PAGE } from './hidden-danger-info-constants.js';

const processModeLabelMap = getProcessModeLabelMap();
const bugRepairTypeLabelMap = getBugRepairTypeLabelMap();
const majorLabelMap = getMajorLabelMap();

export function personName(acc) {
  return acc?.personName || acc?.userName || '';
}

export function formatInfoDate(value) {
  if (!value) {
    return '';
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return String(value);
  }
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/** 将隐患详情接口数据映射为详情展示模型 */
export function mapBugReportToDetailView(raw) {
  if (!raw) {
    return {};
  }
  const { images: imageItems, audioUrl, audioDuration } =
    parseBugReportAttachments(raw.attachmentPackage);
  const images = imageItems
    .map(item => resolveBugReportImageUrl(item))
    .filter(Boolean);
  const eq = raw.equipment || {};
  const equipment =
    eq.code && eq.name ? `【${eq.code}】${eq.name}` : eq.code || eq.name || '';
  const task = raw.task || {};
  const major = enumLabel(raw.major, majorLabelMap);

  return {
    equipment,
    faultPart: raw.faultPosition || '',
    discoverer: personName(raw.finderAccount) || personName(raw.submitAccount),
    discoverTime: formatInfoDate(raw.findDate),
    discoverPlace: raw.findAreaName || '',
    specialty: major,
    expectedTime: formatInfoDate(raw.expectDate),
    symptom: raw.description || '',
    audioDuration,
    audioUrl,
    images,
    processMethod: enumLabel(raw.processMode, processModeLabelMap),
    repairType: enumLabel(raw.bugRepairType, bugRepairTypeLabelMap),
    auditSpecialty: major,
    faultInfo: raw.faultName || '',
    approver: personName(raw.approveByAccount) || personName(raw.approveBy),
    techAdvice: raw.suggestion || '',
    maintLeader: personName(raw.leadingAccount),
    maintStaff: task.accountNames || personName(task.actualExecutorAccount),
    processTime: formatInfoDate(
      task.maintTaskEndDate || raw.bugProcess?.actualHandleDate
    ),
    processMeasure:
      task.completeDesc || task.maintDesc || raw.bugProcess?.suggestion || '',
  };
}

export function mapApiStatusToPageStatus(apiStatus, statusMeta) {
  const mapped = API_STATUS_TO_PAGE[String(apiStatus || '').toUpperCase()];
  if (mapped && statusMeta[mapped]) {
    return mapped;
  }
  return '';
}

/** 组装详情 Tab 折叠区块与字段列表 */
export function buildDetailSections({ detailData, pageMeta, sectionExpanded }) {
  const d = detailData;
  const exp = sectionExpanded;
  const defs = {
    info: {
      key: 'info',
      title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.28404d'),
      expanded: exp.info,
      fields: [
        {
          label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.5aa465'),
          value: d.equipment,
          required: pageMeta.equipmentRequired,
        },
        {
          label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.03f823'),
          value: d.faultPart,
        },
        { label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.5247e6'), value: d.discoverer },
        { label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.a483c6'), value: d.discoverTime },
        {
          label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.0351d9'),
          value: d.discoverPlace,
        },
        { label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.e22fae'), value: d.specialty },
        {
          label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.44e6a8'),
          value: d.expectedTime,
        },
        {
          label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.09b591'),
          value: d.symptom,
          block: true,
          audio: d.audioDuration
            ? { duration: d.audioDuration, url: d.audioUrl }
            : null,
          images: d.images || [],
        },
      ],
    },
    audit: {
      key: 'audit',
      title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.f2c43e'),
      expanded: exp.audit,
      fields: [
        {
          label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.822b8e'),
          value: d.processMethod,
          required: true,
          tip: true,
        },
        {
          label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.905dfb'),
          value: d.repairType,
        },
        { label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.e22fae'), value: d.auditSpecialty },
        { label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.d65956'), value: d.faultInfo },
        { label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.148a0a'), value: d.approver },
        {
          label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.d6d3e3'),
          value: d.techAdvice,
          block: true,
        },
      ],
    },
    process: {
      key: 'process',
      title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.889f9c'),
      expanded: exp.process,
      fields: [
        {
          label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.4710e3'),
          value: d.maintLeader,
          required: true,
        },
        { label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.08569d'), value: d.maintStaff },
        { label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.b64fd5'), value: d.processTime },
        {
          label: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.7df067'),
          value: d.processMeasure,
          block: true,
        },
      ],
    },
  };
  return pageMeta.sectionKeys.map(key => defs[key]);
}

/** 组装撤回入参：与 wx-test bugdetail.dialogOk 一致，整单提交并改流程字段 */
export function buildWithdrawParams(info) {
  const params = { ...info };
  params.status = 'XINJIAN';
  params.bugProcess = params.bugProcess ? { ...params.bugProcess } : {};
  params.bugProcess.businessOperate = 'CHEHUI';
  params.bugProcess.businessStatus = 'XINJIAN';
  return params;
}
