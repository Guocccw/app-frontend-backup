/** 阅卷任务：与  learning/marking 模块对齐 */

import { $t } from '@/locale';

export const GRADING_PAGE_SIZE = 15;

/** 阅卷提交成功后，列表页 onShow 据此刷新待阅卷（对齐 Imom callback refresh） */
export const GRADING_TASK_LIST_REFRESH_KEY = 'gradingTaskListNeedRefresh';

const QUESTION_TYPE_LABEL = {
  SINGLE_CHOICE: () => $t('gradingTask.typeSingle'),
  MULTIPLE_CHOICE: () => $t('gradingTask.typeMultiple'),
  JUDGMENT: () => $t('gradingTask.typeJudgment'),
  FILL_BLANK: () => $t('gradingTask.typeFillBlank'),
  SHORT_ANSWER: () => $t('gradingTask.typeShortAnswer'),
  ESSAY: () => $t('gradingTask.typeEssay'),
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
  return `${y}-${m}-${day} ${h}:${min}:${s}`;
}

export function resolveDeptName(item) {
  if (item.personType === 'INTERNAL') return item.depName || '--';
  return item.suppName || item.depName || '--';
}

export function buildJudgeListCondition(orgId, judgeId, nameKeyword = '') {
  const children = [
    {
      property: 'orgId',
      value: [orgId],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
  ];
  if (judgeId) {
    children.push({
      property: 'judgeId',
      value: [judgeId],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
  }
  const k = String(nameKeyword || '').trim();
  if (k) {
    children.push({
      property: 'personName',
      value: [k],
      operator: 'LIKE',
      connect: 'SINGLE',
      children: null,
    });
  }
  return { connect: 'AND', children };
}

export function mapPendingTask(item) {
  return {
    id: item.id,
    examName: item.examName || '',
    name: item.personName || '',
    dept: resolveDeptName(item),
    submitTime: formatDateTime(item.submitDate),
    status: 'pending',
  };
}

export function mapGradedTask(item) {
  return {
    id: item.id,
    examName: item.examName || '',
    name: item.personName || '',
    dept: resolveDeptName(item),
    submitTime: formatDateTime(item.submitDate),
    judgeTime: formatDateTime(item.judgeDate),
    score: item.scoreResult,
    status: 'graded',
  };
}

export function questionTypeLabel(questionType) {
  return QUESTION_TYPE_LABEL[questionType]?.() || questionType || $t('gradingTask.typeDefault');
}

/** 接口答卷详情 -> 页面题目列表 */
export function mapPaperQuestions(form) {
  const list = form?.trainExamAccountAnswerList || [];
  return list.map((row, index) => {
    const q = row.trainExamQuestion || {};
    const standard = q.answerList?.length > 0 ? q.answerList[0].answer : '';
    return {
      id: row.id,
      order: index + 1,
      typeLabel: questionTypeLabel(q.questionType),
      content: q.questionContent || '',
      maxScore: Number(row.questionScore) || 0,
      studentAnswer: row.answerContent || '',
      standardAnswer: standard,
      myScore:
        row.myScore != null && row.myScore !== '' ? String(row.myScore) : '',
    };
  });
}

/** 提交前把页面得分写回 form */
export function applyScoresToForm(form, questions) {
  const answers = form?.trainExamAccountAnswerList || [];
  answers.forEach((row, i) => {
    const q = questions[i];
    if (!q) return;
    const raw = String(q.myScore ?? '').trim();
    row.myScore = raw === '' ? '' : Number(Number(raw).toFixed(2));
  });
  return form;
}

export function validateQuestionScore(myScore, maxScore) {
  const raw = String(myScore ?? '').trim();
  if (!raw) {
    return { ok: false, message: $t('gradingTask.scoreRequired') };
  }
  const n = Number.parseFloat(raw);
  if (!Number.isFinite(n)) {
    return { ok: false, message: $t('gradingTask.scoreInvalid') };
  }
  const max = Number(maxScore);
  const maxSafe = Number.isFinite(max) ? max : 0;
  if (n < 0 || n > maxSafe) {
    return {
      ok: false,
      message: $t('gradingTask.scoreRange', { min: 0, max: maxSafe }),
    };
  }
  return { ok: true, value: Number(n.toFixed(2)) };
}

/**
 * 阅卷列表分页（待阅卷 / 已阅卷共用）
 */
export async function fetchGradingPage({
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
  if (noMore.value && !isRefresh) {
    return { ok: true, skipped: true };
  }

  const res = await request({
    page: { page: pageNo.value, size: GRADING_PAGE_SIZE },
    condition,
    addition: null,
  });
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
  if (onTotal) onTotal(pageable.totalElements ?? 0);
  noMore.value = !!pageable.last || rows.length < GRADING_PAGE_SIZE;
  if (!noMore.value) {
    pageNo.value++;
  }
  return { ok: true };
}
