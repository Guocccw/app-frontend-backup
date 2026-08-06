<template>
	<view class="page">
		<custom-nav-bar :title="navTitle" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view v-if="pageLoading" class="loading-wrap">
			<text class="loading-text">{{ $t('common.loadingMore') }}</text>
		</view>

		<template v-else>
			<scroll-view class="body" scroll-y :show-scrollbar="false">
				<view class="exam-banner">
					<text class="exam-title">{{ examName }}</text>
					<view class="exam-meta">
						<text class="meta-line">{{ $t('gradingTask.studentName', { name: studentName }) }}</text>
						<text class="meta-line">{{ $t('gradingTask.studentDept', { dept: studentDept }) }}</text>
					</view>
				</view>

				<view v-if="currentQuestion" class="card">
					<text class="q-title">{{ questionTitleLine }}</text>

					<view class="score-block">
						<text class="score-label"><text class="req-star">*</text>{{ $t('gradingTask.scoreLabel') }}</text>
						<input class="score-input" type="digit" :disabled="!isMarkMode"
							:placeholder="$t('gradingTask.scoreRangePh', { max: currentQuestion.maxScore })" placeholder-class="score-placeholder"
							v-model="scoreDraft" @blur="normalizeScoreInput" />
						<text class="score-suffix">{{ $t('gradingTask.scoreSuffix', { score: currentQuestion.maxScore }) }}</text>
					</view>

					<view class="answer-block">
						<text class="answer-caption">{{ $t('gradingTask.studentAnswer') }}</text>
						<text class="answer-text">{{ currentQuestion.studentAnswer || '—' }}</text>
					</view>
					<view class="answer-block answer-block--ref">
						<text class="answer-caption">{{ $t('gradingTask.standardAnswer') }}</text>
						<text class="answer-text">{{ currentQuestion.standardAnswer || '—' }}</text>
					</view>
				</view>

				<view v-else class="empty-tip">
					<text class="empty-tip-text">{{ $t('gradingTask.emptyQuestion') }}</text>
				</view>

				<view class="scroll-bottom-space" />
			</scroll-view>

			<view class="footer safe-bottom">
				<view class="btn btn-prev" :class="{ 'btn-prev--on': canPrev, 'btn--disabled': !canPrev }"
					:hover-class="canPrev ? 'btn--active' : ''" @click="goPrev">
					<text class="btn-text" :class="{ 'btn-text--muted': !canPrev, 'btn-text--outline': canPrev }">{{ $t('gradingTask.prevQuestion') }}</text>
				</view>
				<view v-if="isMarkMode" class="btn" :class="[isLast ? 'btn-submit' : 'btn-next', { 'btn--disabled': submitting }]"
					:hover-class="submitting ? '' : 'btn--active'" @click="goNextOrSubmit">
					<text class="btn-text btn-text--on-primary">{{ isLast ? $t('gradingTask.submitMark') : $t('gradingTask.nextQuestion') }}</text>
				</view>
				<view v-else class="btn" :class="isLast ? 'btn-close' : 'btn-next'" hover-class="btn--active"
					@click="goNextOrClose">
					<text class="btn-text btn-text--on-primary">{{ isLast ? $t('gradingTask.close') : $t('gradingTask.nextQuestion') }}</text>
				</view>
			</view>
		</template>
	</view>
  <custom-global-modal />
</template>

<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { showConfirmModal, showNoticeModal } from '@/utils/modal.js';
import {
	GRADING_TASK_LIST_REFRESH_KEY,
	applyScoresToForm,
	mapPaperQuestions,
	validateQuestionScore,
} from '@/utils/grading-task.js';

const { t } = useI18n();

const paperId = ref('');
const isMarkMode = ref(false);
const needCloseLock = ref(true);

const examName = ref('—');
const studentName = ref('—');
const studentDept = ref('—');

const pageLoading = ref(true);
const submitting = ref(false);
const paperForm = ref(null);
const questions = ref([]);
const currentIndex = ref(0);

const navTitle = computed(() =>
	isMarkMode.value ? t('gradingTask.markTitle') : t('gradingTask.viewMarkTitle'),
);

const currentQuestion = computed(() => questions.value[currentIndex.value] ?? null);

const questionTitleLine = computed(() => {
	const q = currentQuestion.value;
	if (!q) return '';
	return t('gradingTask.questionTitleLine', {
		order: q.order,
		type: q.typeLabel,
		content: q.content,
		score: q.maxScore,
	});
});

const scoreDraft = computed({
	get() {
		return questions.value[currentIndex.value]?.myScore ?? '';
	},
	set(v) {
		const list = [...questions.value];
		if (!list[currentIndex.value]) return;
		list[currentIndex.value] = {
			...list[currentIndex.value],
			myScore: typeof v === 'string' ? v : '',
		};
		questions.value = list;
	},
});

