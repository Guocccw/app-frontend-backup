import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { resolveEquipmentMediaList } from './inspection-equipment-media.js';
import {
  formatAudioDuration,
  normalizeAttachmentRows,
  pickAttachmentUrls,
} from './inspection-detail-attachment.js';
import { resolveWaveformEntryKind } from './waveform-spectrum.js';

const WAVEFORM_ENTRY_LABEL_KEY = {
  wave: 'inspectionTask.waveformEntryWave',
  spectrum: 'inspectionTask.waveformEntrySpectrum',
  both: 'inspectionTask.waveformEntryBoth',
};

const PATROL_RESULT_LABEL = {
  NORMAL: 'common.normal',
  EXCEPTION: 'common.abnormal',
};

const APPROVE_STATUS_LABEL = {
  APPROVED: 'inspectionTask.detailApproveApproved',
  UNAUDITED: 'inspectionTask.detailApprovePending',
  PENDING: 'inspectionTask.detailApprovePending',
  REJECTED: 'inspectionTask.detailApproveRejected',
};

const PATROL_DECIDE_META = {
  NORMAL: {
    labelKey: 'common.normal',
    className: 'id-right--normal',
    showIcon: false,
  },
  LIGHT: {
    labelKey: 'common.abnormal',
    className: 'id-right--minor',
    showIcon: true,
  },
  SERIVAL: {
    labelKey: 'common.abnormal',
    className: 'id-right--abnormal',
    showIcon: false,
  },
};

const RUN_STATE_LABEL = {
  RUN: 'inspectionTask.detailRunStateRunning',
  STOP: 'inspectionTask.detailRunStateStopped',
  RUNNING: 'inspectionTask.detailRunStateRunning',
  STOPPED: 'inspectionTask.detailRunStateStopped',
};

export function unwrapApiData(res) {
  if (res?.data !== undefined && res?.data !== null) return res.data;
  return res;
}

/** 统一解析巡检任务列表接口返回（数组或分页壳） */
export function normalizePatrolTaskRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.list)) return payload.list;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

/**
 * 按计划 id 过滤任务；无匹配时回退全量，避免列表回填 planId 后详情被滤空
 * （对齐归档：eqt 项常无 planId，详情实际走 listTopatrolByEqt 全量待检）
 */
export function filterPatrolTasksByPlanId(tasks = [], planId) {
  if (
    planId === undefined ||
    planId === null ||
    planId === '' ||
    String(planId) === '-1'
  ) {
    return tasks;
  }
  const target = String(planId);
  const matched = tasks.filter(task => {
    const candidates = [
      task?.planId,
      task?.patrolPlanId,
      task?.eqtPatrolSchemeId,
      task?.patrolSchemeId,
      task?.eqtPatrolScheme?.id,
      task?.eqtPatrolScheme?.planId,
      task?.patrolScheme?.id,
    ];
    return candidates.some(id => id != null && String(id) === target);
  });
  return matched.length ? matched : tasks;
}

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (value == null || value === '') return [];
  return [value];
}

function resolveEntityId(entity) {
  if (entity == null || entity === '') return '';
  if (typeof entity !== 'object') return String(entity);
  return String(entity.id || entity.accountId || entity.userId || '').trim();
}

/**
 * 扫码巡检任务可见性（需求逻辑说明）：
 * 1）当前用户在计划巡检人 candidateAccount 中；或
 * 2）当前用户属于计划巡检班组 candidateTeam；或
 * 3）计划人与班组均为空时，用户组织与任务/设备组织一致。
 */
export function isPatrolTaskVisibleToUser(task, userContext = {}, equipment = {}) {
  if (!task) return false;
  const userId = String(
    userContext.accountId || userContext.userId || userContext.id || ''
  ).trim();
  const userOrgId = String(
    userContext.orgId || userContext.currentOrgId || ''
  ).trim();
  const userTeamIds = new Set(
    asArray(userContext.teams || userContext.teamIds)
      .map(item => resolveEntityId(item))
      .filter(Boolean)
  );

  const accounts = asArray(task.candidateAccount);
  const teams = asArray(task.candidateTeam);

  if (accounts.length > 0) {
    if (!userId) return false;
    return accounts.some(account => resolveEntityId(account) === userId);
  }

  if (teams.length > 0) {
    if (!userId && userTeamIds.size === 0) return false;
    return teams.some(team => {
      const teamId = resolveEntityId(team);
      if (teamId && userTeamIds.has(teamId)) {
        return true;
      }
      const members = asArray(
        team?.accountList || team?.accounts || team?.members
      );
      return members.some(member => {
        const account = member?.account || member;
        return resolveEntityId(account) === userId;
      });
    });
  }

  // 计划人、班组都为空：组织一致才可见
  const taskOrgId = String(
    task.orgId ||
      task.equipment?.orgId ||
      equipment?.orgId ||
      equipment?.orgUnitId ||
      ''
  ).trim();
  if (!userOrgId || !taskOrgId) {
    // 缺组织信息时不误杀（后端可能已过滤）
    return true;
  }
  return userOrgId === taskOrgId;
}

