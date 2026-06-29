/** 培训考试档案：与  learning/archives 模块对齐的通用工具 */

import { $t } from '@/locale';

export const ARCHIVE_PAGE_SIZE = 15;

export function buildAndCondition(children = []) {
  return {
    property: null,
    value: null,
    type: null,
    operator: null,
    connect: 'AND',
    children,
  };
}

/** 列表/详情查询的基础条件：组织 + 未删除 */
export function buildOrgBaseChildren(orgId, extra = []) {
  return [
    {
      property: 'orgId',
      value: [orgId],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'isDelete',
      value: [false],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    ...extra,
  ];
}

export function buildListParams(orgId, pageNo, extraChildren = []) {
  return {
    page: {
      orders: [{ property: 'id', direction: 'DESC' }],
      page: pageNo,
      size: ARCHIVE_PAGE_SIZE,
    },
    condition: buildAndCondition(buildOrgBaseChildren(orgId, extraChildren)),
    addition: null,
  };
}

export function formatDate(ts) {
  if (ts == null || ts === '') return '';
  const n = Number(ts);
  if (!n) return '';
  const d = new Date(n);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}/${m}/${day}`;
}

export function formatDateRange(start, end) {
  const s = formatDate(start);
  const e = formatDate(end);
  if (s && e) return `${s} ~ ${e}`;
  return s || e || '--';
}

export function formatDateTime(ts) {
  if (ts == null || ts === '') return '--';
  const n = Number(ts);
  if (!n) return '--';
  const d = new Date(n);
  if (Number.isNaN(d.getTime())) return '--';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${y}/${m}/${day} ${h}:${min}:${s}`;
}

/** 考试用时：与旧版 Util.secondsToHourAndMinS 展示接近 */
export function formatExamDuration(startTime, endTime) {
  if (!startTime || !endTime) return "--''";
  const diffSec = Math.max(
    0,
    Math.floor((Number(endTime) - Number(startTime)) / 1000)
  );
  const m = Math.floor(diffSec / 60);
  const s = diffSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}''`;
}

export function calcRate(numerator, denominator) {
  if (!numerator || !denominator) return null;
  return Math.round((numerator / denominator) * 100);
}

export function formatRateText(rate) {
  return rate == null ? '--' : `${rate}%`;
}

// —— 档案列表：培训 / 考试任务 ——

export function mapTrainArchiveItem(item) {
  const total = item.countTrainee ?? 0;
  const done = item.completeTrainee ?? 0;
  let status = 'ended';
  if (item.taskStatusTemp === 'not_started') status = 'not_started';
  else if (item.taskStatusTemp === 'under_way') status = 'in_progress';

  return {
    id: item.id,
    title: item.taskName || '',
    status,
    dateRange: formatDateRange(item.courseStartDate, item.courseEndDate),
    totalPeople: total,
    donePeople: done,
    rate: calcRate(done, total),
  };
}

export function mapExamArchiveItem(item) {
  const total = item.totalNum ?? 0;
  const done = item.completionNum ?? 0;
  const qualified = item.qualifiedNum ?? 0;
  let status = 'ended';
  if (item.examStatus === 'not_started') status = 'not_started';
  else if (item.examStatus === 'in_progress') status = 'in_progress';

  return {
    id: item.id,
    title: item.examName || '',
    status,
    dateRange: formatDateRange(item.startTime, item.endTime),
    totalPeople: total,
    donePeople: done,
    avgScore: item.avgScore ?? '--',
    completionRate: calcRate(done, total),
    passRate: calcRate(qualified, total),
  };
}

export const ARCHIVE_STATUS_LABEL = {
  not_started: () => $t('trainingRecords.statusNotStarted'),
  in_progress: () => $t('trainingRecords.statusInProgress'),
  ended: () => $t('trainingRecords.statusEnded'),
};

// —— 培训详情：学员列表 ——

export const TRAINEE_TAB_STATUS = {
  done: ['completed'],
  undone: ['unlearned', 'learning'],
};

export function mapTraineeDetailRow(item) {
  let status = 'completed';
  if (item.traineeStatus === 'unlearned') status = 'not_started';
  else if (item.traineeStatus === 'learning') status = 'in_progress';

  return {
    id: item.id,
    department: item.deptName || '--',
    userName: item.traineeName || '--',
    traineeStatus: item.traineeStatus,
    status,
    timestamp: formatDateTime(item.lastModifiedDate),
  };
}

export const TRAINEE_STATUS_LABEL = {
  completed: () => $t('trainingRecords.traineeCompleted'),
  in_progress: () => $t('trainingRecords.traineeInProgress'),
  not_started: () => $t('trainingRecords.traineeNotStarted'),
};

// —— 考试详情：考生列表 ——

export const EXAM_DETAIL_TAB_STATUS = {
  qualified: ['qualified'],
  unqualified: ['unqualified'],
  to_be_marked: ['to_be_marked'],
  todo: ['uncommitted', 'in_progress'],
};

export function mapExamDetailRow(item) {
  let resultStatus = 'incomplete';
  if (item.examStatus === 'qualified') resultStatus = 'passed';
  else if (item.examStatus === 'to_be_marked') resultStatus = 'to_be_marked';
  else if (item.examStatus === 'unqualified') resultStatus = 'failed';
  else if (item.examStatus === 'uncommitted') resultStatus = 'not_participated';

  return {
    id: item.id,
    deptName: item.deptName || '',
    userName: item.examAccountName || '',
    examStatus: item.examStatus,
    resultStatus,
    timeSpent: formatExamDuration(item.examStartTime, item.examEndTime),
    score: item.myScore,
  };
}

export const EXAM_DETAIL_STATUS_LABEL = {
  passed: () => $t('trainingRecords.examPassed'),
  failed: () => $t('trainingRecords.examFailed'),
  to_be_marked: () => $t('trainingRecords.examToBeMarked'),
  not_participated: () => $t('trainingRecords.examNotParticipated'),
  incomplete: () => $t('trainingRecords.examIncomplete'),
};

/**
 * 分页列表加载（成功后 pageNo+1，与旧版 listtemplate 行为一致）
 */
export async function fetchArchivePage({
  request,
  orgId,
  pageNo,
  extraChildren,
  mapRow,
  isRefresh,
  list,
  noMore,
}) {
  if (isRefresh) {
    pageNo.value = 0;
    noMore.value = false;
    list.value = [];
  }
  if (noMore.value && !isRefresh) {
    return { ok: true, skipped: true };
  }

  const params = buildListParams(orgId, pageNo.value, extraChildren);
  const res = await request(params);
  if (res.status !== 'success') {
    throw new Error('request failed');
  }

  const rows = (res.data || []).map(mapRow);
  if (isRefresh || pageNo.value === 0) {
    list.value = rows;
  } else {
    list.value = [...list.value, ...rows];
  }

  const pageable = res.pageable || {};
  noMore.value = !!pageable.last || rows.length < ARCHIVE_PAGE_SIZE;
  if (!noMore.value) {
    pageNo.value++;
  }
  return { ok: true };
}