const canPrev = computed(() => currentIndex.value > 0);
const isLast = computed(() => currentIndex.value >= questions.value.length - 1);

function decodeParam(v) {
	if (v == null) return '';
	try {
		return decodeURIComponent(String(v));
	} catch {
		return String(v);
	}
}

function syncQuestionsFromForm(form) {
	paperForm.value = form;
	questions.value = mapPaperQuestions(form);
	currentIndex.value = 0;
}

async function loadPaper() {
	pageLoading.value = true;
	try {
		const res = isMarkMode.value
			? await API.gradingTask.judgeOpt(paperId.value)
			: await API.gradingTask.getPaperDetail(paperId.value);
		if (res.status !== 'success' || !res.data) {
			throw new Error('load failed');
		}
		syncQuestionsFromForm(res.data);
	} catch (e) {
		showNoticeModal({ title: t('gradingTask.paperLoadFail'), icon: 'none' });
		setTimeout(() => uni.navigateBack(), 1500);
	} finally {
		pageLoading.value = false;
	}
}

onLoad((options) => {
	paperId.value = decodeParam(options?.taskId || options?.id);
	isMarkMode.value = options?.isMark === '1' || options?.isMark === 'true';
	if (decodeParam(options?.examName)) examName.value = decodeParam(options.examName);
	if (decodeParam(options?.studentName)) studentName.value = decodeParam(options.studentName);
	if (decodeParam(options?.dept)) studentDept.value = decodeParam(options.dept);
	if (paperId.value) loadPaper();
});

onUnload(() => {
	if (!needCloseLock.value || !isMarkMode.value || !paperId.value) return;
	API.gradingTask.closeJudgeOpt(paperId.value).catch(() => {});
});

function writeScoreAt(index, value) {
	const list = [...questions.value];
	if (!list[index]) return;
	list[index] = { ...list[index], myScore: value };
	questions.value = list;
}

function normalizeScoreInput() {
	const q = currentQuestion.value;
	if (!q || !isMarkMode.value) return;
	const check = validateQuestionScore(scoreDraft.value, q.maxScore);
	if (!check.ok) return;
	writeScoreAt(currentIndex.value, String(check.value));
}

function validateCurrentScore() {
	const q = currentQuestion.value;
	if (!q) return false;
	// 中文说明：真机上点底部按钮时 input 可能尚未 blur，优先用当前草稿校验并回写
	const check = validateQuestionScore(scoreDraft.value, q.maxScore);
	if (!check.ok) {
		showNoticeModal({ title: check.message, icon: 'none' });
		return false;
	}
	writeScoreAt(currentIndex.value, String(check.value));
	return true;
}

/** 提交前校验全部题目得分（对齐 Imom handleMyScore + 全卷回写） */
function validateAllScores() {
	const list = [...questions.value];
	for (let i = 0; i < list.length; i += 1) {
		const q = list[i];
		const check = validateQuestionScore(q?.myScore, q?.maxScore);
		if (!check.ok) {
			currentIndex.value = i;
			showNoticeModal({ title: check.message, icon: 'none' });
			return false;
		}
		list[i] = { ...q, myScore: String(check.value) };
	}
	questions.value = list;
	return true;
}

function goPrev() {
	if (!canPrev.value) return;
	currentIndex.value -= 1;
}

function goNextOrClose() {
	if (!isLast.value) {
		currentIndex.value += 1;
		return;
	}
	needCloseLock.value = false;
	uni.navigateBack();
}

async function goNextOrSubmit() {
	if (submitting.value) return;
	if (!validateCurrentScore()) return;
	if (!isLast.value) {
		currentIndex.value += 1;
		return;
	}
	if (!validateAllScores()) return;

	// 中文说明：真机自定义基座上 uni.showModal 常无反馈，统一走页内 custom-global-modal
	const res = await showConfirmModal({
		title: t('gradingTask.submitConfirmTitle'),
		content: t('gradingTask.submitConfirmContent'),
		cancelText: t('gradingTask.continueMarking'),
		confirmText: t('common.submit'),
	});
	if (!res?.confirm) return;
	await doSubmit();
}