/** 过滤当前用户可见的待检任务 */
export function filterVisiblePatrolTasks(
  tasks = [],
  userContext = {},
  equipment = {}
) {
  return (Array.isArray(tasks) ? tasks : []).filter(task =>
    isPatrolTaskVisibleToUser(task, userContext, equipment)
  );
}

export function buildPatrolDetailQueryParams(options = {}) {
  const status = options.status || 'PATROLED';
  const params = {
    equipmentId: options.equipmentId || options.eqtId || '',
    patrolStatus: status,
  };

  const planId = options.planId;
  // -1 表示无计划分组，不作为查询条件传给后端
  if (
    planId !== undefined &&
    planId !== null &&
    planId !== '' &&
    String(planId) !== '-1'
  ) {
    params.planId = planId;
  }

  // 对齐归档 listPatrolByPlanAndEqt：仅当路由/列表筛选显式带入时间与账号时才过滤；
  // 勿默认近 24h，否则深链（无时间参数）会被滤空。
  if (status === 'PATROLED') {
    const start = normalizeOptionalTimestamp(options.actualEndTimeStart);
    const end = normalizeOptionalTimestamp(options.actualEndTimeEnd);
    if (start != null) params.actualEndTimeStart = start;
    if (end != null) params.actualEndTimeEnd = end;
    const accountIds = normalizeIdList(options.actualAccountIds);
    if (accountIds.length) params.actualAccountIds = accountIds;
  }

  if (status === 'LOSS') {
    const start = normalizeOptionalTimestamp(options.scheduleEndTimeStart);
    const end = normalizeOptionalTimestamp(options.scheduleEndTimeEnd);
    if (start != null) params.scheduleEndTimeStart = start;
    if (end != null) params.scheduleEndTimeEnd = end;
    const accountIds = normalizeIdList(options.lossAccountIds);
    if (accountIds.length) params.lossAccountIds = accountIds;
  }

  return params;
}

function normalizeOptionalTimestamp(value) {
  if (value === undefined || value === null || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function normalizeIdList(value) {
  if (Array.isArray(value)) {
    return value.map(id => String(id).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map(id => id.trim())
      .filter(Boolean);
  }
  return [];
}

export function formatPatrolDetailDateTime(value) {
  if (!value || Number(value) <= 0) return '--';
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return '--';
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function resolveRunStateLabel(raw, t) {
  if (!raw) return t('common.unknown');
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
  // 隐患照片最多 3 张，与归档 imageLimit=3 一致
  const photoUrls = pickAttachmentUrls(item?.patrolItemPic).slice(0, 3);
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
  // 有 vibra/波形数据时展示蓝色文案入口；文案按载荷区分「波形」「频谱」「波形频谱」
  const waveformEntryKind = resolveWaveformEntryKind(item?.vibra);
  const showWaveformAction = !!waveformEntryKind;
  const waveformEntryLabel = waveformEntryKind
    ? t(WAVEFORM_ENTRY_LABEL_KEY[waveformEntryKind])
    : '';

  return {
    id: item?.id,
    // 部位字段供详情页分组标题使用（如皮带机、主减速机）
    position: String(item?.position || '').trim(),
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
    waveformEntryLabel,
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
          'common.unknown'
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
    return t('inspectionTask.detailWarnInTransit');
  }
  const days = warnInfo.dayInterval || 7;
  return t('inspectionTask.detailWarnRecentHazard', { days });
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
      APPROVE_STATUS_LABEL[approveKey] || 'common.unknown'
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
    return interpolateI18nMessage(t, 'inspectionTask.detailSubmitPartialSuccess', {
      okNum,
      failNum,
    });
  }
  return interpolateI18nMessage(t, 'inspectionTask.detailSubmitAllFailed', {
    failNum,
  });
}

