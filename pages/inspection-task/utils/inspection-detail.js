import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { getLastDayRange } from './inspection-task-list.js';
import { resolveEquipmentMediaList } from './inspection-equipment-media.js';
import {
  formatAudioDuration,
  normalizeAttachmentRows,
  pickAttachmentUrls,
} from './inspection-detail-attachment.js';

const PATROL_RESULT_LABEL = {
  NORMAL: 'inspectionTask.detail.resultNormal',
  EXCEPTION: 'inspectionTask.detail.resultException',
};

const APPROVE_STATUS_LABEL = {
  APPROVED: 'inspectionTask.detail.approveApproved',
  UNAUDITED: 'inspectionTask.detail.approvePending',
  PENDING: 'inspectionTask.detail.approvePending',
  REJECTED: 'inspectionTask.detail.approveRejected',
};

const PATROL_DECIDE_META = {
  NORMAL: {
    labelKey: 'inspectionTask.detail.decideNormal',
    className: 'id-right--normal',
    showIcon: false,
  },
  LIGHT: {
    labelKey: 'inspectionTask.detail.decideAbnormal',
    className: 'id-right--minor',
    showIcon: true,
  },
  SERIVAL: {
    labelKey: 'inspectionTask.detail.decideAbnormal',
    className: 'id-right--abnormal',
    showIcon: false,
  },
};

const RUN_STATE_LABEL = {
  RUN: 'inspectionTask.detail.runStateRunning',
  STOP: 'inspectionTask.detail.runStateStopped',
  RUNNING: 'inspectionTask.detail.runStateRunning',
  STOPPED: 'inspectionTask.detail.runStateStopped',
};

export function unwrapApiData(res) {
  if (res?.data !== undefined && res?.data !== null) return res.data;
  return res;
}

export function buildPatrolDetailQueryParams(options = {}) {
  const status = options.status || 'PATROLED';
  const params = {
    equipmentId: options.equipmentId || options.eqtId || '',
    patrolStatus: status,
  };

  if (options.planId !== undefined && options.planId !== '') {
    params.planId = options.planId;
  }

  if (status === 'PATROLED') {
    const range = getLastDayRange();
    params.actualEndTimeStart = options.actualEndTimeStart ?? range.start;
    params.actualEndTimeEnd = options.actualEndTimeEnd ?? range.end;
  }

  if (status === 'LOSS') {
    const range = getLastDayRange();
    params.scheduleEndTimeStart = options.scheduleEndTimeStart ?? range.start;
    params.scheduleEndTimeEnd = options.scheduleEndTimeEnd ?? range.end;
  }

  return params;
}