async function doSubmit() {
	if (submitting.value || !paperForm.value) return;
	if (!paperForm.value.id) {
		showNoticeModal({ title: t('common.submitFail'), icon: 'none' });
		return;
	}
	submitting.value = true;
	try {
		const payload = applyScoresToForm(
			JSON.parse(JSON.stringify(paperForm.value)),
			questions.value
		);
		const res = await API.gradingTask.submitJudge(payload);
		if (res.status !== 'success') {
			throw new Error('submit failed');
		}
		needCloseLock.value = false;
		// 中文说明：通知列表页 onShow 刷新待阅卷，避免返回后仍显示已提交项
		uni.setStorageSync(GRADING_TASK_LIST_REFRESH_KEY, '1');
		await showNoticeModal({ title: t('common.submitSuccess'), icon: 'success' });
		uni.navigateBack();
	} catch (e) {
		console.error('[阅卷] 提交失败:', e);
		showNoticeModal({ title: t('common.submitFail'), icon: 'none' });
	} finally {
		submitting.value = false;
	}
}
</script>

<style lang="scss" scoped>
.page {
	display: flex;
	flex-direction: column;
	height: 100vh;
	background: $appBgColor;
	box-sizing: border-box;
}

.loading-wrap {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
}

.loading-text {
	font-size: 28rpx;
	color: #b8c1cc;
}

.body {
	flex: 1;
	height: 0;
	box-sizing: border-box;
	padding: 0 24rpx;
}

.exam-banner {
	margin-top: 8rpx;
	margin-bottom: 24rpx;
	padding: 28rpx 24rpx;
	background: #ffffff;
	border-radius: 16rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.exam-title {
	display: block;
	font-size: 32rpx;
	font-weight: 600;
	color: #1a1a1a;
	line-height: 1.4;
	margin-bottom: 20rpx;
}

.exam-meta {
	display: flex;
	flex-direction: column;
	gap: 12rpx;
}

.meta-line {
	font-size: 28rpx;
	color: #595959;
	line-height: 1.45;
}

.card {
	background: #ffffff;
	border-radius: 16rpx;
	padding: 28rpx 24rpx 32rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.q-title {
	display: block;
	font-size: 30rpx;
	color: #1a1a1a;
	line-height: 1.55;
	margin-bottom: 28rpx;
}

.score-block {
	display: flex;
	flex-direction: row;
	align-items: center;
	flex-wrap: wrap;
	margin-bottom: 32rpx;
	gap: 12rpx 0;
}

.score-label {
	font-size: 28rpx;
	color: #1a1a1a;
	flex-shrink: 0;
}

.req-star {
	color: #ff4d4f;
	margin-right: 2rpx;
}

.score-input {
	flex: 1;
	min-width: 160rpx;
	height: 72rpx;
	margin-left: 8rpx;
	margin-right: 16rpx;
	padding: 0 20rpx;
	box-sizing: border-box;
	background: #f7f9fc;
	border-radius: 12rpx;
	border: 1rpx solid #e8ecf0;
	font-size: 30rpx;
	color: #1a1a1a;
}

.score-placeholder {
	color: #b8c1cc;
	font-size: 28rpx;
}

.score-suffix {
	font-size: 26rpx;
	color: #8c8c8c;
	flex-shrink: 0;
}

.answer-block {
	margin-bottom: 24rpx;
}

.answer-block:last-child {
	margin-bottom: 0;
}

.answer-caption {
	display: block;
	font-size: 26rpx;
	color: #8c8c8c;
	margin-bottom: 12rpx;
}

.answer-text {
	display: block;
	font-size: 28rpx;
	color: #1a1a1a;
	line-height: 1.55;
	word-break: break-all;
}

.answer-block--ref .answer-text {
	color: #3278ee;
}

.empty-tip {
	padding: 48rpx 0;
	text-align: center;
}

.empty-tip-text {
	font-size: 28rpx;
	color: #b8c1cc;
}

.scroll-bottom-space {
	height: 32rpx;
}

.footer {
	flex-shrink: 0;
	display: flex;
	flex-direction: row;
	align-items: stretch;
	gap: 24rpx;
	padding: 20rpx 24rpx;
	padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
	background: #ffffff;
	box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.btn {
	flex: 1;
	height: 88rpx;
	border-radius: 12rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.btn-prev {
	background: #f0f2f5;
	border: 2rpx solid transparent;
	box-sizing: border-box;
}

.btn-prev--on {
	background: #ffffff;
	border-color: #3278ee;
}

.btn-next {
	background: #3278ee;
}

.btn-submit {
	background: linear-gradient(180deg, #ff8c42 0%, #ff6b35 100%);
}

.btn-close {
	background: #8c8c8c;
}

.btn--disabled {
	opacity: 0.45;
}

.btn--active {
	opacity: 0.9;
}

.btn-text {
	font-size: 30rpx;
	font-weight: 500;
	color: #3278ee;
}

.btn-text--muted {
	color: #8c8c8c;
}

.btn-text--outline {
	color: #3278ee;
}

.btn-text--on-primary {
	color: #ffffff;
}
</style>
