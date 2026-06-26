/** 学习中心：与  learning/study 模块对齐 */

import { $t } from '@/locale';

export const LEARNING_PAGE_SIZE = 10;

const DEFAULT_COVER = '/static/image/mine/default-avatar.png';

const EXAM_STATUS_LABEL = {
  uncommitted: () => $t('learningCenter.examUncommitted'),
  in_progress: () => $t('learningCenter.planInProgress'),
  qualified: () => $t('learningCenter.examQualified'),
  unqualified: () => $t('learningCenter.examUnqualified'),
  to_be_marked: () => $t('learningCenter.examToBeMarked'),
};

const TRAINEE_STATUS_LABEL = {
  unlearned: () => $t('learningCenter.statusUnlearned'),
  learning: () => $t('learningCenter.statusLearning'),
  completed: () => $t('learningCenter.statusCompleted'),
};

export function formatDateTime(ts) {
  if (ts == null || ts === '') return '--';
  const n = Number(ts);
  const d = n ? new Date(n) : new Date(ts);
  if (Number.isNaN(d.getTime())) return '--';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${y}/${m}/${day} ${h}:${min}:${s}`;
}

export function resolveCover(item) {
  const att = item?.attachmentPackage?.attachments?.[0];
  if (att?.no) {
    // 封面由网关附件服务提供，暂无统一封装时使用默认图
    return DEFAULT_COVER;
  }
  return DEFAULT_COVER;
}

export function buildListBaseChildren(orgId) {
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
  ];
}

export function buildTrainListCondition(orgId, applied, keyword) {
  const children = [...buildListBaseChildren(orgId)];
  if (applied.planStatus?.length) {
    children.push({
      property: 'taskStatusTemp',
      value: [...applied.planStatus],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }
  if (applied.traineeStatus?.length) {
    children.push({
      property: 'traineeStatus',
      value: [...applied.traineeStatus],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }
  const k = String(keyword || '').trim();
  if (k) {
    children.push({
      property: 'trainCourseTask.taskName',
      value: [k],
      operator: 'LIKE',
      connect: 'SINGLE',
      children: null,
    });
  }
  return { connect: 'AND', children };
}

export function buildExamListCondition(orgId, applied, keyword) {
  const children = [...buildListBaseChildren(orgId)];
  if (applied.examTaskStatus?.length) {
    children.push({
      property: 'examTaskStatus',
      value: [...applied.examTaskStatus],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }
  if (applied.examStatus?.length) {
    children.push({
      property: 'examStatus',
      value: [...applied.examStatus],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }
  const k = String(keyword || '').trim();
  if (k) {
    children.push({
      property: 'trainExamTask.examName',
      value: [k],
      operator: 'LIKE',
      connect: 'SINGLE',
      children: null,
    });
  }
  return { connect: 'AND', children };
}

/** 培训卡片展示态 */
export function mapTrainListItem(item) {
  const now = Date.now();
  const start = Number(item.courseStartDate) || 0;
  const end = Number(item.courseEndDate) || 0;
  let status = 'completed';
  if (item.traineeStatus === 'unlearned') status = 'not_started';
  else if (item.traineeStatus === 'learning') status = 'in_progress';

  let ended = end > 0 && end < now;
  let actionText = $t('learningCenter.actionRetrain');
  let actionKind = 'retry';
  if (item.traineeStatus === 'unlearned') {
    actionText = $t('learningCenter.actionStartTrain');
    actionKind = 'start';
  } else if (item.traineeStatus === 'learning') {
    actionText = $t('learningCenter.actionContinueTrain');
    actionKind = 'continue';
  }
  if (start > now) {
    ended = false;
    actionText = $t('learningCenter.actionNotStarted');
    actionKind = 'ended';
  }
  if (end > 0 && end < now) {
    ended = true;
    actionText = $t('learningCenter.actionEnded');
    actionKind = 'ended';
  }

  return {
    id: item.id,
    raw: item,
    title: item.taskName || '',
    cover: resolveCover(item),
    status,
    statusLabel:
      (TRAINEE_STATUS_LABEL[item.traineeStatus]?.() || statusLabelUi(status)),
    startTime: formatDateTime(item.courseStartDate),
    endTime: formatDateTime(item.courseEndDate),
    ended,
    actionText,
    actionKind,
  };
}

function statusLabelUi(status) {
  const map = {
    not_started: () => $t('learningCenter.statusUnlearned'),
    in_progress: () => $t('learningCenter.statusLearning'),
    completed: () => $t('learningCenter.statusCompleted'),
  };
  return map[status]?.() || '';
}

/** 考试卡片展示态 */
export function mapExamListItem(item) {
  const now = Date.now();
  const start = Number(item.startTime) || 0;
  const end = Number(item.endTime) || 0;
  let canEnter = item.myExamCount < item.examCount && end > now;

  let status = 'in_progress';
  if (item.examStatus === 'uncommitted') status = 'not_started';
  else if (item.examStatus === 'qualified' || item.examStatus === 'unqualified')
    status = 'completed';

  let actionText = $t('learningCenter.actionRetakeExam');
  let actionKind = 'retry';
  if (item.examStatus === 'uncommitted') {
    actionText = $t('learningCenter.actionStartExam');
    actionKind = 'start';
  } else if (item.continueFlag || item.examStatus === 'in_progress') {
    actionText = $t('learningCenter.actionContinueExam');
    actionKind = 'continue';
  }
  if (!canEnter) actionText = '';
  if (start > now) {
    actionText = $t('learningCenter.actionNotStarted');
    actionKind = 'ended';
    canEnter = false;
  }
  if (end > 0 && end < now) {
    actionText = $t('learningCenter.actionEnded');
    actionKind = 'ended';
    canEnter = false;
  }

  return {
    id: item.id,
    examAccountId: item.examAccountId,
    taskId: item.taskId,
    title: item.examName || '',
    cover: resolveCover(item),
    status,
    statusLabel: EXAM_STATUS_LABEL[item.examStatus]?.() || '',
    startTime: formatDateTime(item.startTime),
    endTime: formatDateTime(item.endTime),
    durationMin: item.paperDuration,
    myExamCount: item.myExamCount ?? 0,
    examCount: item.examCount ?? 0,
    ended: end > 0 && end < now,
    canEnter,
    actionText,
    actionKind,
    raw: item,
  };
}

export async function fetchLearningPage({
  request,
  condition,
  pageNo,
  list,
  noMore,
  mapRow,
  isRefresh,
  onTotal,
}) {
  if (isRefresh) {
    pageNo.value = 0;
    noMore.value = false;
    list.value = [];
  }
  if (noMore.value && !isRefresh) return { ok: true, skipped: true };

  const res = await request({
    page: {
      orders: [{ direction: 'DESC', property: 'id' }],
      page: pageNo.value,
      size: LEARNING_PAGE_SIZE,
    },
    condition,
    addition: null,
  });
  if (res.status !== 'success') throw new Error('request failed');

  const rows = (res.data || []).map(mapRow);
  if (isRefresh || pageNo.value === 0) list.value = rows;
  else list.value = [...list.value, ...rows];

  const pageable = res.pageable || {};
  if (onTotal) onTotal(pageable.totalElements ?? 0);
  noMore.value = !!pageable.last || rows.length < LEARNING_PAGE_SIZE;
  if (!noMore.value) pageNo.value++;
  return { ok: true };
}

// —— 考试答卷 ——

function mapApiQuestionType(questionType) {
  if (questionType === 'MULTIPLE_CHOICE') return 'multiple';
  if (questionType === 'JUDGE_CHOICE' || questionType === 'JUDGE')
    return 'judge';
  return 'single';
}

/** 接口试卷 -> 答题页扁平题目 + 回写索引 */
export function flattenExamPaper(form) {
  const questions = [];
  const refs = [];
  (form.trainExamAccountQuestionClassList || []).forEach((cls, ci) => {
    (cls.trainExamAccountAnswerList || []).forEach((ans, ai) => {
      const q = ans.trainExamQuestion || {};
      const options = (q.answerList || []).map((a, idx) => ({
        key: String.fromCharCode(65 + idx),
        id: a.id,
        text: a.answer || '',
      }));
      questions.push({
        type: mapApiQuestionType(q.questionType),
        score: ans.questionScore ?? 0,
        title: q.questionContent || '',
        content: '',
        options,
        questionIndex: ans.questionIndex,
      });
      refs.push({ ci, ai });
    });
  });
  return { questions, refs };
}

export function readUiAnswer(ans, uiType, options) {
  if (uiType === 'multiple') {
    const ids = ans.answerIdList?.length
      ? ans.answerIdList
      : String(ans.answerId || '')
          .split(',')
          .filter(Boolean);
    return ids.map(id => options.find(o => o.id === id)?.key).filter(Boolean);
  }
  if (uiType === 'judge' || uiType === 'single') {
    const id = ans.answerId;
    const opt = options.find(o => o.id === id);
    if (uiType === 'judge') {
      if (opt?.text?.includes('错') || opt?.key === 'B') return 'F';
      if (opt) return 'T';
    }
    return opt?.key ?? null;
  }
  return ans.answerContent || null;
}

export function writeUiAnswer(ans, uiType, value, options) {
  if (uiType === 'multiple') {
    const keys = Array.isArray(value) ? value : [];
    ans.answerIdList = keys
      .map(k => options.find(o => o.key === k)?.id)
      .filter(Boolean);
    ans.answerId = ans.answerIdList.join(',');
    return;
  }
  if (uiType === 'judge' || uiType === 'single') {
    const key = value;
    const opt = options.find(o => o.key === key);
    ans.answerId = opt?.id ?? null;
    if (uiType === 'judge' && !opt) {
      ans.answerId = value === 'T' ? options[0]?.id : options[1]?.id;
    }
    return;
  }
  ans.answerContent = value;
}

export function syncAnswersToForm(form, refs, questions, userAnswers) {
  refs.forEach((ref, i) => {
    const ans =
      form.trainExamAccountQuestionClassList[ref.ci].trainExamAccountAnswerList[
        ref.ai
      ];
    writeUiAnswer(ans, questions[i].type, userAnswers[i], questions[i].options);
  });
  return form;
}

export function calcExamRemainSec(form, paperDurationMin) {
  const start = Number(form.examStartTime) || Date.now();
  const durationMs = (Number(paperDurationMin) || 0) * 60 * 1000;
  const remain = Math.floor((start + durationMs - Date.now()) / 1000);
  return Math.max(0, remain);
}
