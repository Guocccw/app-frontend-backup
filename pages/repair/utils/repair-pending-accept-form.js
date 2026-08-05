
import { $t } from '@/locale';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { mapRiskListFromDetail } from './risk-control-nav.js';
import {
  ENTRUST_TYPE_LABEL,
  MAJOR_LABEL,
} from './repair-pending-exec-constants.js';
import { formatDisplayDatetime } from './repair-list-format.js';

/** 避免与 repair-pending-exec-form 循环依赖，本地实现标签映射 */
export const formatEquipmentLabel = equipment => {
  if (!equipment) {
    return '';
  }
  const code = equipment.code || '';
  const name = equipment.name || '';
  if (code && name) {
    return `【${code}】${name}`;
  }
  return code || name || '';
};

export const getInOutLabel = value => ENTRUST_TYPE_LABEL[value] || '';

export const getMajorLabel = value => {
  if (!value) {
    return $t('repair.repairTaskSpecialtyAny');
  }
  return MAJOR_LABEL[value] || value;
};

export { formatDisplayDatetime };

/**
 * 从工单详情解析关联隐患：兼容仅有 id、或缺 code 的嵌套对象
 * @param {object|null} data 工单详情
 * @param {{ id?: string, label?: string }|null} fallback 列表跳转透传等兜底
 * @returns {{ id: string, label: string }}
 */
export function resolveTaskBugReport(data, fallback = null) {
  const fromFallback = () => {
    const id = fallback?.id ? String(fallback.id) : '';
    const label = fallback?.label ? String(fallback.label) : '';
    return { id, label };
  };

  if (!data) {
    return fromFallback();
  }
  const bug = data.bugReport || data.bug || null;
  if (!bug) {
    const fk = data.bugReportId || data.bugId || '';
    if (fk) {
      return {
        id: String(fk),
        label: fallback?.label ? String(fallback.label) : '',
      };
    }
    return fromFallback();
  }
  if (typeof bug === 'string' || typeof bug === 'number') {
    return {
      id: String(bug),
      label: fallback?.label ? String(fallback.label) : '',
    };
  }
  const id = bug.id || bug.bugReportId || '';
  // 列表 DTO AppBugReportForRepair 常无 code，仅有 id/description/status
  const label =
    bug.code ||
    bug.exceptionFaultCode ||
    bug.faultCode ||
    bug.name ||
    fallback?.label ||
    '';
  if (id || label) {
    return {
      id: id ? String(id) : fallback?.id ? String(fallback.id) : '',
      label: label ? String(label) : '',
    };
  }
  return fromFallback();
}

export function createEmptyAcceptForm() {
  return {
    bugReportId: '',
    bugReportLabel: '',
    equipmentLabel: '',
    maintDesc: '',
    inOutLabel: '',
    serviceDeptLabel: '',
    specialtyLabel: '',
    maintLeaderLabel: '',
    maintainerLabel: '',
    safetyLeaderLabel: '',
    cooperateStaff: '',
    delayDescription: '',
    planStartTime: '',
    planEndTime: '',
    completeDesc: '',
    acceptDesc: '',
    /** 验收结论：QUALIFIED / UNQUALIFIED，弹框选择后写入 */
    checkConclusion: 'QUALIFIED',
    acceptImages: [],
    audioPath: '',
    audioDuration: '',
  };
}

/** 解析完工附件：图片与语音 */
export function parseCompletionAttachments(pkg) {
  const images = [];
  let audioUrl = '';
  let audioDuration = '';
  let audioAttachment = null;
  for (const att of pkg?.attachments || []) {
    const url = buildOssDownloadUrl(att?.no || att?.url);
    if (!url) {
      continue;
    }
    const type = String(att?.type || '').toLowerCase();
    if (type === 'picture' || type === 'image') {
      images.push(url);
    } else if (!audioUrl && (type === 'audio' || type === 'video')) {
      audioUrl = url;
      audioAttachment = {
        id: att?.id ?? null,
        name: att?.name || att?.fileName || '',
        no: att?.no || att?.url || '',
        type: 'audio',
        size: att?.size || att?.fileSize || 0,
        status: att?.status || 'success',
      };
      const sec = Number(att?.duration ?? att?.fileDuration);
      if (!Number.isNaN(sec) && sec > 0) {
        audioAttachment.duration = sec;
        audioAttachment.fileDuration = sec;
        const pad = n => String(n).padStart(2, '0');
        audioDuration =
          sec >= 60 ? `${Math.floor(sec / 60)}'${pad(sec % 60)}` : `${sec}"`;
      }
    }
  }
  return { images, audioUrl, audioDuration, audioAttachment };
}

export const formatWorkHour = value => {
  if (value == null || value === '') {
    return '—';
  }
  const text = String(value);
  return text.endsWith('h') ? text : `${text}h`;
};

