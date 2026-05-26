<template>
	<view class="page">
		<custom-nav-bar title="阅卷" back-text="返回" :show-back="true" bg-color="#ffffff" :blur="false" />

		<scroll-view class="body" scroll-y :show-scrollbar="false">
			<view class="exam-banner">
				<text class="exam-title">{{ examName }}</text>
				<view class="exam-meta">
					<text class="meta-line">姓名：{{ studentName }}</text>
					<text class="meta-line">部门/供应商：{{ studentDept }}</text>
				</view>
			</view>

			<view v-if="currentQuestion" class="card">
				<text class="q-title">{{ questionTitleLine }}</text>

				<view class="score-block">
					<text class="score-label"><text class="req-star">*</text>得分：</text>
					<input class="score-input" type="digit" :placeholder="`0～${currentQuestion.maxScore}`"
						placeholder-class="score-placeholder" v-model="scoreDraft" @blur="normalizeScoreInput" />
					<text class="score-suffix">/ {{ currentQuestion.maxScore }} 分</text>
				</view>

				<view class="answer-block">
					<text class="answer-caption">【员工答案】</text>
					<text class="answer-text">{{ currentQuestion.studentAnswer || '—' }}</text>
				</view>
				<view class="answer-block answer-block--ref">
					<text class="answer-caption">【正确答案】</text>
					<text class="answer-text">{{ currentQuestion.standardAnswer || '—' }}</text>
				</view>
			</view>

			<view class="scroll-bottom-space" />
		</scroll-view>

		<view class="footer safe-bottom">
			<view class="btn btn-prev" :class="{ 'btn-prev--on': canPrev, 'btn--disabled': !canPrev }"
				:hover-class="canPrev ? 'btn--active' : ''" @tap="goPrev">
				<text class="btn-text" :class="{ 'btn-text--muted': !canPrev, 'btn-text--outline': canPrev }">上一题</text>
			</view>
			<view class="btn" :class="isLast ? 'btn-submit' : 'btn-next'" hover-class="btn--active" @tap="goNextOrSubmit">
				<text class="btn-text btn-text--on-primary">{{ isLast ? '阅卷提交' : '下一题' }}</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';

const taskId = ref('');
const examName = ref('考试名称');
const studentName = ref('—');
const studentDept = ref('—');

/** 接入接口后由接口填充；当前与原型一致的演示数据 */
const questions = ref([
	{
		id: 'q1',
		order: 1,
		typeLabel: '问答题',
		content: '用户考试所用试卷完全相同是哪种类型的试卷',
		maxScore: 5,
		studentAnswer: '212233',
		standardAnswer: '多种类型满足。',
	},
	{
		id: 'q2',
		order: 2,
		typeLabel: '问答题',
		content: '请简述本岗位安全操作的第一条要点。',
		maxScore: 10,
		studentAnswer: '佩戴防护用品。',
		standardAnswer: '作业前检查设备与环境，确认无异常后再操作。',
	},
]);

const currentIndex = ref(0);
/** 每题得分字符串，与 questions 下标对齐 */
const scores = ref(questions.value.map(() => ''));

const currentQuestion = computed(() => questions.value[currentIndex.value] ?? null);

const questionTitleLine = computed(() => {
	const q = currentQuestion.value;
	if (!q) return '';
	return `${q.order}. 【${q.typeLabel}】${q.content}（${q.maxScore}分）`;
});

const scoreDraft = computed({
	get() {
		return scores.value[currentIndex.value] ?? '';
	},
	set(v) {
		const next = [...scores.value];
		next[currentIndex.value] = typeof v === 'string' ? v : '';
		scores.value = next;
	},
});

const canPrev = computed(() => currentIndex.value > 0);
const isLast = computed(() => currentIndex.value >= questions.value.length - 1);

function decodeParam(v) {
	if (v === undefined || v === null) return '';
	try {
		return decodeURIComponent(String(v));
	} catch {
		return String(v);
	}
}

onLoad((options) => {
	taskId.value = decodeParam(options?.taskId);
	const en = decodeParam(options?.examName);
	const sn = decodeParam(options?.studentName);
	const dp = decodeParam(options?.dept);
	if (en) examName.value = en;
	if (sn) studentName.value = sn;
	if (dp) studentDept.value = dp;
});

function parseScoreNum(raw) {
	const t = String(raw ?? '').trim();
	if (!t) return null;
	const n = Number.parseFloat(t);
	if (!Number.isFinite(n)) return null;
	return n;
}

function normalizeScoreInput() {
	const q = currentQuestion.value;
	if (!q) return;
	const n = parseScoreNum(scoreDraft.value);
	if (n === null) return;
	const clamped = Math.min(Math.max(n, 0), q.maxScore);
	const next = [...scores.value];
	next[currentIndex.value] = String(clamped);
	scores.value = next;
}

function validateCurrentScore() {
	const q = currentQuestion.value;
	if (!q) return false;
	const raw = String(scores.value[currentIndex.value] ?? '').trim();
	if (!raw) {
		uni.showToast({ title: '请填写本题得分', icon: 'none' });
		return false;
	}
	const n = parseScoreNum(raw);
	if (n === null) {
		uni.showToast({ title: '得分格式不正确', icon: 'none' });
		return false;
	}
	if (n < 0 || n > q.maxScore) {
		uni.showToast({ title: `得分需在 0～${q.maxScore} 之间`, icon: 'none' });
		return false;
	}
	return true;
}

function goPrev() {
	if (!canPrev.value) return;
	currentIndex.value -= 1;
}

function goNextOrSubmit() {
	if (!validateCurrentScore()) return;
	if (!isLast.value) {
		currentIndex.value += 1;
		return;
	}
	uni.showModal({
		title: '提交阅卷',
		content: '确定提交本次阅卷结果吗？',
		success: (res) => {
			if (!res.confirm) return;
			// TODO: 调用提交接口 taskId + scores + question ids
			const payload = questions.value.map((q, i) => ({
				questionId: q.id,
				score: parseScoreNum(scores.value[i]),
			}));
			console.log('[marking] submit', { taskId: taskId.value, payload });
			uni.showToast({ title: '提交成功', icon: 'success' });
			setTimeout(() => {
				uni.navigateBack();
			}, 1200);
		},
	});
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

.safe-bottom {
	box-sizing: border-box;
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
