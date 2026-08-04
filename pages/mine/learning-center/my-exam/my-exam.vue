<template>
  <view class="page">
    <view class="nav-wrap">
      <custom-nav-bar :title="navTitle" :show-back="true" bg-color="#ffffff" :blur="false" @back="onNavBack" />
    </view>

    <view v-if="paperLoading" class="paper-loading">
      <text class="paper-loading-text">{{ $t('learningCenter.paperLoading') }}</text>
    </view>

    <view v-else-if="phase === 'exam'" class="exam-body">
      <view class="timer-bar">
        <uni-icons type="clock" size="18" color="#FAAD14" />
        <text class="timer-bar-text">{{ countdownLine }}</text>
      </view>

      <scroll-view class="scroll" scroll-y :show-scrollbar="false">
        <view v-if="currentQuestion" class="q-block">
          <view class="q-meta-row">
            <view class="q-num-group">
              <text class="q-num-main">{{ currentIndex + 1 }}</text>
              <text class="q-num-slash">/{{ questions.length }}</text>
            </view>
            <view class="badge-unanswered">
              <text class="badge-unanswered-text">{{ $t('learningCenter.unansweredBadge', { count: unansweredCount }) }}</text>
            </view>
          </view>

          <view class="q-head">
            <text class="q-type">{{ typeLabel(currentQuestion.type) }}</text>
            <text class="q-title">{{ currentQuestion.title }}</text>
            <text class="q-score">{{ $t('learningCenter.questionScore', { score: currentQuestion.score }) }}</text>
          </view>

          <text v-if="currentQuestion.content" class="q-content">{{ currentQuestion.content }}</text>

          <video v-if="currentQuestion.mediaType === 'video' && currentQuestion.mediaUrl" class="q-media"
            :src="currentQuestion.mediaUrl" controls object-fit="contain" />
          <image v-else-if="currentQuestion.mediaType === 'image' && currentQuestion.mediaUrl"
            class="q-media q-media--img" :src="currentQuestion.mediaUrl" mode="widthFix" />

          <view class="options">
            <template v-if="currentQuestion.type === 'judge'">
              <view v-for="opt in judgeOptions" :key="opt.value" class="opt-row"
                :class="{ 'opt-row--on': answerAt(currentIndex) === opt.value }" hover-class="opt-row--hover"
                @tap="setJudge(currentIndex, opt.value)">
                <view class="opt-indicator-wrap">
                  <view v-if="answerAt(currentIndex) === opt.value" class="opt-radio-fill">
                    <view class="opt-tick" />
                  </view>
                  <view v-else class="opt-radio-ring" />
                </view>
                <text class="opt-text">{{ opt.label }}</text>
              </view>
            </template>

            <template v-else>
              <view v-for="opt in currentQuestion.options" :key="opt.key" class="opt-row"
                :class="{ 'opt-row--on': isOptionSelected(currentIndex, opt.key) }" hover-class="opt-row--hover"
                @tap="onOptionTap(currentIndex, opt.key)">
                <view class="opt-indicator-wrap">
                  <view v-if="currentQuestion.type === 'multiple' && isOptionSelected(currentIndex, opt.key)"
                    class="opt-box-fill">
                    <view class="opt-tick" />
                  </view>
                  <view v-else-if="currentQuestion.type === 'multiple'" class="opt-box-ring" />
                  <view v-else-if="isOptionSelected(currentIndex, opt.key)" class="opt-radio-fill">
                    <view class="opt-tick" />
                  </view>
                  <view v-else class="opt-radio-ring" />
                </view>
                <image v-if="opt.image" class="opt-thumb" :src="opt.image" mode="aspectFill" />
                <text class="opt-text">{{ opt.key }}. {{ opt.text }}</text>
              </view>
            </template>
          </view>
        </view>
        <view class="scroll-bottom-space" />
      </scroll-view>

      <view class="exam-footer-dock">
        <view v-if="!isLastQuestion" class="submit-float">
          <text class="link-submit" @tap="onTapSubmit">{{ $t('learningCenter.submitPaper') }}</text>
        </view>
        <view class="footer">
          <view class="btn-prev" :class="{ 'btn-prev--disabled': currentIndex <= 0 }" hover-class="btn-prev--active"
            @tap="prev">
            <text class="btn-prev-text">{{ $t('learningCenter.prevQuestion') }}</text>
          </view>
          <view class="btn-next" :class="{ 'btn-next--disabled': isNextNavDisabled }" hover-class="btn-next--active"
            @tap="onFooterPrimary">
            <text class="btn-next-text">{{ footerPrimaryLabel }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 交卷确认：与页面风格统一，并展示题量与剩余时间（替代系统弹框默认图标/样式） -->
    <view v-if="phase === 'exam' && submitConfirmMode" class="submit-modal-mask" @tap="closeSubmitConfirmModal">
      <view class="submit-modal" @tap.stop>
        <view class="submit-modal-icon-wrap" :class="submitConfirmMode === 'ready' ? 'submit-modal-icon-wrap--ready' : 'submit-modal-icon-wrap--warn'
          ">
          <text v-if="submitConfirmMode === 'unanswered'" class="submit-modal-exclaim">!</text>
          <text v-else class="submit-modal-check">✓</text>
        </view>
        <text class="submit-modal-msg">{{ submitConfirmMainText }}</text>
        <text class="submit-modal-sub">{{ submitConfirmSubText }}</text>
        <view class="submit-modal-actions">
          <view class="submit-modal-btn submit-modal-btn--outline" hover-class="submit-modal-btn--active"
            @tap="closeSubmitConfirmModal">
            <text class="submit-modal-btn-outline-text">{{ $t('learningCenter.continueAnswer') }}</text>
          </view>
          <view v-if="submitConfirmMode === 'unanswered'" class="submit-modal-btn submit-modal-btn--danger"
            hover-class="submit-modal-btn--active" @tap="confirmSubmitConfirmModal">
            <text class="submit-modal-btn-danger-text">{{ $t('learningCenter.submitAnyway') }}</text>
          </view>
          <view v-else class="submit-modal-btn submit-modal-btn--primary" hover-class="submit-modal-btn--active"
            @tap="confirmSubmitConfirmModal">
            <text class="submit-modal-btn-primary-text">{{ $t('learningCenter.submitPaper') }}</text>
          </view>
        </view>
      </view>
    </view>

    <view v-if="phase === 'summary'" class="summary-body">
      <scroll-view class="scroll" scroll-y :show-scrollbar="false">
        <view class="sum-legend">
          <view class="sum-legend-item">
            <view class="sum-legend-dot sum-legend-dot--done" />
            <text class="sum-legend-text">{{ $t('learningCenter.answeredLegend') }}</text>
          </view>
          <view class="sum-legend-item">
            <view class="sum-legend-dot sum-legend-dot--todo" />
            <text class="sum-legend-text">{{ $t('learningCenter.unansweredLegend') }}</text>
          </view>
        </view>
        <view v-for="grp in summaryGroups" :key="grp.type" class="sum-section">
          <view class="sum-section-head">
            <text class="sum-type-title">{{ grp.typeTitle }}</text>
            <text class="sum-type-sub">{{ $t('learningCenter.questionCountInType', { count: grp.items.length }) }}</text>
          </view>
          <view class="sum-grid">
            <view v-for="item in grp.items" :key="item.index" class="sum-cell"
              :class="item.answered ? 'sum-cell--ok' : 'sum-cell--miss'" hover-class="sum-cell--hover"
              @tap="jumpToQuestion(item.index)">
              <text class="sum-cell-num">{{ item.displayNum }}</text>
            </view>
          </view>
        </view>
        <view class="scroll-bottom-space" />
      </scroll-view>
      <view class="summary-footer">
        <view class="btn-back" hover-class="btn-back--active" @tap="backToExam">
          <text class="btn-back-text">{{ $t('learningCenter.back') }}</text>
        </view>
      </view>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { ref, computed, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import {
  flattenExamPaper,
  readUiAnswer,
  syncAnswersToForm,
  calcExamRemainSec,
} from '@/utils/learning-center.js';

const { t } = useI18n();

const phase = ref('exam');
const examTitle = ref(t('learningCenter.examDefaultTitle'));
const durationSec = ref(30 * 60);
const remainSec = ref(30 * 60);
let timerId = null;

const historyId = ref('');
const paperDurationMin = ref(30);
const examForm = ref(null);
const answerRefs = ref([]);
const paperLoading = ref(true);

const currentIndex = ref(0);
/** 交卷确认弹框：unanswered=有漏题 / ready=已全部作答 */
const submitConfirmMode = ref(null);
const questions = ref([]);
/** 与 questions 下标对齐：单选 string | 多选 string[] | 判断 'T'|'F' */
const userAnswers = ref([]);

const judgeOptions = computed(() => [
  { label: t('learningCenter.judgeCorrect'), value: 'T' },
  { label: t('learningCenter.judgeWrong'), value: 'F' },
]);

const navTitle = computed(() =>
  phase.value === 'summary' ? t('learningCenter.unansweredNavTitle') : examTitle.value,
);

const countdownLine = computed(() => {
  const s = Math.max(0, remainSec.value);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return t('learningCenter.remainTime', {
    time: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`,
  });
});

const currentQuestion = computed(() => questions.value[currentIndex.value] || null);

const isLastQuestion = computed(
  () => questions.value.length > 0 && currentIndex.value >= questions.value.length - 1,
);

const footerPrimaryLabel = computed(() =>
  isLastQuestion.value ? t('learningCenter.submitPaper') : t('learningCenter.nextQuestion'),
);

/** 最后一题为「交卷」，不再禁用主按钮 */
const isNextNavDisabled = computed(() => !isLastQuestion.value && currentIndex.value >= questions.value.length - 1);

function typeLabel(t) {
  if (t === 'single') return t('learningCenter.typeSingle');
  if (t === 'multiple') return t('learningCenter.typeMultiple');
  if (t === 'judge') return t('learningCenter.typeJudge');
  return t('learningCenter.typeDefault');
}

function answerAt(idx) {
  return userAnswers.value[idx];
}

function isQuestionAnswered(q, idx) {
  const a = userAnswers.value[idx];
  if (!q) return false;
  if (q.type === 'multiple') return Array.isArray(a) && a.length > 0;
  if (q.type === 'judge') return a === 'T' || a === 'F';
  return typeof a === 'string' && a.length > 0;
}

const unansweredCount = computed(() => {
  let n = 0;
  questions.value.forEach((q, i) => {
    if (!isQuestionAnswered(q, i)) n += 1;
  });
  return n;
});

const submitConfirmMainText = computed(() => {
  if (submitConfirmMode.value === 'unanswered') {
    return t('learningCenter.submitConfirmUnanswered', { count: unansweredCount.value });
  }
  if (submitConfirmMode.value === 'ready') {
    return t('learningCenter.submitConfirmReady');
  }
  return '';
});

const submitConfirmSubText = computed(() => {
  if (!submitConfirmMode.value) return '';
  const total = questions.value.length;
  const s = Math.max(0, remainSec.value);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  return t('learningCenter.submitConfirmSub', { total, time });
});

const summaryGroups = computed(() => {
  const order = [
    { type: 'single', typeTitle: t('learningCenter.typeTitleSingle') },
    { type: 'multiple', typeTitle: t('learningCenter.typeTitleMultiple') },
    { type: 'judge', typeTitle: t('learningCenter.typeTitleJudge') },
  ];
  return order
    .map(({ type, typeTitle }) => {
      const items = [];
      questions.value.forEach((q, index) => {
        if (q.type !== type) return;
        items.push({
          index,
          displayNum: items.length + 1,
          answered: isQuestionAnswered(q, index),
        });
      });
      return { type, typeTitle, items };
    })
    .filter((g) => g.items.length > 0);
});

function isOptionSelected(idx, key) {
  const q = questions.value[idx];
  const a = userAnswers.value[idx];
  if (!q || q.type === 'judge') return false;
  if (q.type === 'single') return a === key;
  if (q.type === 'multiple') return Array.isArray(a) && a.includes(key);
  return false;
}

function onOptionTap(idx, key) {
  const q = questions.value[idx];
  if (!q) return;
  if (q.type === 'single') {
    userAnswers.value[idx] = key;
    return;
  }
  if (q.type === 'multiple') {
    const cur = userAnswers.value[idx];
    const arr = Array.isArray(cur) ? [...cur] : [];
    const pos = arr.indexOf(key);
    if (pos >= 0) arr.splice(pos, 1);
    else arr.push(key);
    arr.sort();
    userAnswers.value[idx] = arr;
  }
}

function setJudge(idx, v) {
  userAnswers.value[idx] = v;
}

function prev() {
  if (currentIndex.value <= 0) return;
  saveLive();
  currentIndex.value -= 1;
}

function saveLive() {
  if (!examForm.value) return;
  syncAnswersToForm(examForm.value, answerRefs.value, questions.value, userAnswers.value);
  API.learningCenter.updateLive(examForm.value).then((res) => {
    if (res.status === 'success' && res.data) examForm.value = res.data;
  }).catch(() => {});
}

function next() {
  if (currentIndex.value >= questions.value.length - 1) return;
  saveLive();
  currentIndex.value += 1;
}

function onFooterPrimary() {
  if (isLastQuestion.value) {
    onTapSubmit();
    return;
  }
  next();
}

function closeSubmitConfirmModal() {
  submitConfirmMode.value = null;
}

function confirmSubmitConfirmModal() {
  const mode = submitConfirmMode.value;
  submitConfirmMode.value = null;
  if (mode === 'unanswered') {
    phase.value = 'summary';
  } else if (mode === 'ready') {
    finishExam();
  }
}

function onTapSubmit() {
  if (unansweredCount.value > 0) {
    submitConfirmMode.value = 'unanswered';
    return;
  }
  submitConfirmMode.value = 'ready';
}

async function finishExam() {
  if (!examForm.value) return;
  syncAnswersToForm(examForm.value, answerRefs.value, questions.value, userAnswers.value);
  try {
    const res = await API.learningCenter.submitPaper(examForm.value);
    if (res.status !== 'success') throw new Error('submit failed');
    stopTimer();
    showNoticeModal({ title: t('learningCenter.submitSuccess'), icon: 'success' });
    setTimeout(() => uni.navigateBack({ delta: 2 }), 1200);
  } catch (e) {
    showNoticeModal({ title: t('learningCenter.submitFail'), icon: 'none' });
  }
}

function backToExam() {
  phase.value = 'exam';
}

function jumpToQuestion(index) {
  currentIndex.value = index;
  phase.value = 'exam';
}

function onNavBack() {
  if (phase.value === 'summary') {
    phase.value = 'exam';
    return;
  }
  uni.navigateBack();
}

function startTimer() {
  stopTimer();
  remainSec.value = durationSec.value;
  timerId = setInterval(() => {
    if (remainSec.value <= 0) {
      stopTimer();
      uni.showModal({
        title: t('common.tip'),
        content: t('learningCenter.examTimeUp'),
        showCancel: false,
        success: () => finishExam(),
      });
      return;
    }
    remainSec.value -= 1;
  }, 1000);
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

onUnmounted(stopTimer);
onUnload(stopTimer);

function parseIntParam(v, fallback) {
  if (v === undefined || v === null || v === '') return fallback;
  const n = Number.parseInt(String(v), 10);
  return Number.isFinite(n) ? n : fallback;
}

async function loadExamPaper() {
  paperLoading.value = true;
  try {
    const res = await API.learningCenter.examPaperLoading(historyId.value, null);
    if (res.status !== 'success' || !res.data) throw new Error('load failed');
    const form = res.data;
    examForm.value = form;
    const { questions: qs, refs } = flattenExamPaper(form);
    questions.value = qs;
    answerRefs.value = refs;
    userAnswers.value = refs.map((ref, i) => {
      const ans =
        form.trainExamAccountQuestionClassList[ref.ci].trainExamAccountAnswerList[ref.ai];
      return readUiAnswer(ans, qs[i].type, qs[i].options);
    });
    const dm = paperDurationMin.value || form.paperDuration || 30;
    durationSec.value = Math.max(60, calcExamRemainSec(form, dm));
    if (!durationSec.value) durationSec.value = dm * 60;
    startTimer();
  } catch (e) {
    showNoticeModal({ title: t('learningCenter.paperLoadFail'), icon: 'none' });
    setTimeout(() => uni.navigateBack(), 1500);
  } finally {
    paperLoading.value = false;
  }
}

onLoad((options) => {
  if (options?.title) {
    try {
      examTitle.value = decodeURIComponent(options.title);
    } catch {
      examTitle.value = options.title;
    }
  }
  paperDurationMin.value = parseIntParam(options?.durationMin, 30);
  historyId.value = options?.historyId || '';
  if (historyId.value) {
    try {
      historyId.value = decodeURIComponent(historyId.value);
    } catch {
      /* keep */
    }
  }
  if (!historyId.value) {
    showNoticeModal({ title: t('learningCenter.missingExamParam'), icon: 'none' });
    return;
  }
  loadExamPaper();
});
</script>

<style lang="scss" scoped>
$primary: #1890ff;
$primary-soft: #e6f7ff;
$timer-bg: #fff7e6;
$timer-text: #faad14;

.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #ffffff;
  box-sizing: border-box;
}

.paper-loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.paper-loading-text {
  font-size: 28rpx;
  color: #b8c1cc;
}

.nav-wrap {
  flex-shrink: 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.exam-body,
.summary-body {
  flex: 1;
  height: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.timer-bar {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  padding: 20rpx 32rpx;
  background: $timer-bg;
}

.timer-bar-text {
  font-size: 28rpx;
  font-weight: 500;
  color: $timer-text;
}

.scroll {
  flex: 1;
  box-sizing: border-box;
}

.q-block {
  padding: 28rpx 32rpx 0;
}

.q-meta-row {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.q-num-group {
  display: flex;
  flex-direction: row;
  align-items: baseline;
}

.q-num-main {
  font-size: 72rpx;
  font-weight: 700;
  color: $primary;
  line-height: 1;
}

.q-num-slash {
  font-size: 30rpx;
  color: #bfbfbf;
  margin-left: 4rpx;
}

.badge-unanswered {
  padding: 8rpx 20rpx;
  border-radius: 8rpx;
  border: 2rpx solid $primary;
  background: #ffffff;
}

.badge-unanswered-text {
  font-size: 24rpx;
  color: $primary;
}

.q-head {
  margin-bottom: 16rpx;
}

.q-type {
  font-size: 30rpx;
  font-weight: 700;
  color: #1a1a1a;
}

.q-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1a1a1a;
  line-height: 1.55;
}

.q-score {
  font-size: 28rpx;
  font-weight: 600;
  color: #1a1a1a;
}

.q-content {
  display: block;
  font-size: 28rpx;
  color: #666666;
  line-height: 1.65;
  margin-bottom: 28rpx;
}

.q-media {
  width: 100%;
  height: 360rpx;
  border-radius: 12rpx;
  background: #000;
  margin-bottom: 24rpx;
}

.q-media--img {
  height: auto;
  min-height: 200rpx;
  background: #f5f5f5;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.opt-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 28rpx 8rpx;
  border-radius: 8rpx;
  margin-bottom: 8rpx;
}

.opt-row--on {
  background: $primary-soft;
}

.opt-row--hover {
  opacity: 0.92;
}

.opt-indicator-wrap {
  flex-shrink: 0;
  width: 44rpx;
  height: 44rpx;
  margin-right: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.opt-radio-ring {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  border: 2rpx solid #bfbfbf;
  box-sizing: border-box;
  background: #fff;
}

.opt-radio-fill {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background: $primary;
  display: flex;
  align-items: center;
  justify-content: center;
}

.opt-box-ring {
  width: 36rpx;
  height: 36rpx;
  border-radius: 8rpx;
  border: 2rpx solid #bfbfbf;
  box-sizing: border-box;
  background: #fff;
}

.opt-box-fill {
  width: 36rpx;
  height: 36rpx;
  border-radius: 8rpx;
  background: $primary;
  display: flex;
  align-items: center;
  justify-content: center;
}

.opt-tick {
  width: 10rpx;
  height: 18rpx;
  border-right: 3rpx solid #ffffff;
  border-bottom: 3rpx solid #ffffff;
  transform: rotate(45deg) translate(-1rpx, -2rpx);
}

.opt-thumb {
  width: 72rpx;
  height: 72rpx;
  border-radius: 8rpx;
  margin-right: 16rpx;
  flex-shrink: 0;
  background: #eee;
}

.opt-text {
  flex: 1;
  font-size: 30rpx;
  color: #333333;
  line-height: 1.45;
}

.opt-row--on .opt-text {
  color: $primary;
}

.exam-footer-dock {
  flex-shrink: 0;
  position: relative;
  z-index: 10;
  border-top: 1rpx solid #f0f0f0;
  background: #ffffff;
  box-shadow: 0 -8rpx 32rpx rgba(0, 0, 0, 0.06);
}

.submit-float {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 20rpx 32rpx 16rpx;
  border-bottom: 1rpx solid #f5f5f5;
  background: #ffffff;
}

.link-submit {
  font-size: 30rpx;
  color: $primary;
  font-weight: 500;
}

.submit-modal-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
  box-sizing: border-box;
}

.submit-modal {
  width: 100%;
  max-width: 600rpx;
  padding: 48rpx 40rpx 40rpx;
  border-radius: 24rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.submit-modal-icon-wrap {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 32rpx;
}

.submit-modal-icon-wrap--warn {
  background: #fff7e6;
}

.submit-modal-icon-wrap--ready {
  background: #e6f4ff;
}

.submit-modal-exclaim {
  font-size: 56rpx;
  font-weight: 700;
  color: #faad14;
  line-height: 1;
}

.submit-modal-check {
  font-size: 48rpx;
  font-weight: 700;
  color: $primary;
  line-height: 1;
}

.submit-modal-msg {
  display: block;
  text-align: center;
  font-size: 30rpx;
  color: #262626;
  line-height: 1.55;
  font-weight: 600;
  margin-bottom: 16rpx;
}

.submit-modal-sub {
  display: block;
  text-align: center;
  font-size: 26rpx;
  color: #8c8c8c;
  line-height: 1.5;
  margin-bottom: 40rpx;
}

.submit-modal-actions {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 24rpx;
}

.submit-modal-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.submit-modal-btn--outline {
  background: #ffffff;
  border: 2rpx solid #d9d9d9;
}

.submit-modal-btn--primary {
  background: $primary;
  border: 2rpx solid $primary;
}

.submit-modal-btn--danger {
  background: #fff1f0;
  border: 2rpx solid #ffa39e;
}

.submit-modal-btn--active {
  opacity: 0.88;
}

.submit-modal-btn-outline-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #262626;
}

.submit-modal-btn-primary-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
}

.submit-modal-btn-danger-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #cf1322;
}

.scroll-bottom-space {
  height: 24rpx;
}

.footer {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24rpx;
  padding: 16rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
  background: #fff;
}

.btn-prev {
  flex: 1;
  height: 96rpx;
  border-radius: 16rpx;
  background: #f5f5f5;
  border: 2rpx solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.btn-prev--disabled {
  background: #e8e8e8;
  border-color: #e8e8e8;
  pointer-events: none;
}

.btn-prev--active {
  opacity: 0.9;
}

.btn-prev-text {
  font-size: 30rpx;
  font-weight: 500;
  color: #595959;
}

.btn-prev--disabled .btn-prev-text {
  color: #ffffff;
}

.btn-next {
  flex: 1;
  height: 96rpx;
  border-radius: 16rpx;
  background: $primary;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.btn-next--disabled {
  background: #d9d9d9;
  pointer-events: none;
}

.btn-next--active {
  opacity: 0.92;
}

.btn-next-text {
  font-size: 30rpx;
  font-weight: 500;
  color: #ffffff;
}

.btn-next--disabled .btn-next-text {
  color: #f5f5f5;
}

.sum-legend {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  gap: 32rpx;
  margin: 0 32rpx 8rpx;
  padding: 20rpx 24rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.sum-legend-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.sum-legend-dot {
  width: 24rpx;
  height: 24rpx;
  border-radius: 50%;
  flex-shrink: 0;
  box-sizing: border-box;
}

.sum-legend-dot--done {
  background: #b7eb8f;
  border: 2rpx solid #b7eb8f;
}

.sum-legend-dot--todo {
  background: #ffffff;
  border: 2rpx solid #d9d9d9;
}

.sum-legend-text {
  font-size: 26rpx;
  color: #595959;
}

.sum-section {
  padding: 24rpx 32rpx 0;
}

.sum-section-head {
  margin-bottom: 20rpx;
}

.sum-type-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.4;
}

.sum-type-sub {
  display: block;
  margin-top: 8rpx;
  font-size: 26rpx;
  color: #8c8c8c;
}

.sum-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  column-gap: 16rpx;
  row-gap: 16rpx;
}

.sum-cell {
  width: 100%;
  aspect-ratio: 1;
  max-width: 100%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.sum-cell--ok {
  background: #d9f7be;
  border: 2rpx solid #d9f7be;
}

.sum-cell--miss {
  background: #ffffff;
  border: 2rpx solid #d9d9d9;
}

.sum-cell--hover {
  opacity: 0.85;
}

.sum-cell-num {
  font-size: 28rpx;
  font-weight: 600;
  color: #389e0d;
}

.sum-cell--miss .sum-cell-num {
  color: #262626;
}

.summary-footer {
  flex-shrink: 0;
  padding: 16rpx 48rpx calc(24rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1rpx solid #f0f0f0;
}

.btn-back {
  height: 88rpx;
  border-radius: 8rpx;
  background: $primary;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-back--active {
  opacity: 0.88;
}

.btn-back-text {
  font-size: 32rpx;
  font-weight: 500;
  color: #ffffff;
}
</style>