/** 已执行状态优先展示实际开始/结束时间，无则回退计划时间 */
export const resolveTimeDisplay = (
  data,
  startKey,
  endKey,
  scheduleStartKey,
  scheduleEndKey
) => {
  const start = data[startKey] || data[scheduleStartKey];
  const end = data[endKey] || data[scheduleEndKey];
  return {
    start: formatDisplayDatetime(start),
    end: formatDisplayDatetime(end),
  };
};

/**
 * 将详情接口数据映射为待验收页表单状态
 * @param {object|null} data
 * @param {{ id?: string, label?: string }|null} bugFallback 路由/列表透传兜底
 */
export function mapDetailToAcceptState(data, bugFallback = null) {
  if (!data) {
    return {
      form: createEmptyAcceptForm(),
      maintItems: [],
      manHourList: [],
      riskList: [],
      completionImages: [],
      completionAudioUrl: '',
      completionAudioDuration: '',
    };
  }

  const form = createEmptyAcceptForm();
  const equipment = data.equipment || null;
  // 对齐旧版 disBugCode：待验收/已执行详情展示关联隐患单号
  const bugRef = resolveTaskBugReport(data, bugFallback);
  form.bugReportId = bugRef.id;
  form.bugReportLabel = bugRef.label;
  form.equipmentLabel = formatEquipmentLabel(equipment);
  form.maintDesc = data.maintDesc || '';

  const riskList = mapRiskListFromDetail(data);

  form.inOutLabel = getInOutLabel(data.entrustType);
  if (data.department?.name) {
    form.serviceDeptLabel = data.department.name;
  } else if (data.supplier?.name) {
    form.serviceDeptLabel = data.supplier.name;
  }
  form.specialtyLabel = getMajorLabel(data.major);

  form.maintLeaderLabel =
    data.leadingAccount?.personName || data.leaderAccount?.personName || '';
  const accountNames = (data.accountList || [])
    .map(row => row.personName)
    .filter(Boolean);
  form.maintainerLabel = accountNames.join(',') || data.accountNames || '';

  form.safetyLeaderLabel =
    data.headOfSecurityAccount?.personName ||
    data.headOfSecurityAccount?.name ||
    '';
  form.cooperateStaff = data.cooperateWithStaff || '';
  form.delayDescription = data.delayDescription || '';

  const times = resolveTimeDisplay(
    data,
    'maintTaskStartDate',
    'maintTaskEndDate',
    'scheduleStartDate',
    'scheduleEndDate'
  );
  form.planStartTime = times.start;
  form.planEndTime = times.end;

  form.completeDesc = data.completeDesc || '';
  form.acceptDesc = '';
  form.checkConclusion = 'QUALIFIED';
  form.acceptImages = [];

  const completionAtt = parseCompletionAttachments(data.attachmentPackage);

  const maintItems = (data.taskItemList || []).map((row, index) => ({
    localKey: row.id || `detail-${index}`,
    itemName: row.itemName || row.name || '',
    qaStandard: row.qaStandard || '',
    workerCount:
      row.workerCount != null && row.workerCount !== ''
        ? String(row.workerCount)
        : '',
    workHour:
      row.workHour != null && row.workHour !== '' ? String(row.workHour) : '',
    taskMaterialList: (row.taskMaterialList || []).map((mat, matIndex) => ({
      localKey: mat.id || `mat-${index}-${matIndex}`,
      materialName: mat.materialName || mat.name || mat.material?.name || '',
      realUsage:
        mat.realUsage != null && mat.realUsage !== ''
          ? String(mat.realUsage)
          : '',
    })),
  }));

  const manHourList = (data.manHourList || []).map((row, index) => ({
    localKey: row.id || `mh-${index}`,
    manHour:
      row.manHour != null && row.manHour !== '' ? String(row.manHour) : '',
    personName: row.repair?.personName || row.personName || '',
  }));

  return {
    form,
    maintItems,
    manHourList,
    riskList,
    completionImages: completionAtt.images,
    completionAudioUrl: completionAtt.audioUrl,
    completionAudioDuration: completionAtt.audioDuration,
  };
}

/** 提交审核前校验：验收说明必填 */
export function validateAcceptForm(form) {
  if (!String(form.acceptDesc || '').trim()) {
    showNoticeModal({
      title: $t('repair.repairPendingAcceptValidateDesc'),
      icon: 'none',
    });
    return false;
  }
  return true;
}

/** 合并验收表单到详情实体，供后续工作流/验收接口使用 */
export function buildAcceptSubmitPayload(taskDetail, form, attachmentPackage) {
  const base = taskDetail ? { ...taskDetail } : {};
  base.checkSuggestion = String(form.acceptDesc || '').trim();
  base.checkConclusion = form.checkConclusion || 'QUALIFIED';
  base.acceptanceAttachmentPackage = attachmentPackage || {
    id: base.acceptanceAttachmentPackage?.id ?? null,
    orgId: base.orgId || null,
    attachments: [],
  };
  return base;
}