export function formatPatrolDetailDateTime(value) {
  if (!value || Number(value) <= 0) return '--';
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return '--';
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function resolveRunStateLabel(raw, t) {
  if (!raw) return t('inspectionTask.detail.runStateUnknown');
  const key = String(raw).toUpperCase();
  const labelKey = RUN_STATE_LABEL[key];
  if (labelKey) return t(labelKey);
  return String(raw);
}

function resolveRunStateClass(raw) {
  const value = String(raw || '').toUpperCase();
  if (['RUN', 'RUNNING', '运行'].includes(value)) return 'running';
  if (['STOP', 'STOPPED', '停止'].includes(value)) return 'stopped';
  return 'unknown';
}

export function normalizeEquipmentView(equipment, runStateRaw, t) {
  const model = equipment?.equipmentModel || {};
  const photoAttachments = equipment?.photo?.attachments || [];
  const photoNo = photoAttachments[0]?.no || '';
  const photoUrl =
    photoAttachments[0]?.url ||
    photoAttachments[0]?.path ||
    buildOssDownloadUrl(photoNo);
  const mediaList = resolveEquipmentMediaList(equipment);
  const hasMedia = mediaList.length > 0;

  const code = equipment?.code || '';
  const name = equipment?.name || '';
  const areaName =
    equipment?.areaName ||
    equipment?.area?.name ||
    equipment?.processSectionName ||
    equipment?.processSection?.name ||
    '';

  return {
    id: equipment?.id || '',
    code,
    name,
    areaName,
    title: areaName || name || code || '--',
    navTitle: areaName || name || code || '--',
    displayTitle: code && name ? `${code} ${name}` : name || code || '--',
    equipmentTitle: code && name ? `${code} ${name}` : name || code || '--',
    modelText: model.code || model.name || model.spec || '--',
    photoUrl: hasMedia ? mediaList[0].url : photoUrl || '',
    mediaList,
    hasMedia,
    runStateText: resolveRunStateLabel(runStateRaw, t),
    runStateClass: resolveRunStateClass(runStateRaw),
  };
}

/** 测振类巡检项（归档 valueMethod 拼写为 VIRBRATION） */
export function isVibrationPatrolItem(patrolItem = {}) {
  return String(patrolItem?.valueMethod || '').toUpperCase() === 'VIRBRATION';
}

/** 振动采集类型对应 Y 轴单位，与波形频谱页展示一致 */
export function resolveVibrationUnitLabel(patrolItem = {}) {
  const type = String(patrolItem?.vibrationType || '').toUpperCase();
  if (type === 'SPEED') return 'mm/s';
  if (type === 'DISPLACEMENT') return 'μm';
  if (patrolItem?.unit?.name) return patrolItem.unit.name;
  return 'm/s²';
}

function resolveItemRightView(item, decideMeta, t) {
  if (decideMeta) {
    return {
      rightText: t(decideMeta.labelKey),
      rightClass: decideMeta.className,
    };
  }

  const valueText =
    item?.patrolValue === null || item?.patrolValue === undefined
      ? ''
      : String(item.patrolValue);

  if (valueText) {
    return {
      rightText: valueText,
      rightClass: 'id-right--value',
    };
  }

  const unitName = item?.patrolItem?.unit?.name || '';
  if (unitName) {
    return {
      rightText: unitName,
      rightClass: 'id-right--placeholder',
    };
  }

  return { rightText: '', rightClass: '' };
}

function normalizePatrolItem(item, t) {
  const patrolItem = item?.patrolItem || {};
  const unitName = patrolItem?.unit?.name || '';
  const decide = String(item?.patrolDecide || '').toUpperCase();
  const decideMeta = PATROL_DECIDE_META[decide] || null;
  const showAbnormalPanel =
    decide && decide !== 'NORMAL' && decideMeta !== null;
  const photoUrls = pickAttachmentUrls(item?.patrolItemPic);
  const audioList = normalizeAttachmentRows(item?.patrolItemAudio).map(
    audio => ({
      ...audio,
      durationText: formatAudioDuration(audio.duration),
    })
  );
  const treatDesc = item?.treatDesc || '';
  const hasHazardContent =
    !!treatDesc || photoUrls.length > 0 || audioList.length > 0;
  const rightView = resolveItemRightView(item, decideMeta, t);
  const isVibration = isVibrationPatrolItem(patrolItem);
  const hasVibra = item?.vibra != null;
  // 归档：测振类巡检项展示波形入口；vibra 仅控制图标可用态，点击仍尝试拉 getVibra
  const showWaveformAction = isVibration;
  const waveformEnabled = hasVibra;

  return {
    id: item?.id,
    itemName: patrolItem?.name || '--',
    title: [item?.position, patrolItem?.name].filter(Boolean).join(' '),
    guide: item?.guide || patrolItem?.guide || '',
    unitName,
    valueText:
      item?.patrolValue === null || item?.patrolValue === undefined
        ? ''
        : String(item.patrolValue),
    decide,
    decideLabel: decideMeta ? t(decideMeta.labelKey) : '',
    decideClass: decideMeta?.className || '',
    rightText: rightView.rightText,
    rightClass: rightView.rightClass,
    showDecideIcon: !!decideMeta?.showIcon,
    showAbnormalPanel,
    treatDesc,
    hasHazardContent,
    isTreatedOnSite: item?.submitStatus === 'TREATED',
    photoUrls,
    audioList,
    bugReportId: item?.bugReportId || '',
    bugReportCode: item?.bugReportCode || '',
    showWaveformAction,
    waveformEnabled,
    vibrationUnitLabel: resolveVibrationUnitLabel(patrolItem),
  };
}

export function normalizePatrolTask(task, t) {
  const equipment = task?.equipment || {};
  const actualAccount = task?.actualAccount || {};
  const resultKey = String(task?.patrolResult || '').toUpperCase();
  const approveKey = String(task?.approveStatus || '').toUpperCase();

  return {
    id: task?.id,
    patrolSchemeName:
      task?.patrolSchemeName || task?.eqtPatrolScheme?.name || '--',
    patrolStatus: task?.patrolStatus || '',
    summary: {
      resultText: t(
        PATROL_RESULT_LABEL[resultKey] || PATROL_RESULT_LABEL.NORMAL
      ),
      resultClass:
        resultKey === 'EXCEPTION' ? 'id-summary--danger' : 'id-summary--normal',
      approveText: t(
        APPROVE_STATUS_LABEL[approveKey] ||
          'inspectionTask.detail.approveUnknown'
      ),
      inspector:
        actualAccount.personName ||
        actualAccount.name ||
        task?.actualAccountStr ||
        '--',
      inspectTime: formatPatrolDetailDateTime(task?.actualEndTime),
    },
    items: (task?.taskItemList || []).map(item => normalizePatrolItem(item, t)),
    raw: task,
  };
}

export function normalizePatrolTaskList(tasks, t) {
  if (!Array.isArray(tasks)) return [];
  return tasks.map(task => normalizePatrolTask(task, t));
}

export function pickSummaryFromTasks(tasks) {
  if (!Array.isArray(tasks) || !tasks.length) return null;
  return tasks[tasks.length - 1]?.summary || null;
}

export function buildWarningMessage(warnInfo, t) {
  if (!warnInfo?.bugReportViewTypeEnum) return '';
  if (warnInfo.bugReportViewTypeEnum === 'INTRANSIT') {
    return t('inspectionTask.detail.warnInTransit');
  }
  const days = warnInfo.dayInterval || 7;
  return t('inspectionTask.detail.warnRecentHazard', { days });
}

export function normalizeWarningPopupData(data = {}) {
  return {
    bugReports: (data.bugReportDTOList || []).map(row => ({
      id: row.id,
      code: row.code || '--',
      description: row.description || '--',
    })),
    repairTasks: (data.taskDTOList || []).map(row => ({
      id: row.id,
      code: row.code || '--',
      description: row.maintDesc || row.description || '--',
    })),
  };
}

export function isReadOnlyPatrolStatus(status) {
  const value = String(status || '').toUpperCase();
  return value === 'PATROLED' || value === 'LOSS';
}

export function isLossPatrolStatus(status) {
  return String(status || '').toUpperCase() === 'LOSS';
}

export function isPendingPatrolStatus(status) {
  return String(status || '').toUpperCase() === 'TOPATROL';
}

function resolveAccountDisplayName(account, strFallback = '') {
  if (account?.personName) return account.personName;
  if (account?.name) return account.name;
  if (strFallback) return strFallback;
  return '--';
}

function resolveCandidateInspector(task = {}) {
  if (task.candidateAccountStr) return task.candidateAccountStr;

  const accounts = Array.isArray(task.candidateAccount)
    ? task.candidateAccount
    : task.candidateAccount
      ? [task.candidateAccount]
      : [];

  const names = accounts
    .map(item => item?.personName || item?.name || '')
    .filter(Boolean);

  if (names.length) return names.join('、');

  return resolveAccountDisplayName(task.actualAccount, task.actualAccountStr);
}

export function normalizeLossSummary(task, t) {
  const resultKey = String(task?.patrolResult || '').toUpperCase();
  const approveKey = String(task?.approveStatus || '').toUpperCase();

  return {
    resultText: t(PATROL_RESULT_LABEL[resultKey] || PATROL_RESULT_LABEL.NORMAL),
    resultClass:
      resultKey === 'EXCEPTION' ? 'id-summary--danger' : 'id-summary--normal',
    approveText: t(
      APPROVE_STATUS_LABEL[approveKey] || 'inspectionTask.detail.approveUnknown'
    ),
    inspector: resolveCandidateInspector(task),
    lossExplainer: resolveAccountDisplayName(task?.lossAccount),
    scheduleStartTime: formatPatrolDetailDateTime(task?.scheduleStartTime),
    scheduleEndTime: formatPatrolDetailDateTime(task?.scheduleEndTime),
    lossDesc: task?.lossDesc || '--',
  };
}

export function pickLossSummaryFromTasks(tasks, t) {
  if (!Array.isArray(tasks) || !tasks.length) return null;
  const task = tasks[tasks.length - 1]?.raw || tasks[tasks.length - 1];
  if (!task) return null;
  return normalizeLossSummary(task, t);
}

/** App 端部分场景 vue-i18n 占位符未替换时，兜底手动插值 */
export function interpolateI18nMessage(t, key, params = {}) {
  let text = t(key, params);
  Object.entries(params).forEach(([name, value]) => {
    text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), String(value ?? ''));
  });
  return text;
}

export function formatInspectionSubmitToast(t, { okNum = 0, failNum = 0 }) {
  if (okNum > 0) {
    return interpolateI18nMessage(t, 'inspectionTask.detail.submitPartialSuccess', {
      okNum,
      failNum,
    });
  }
  return interpolateI18nMessage(t, 'inspectionTask.detail.submitAllFailed', {
    failNum,
  });
}

