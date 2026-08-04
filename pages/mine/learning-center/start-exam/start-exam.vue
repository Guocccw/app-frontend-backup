<template>
	<view class="page">
		<view class="nav-wrap">
			<custom-nav-bar :title="$t('learningCenter.startExamTitle')" :show-back="true" bg-color="#ffffff" :blur="false" />
		</view>

		<view v-if="loading" class="loading-wrap">
			<text class="loading-text">{{ $t('common.loadingMore') }}</text>
		</view>

		<template v-else>
			<scroll-view class="body" scroll-y :show-scrollbar="false">
				<image class="banner" :src="coverUrl" mode="widthFix" />

				<view class="content">
					<text class="exam-name">{{ examTitle }}</text>
					<text class="detail">{{ $t('learningCenter.examDurationMin', { min: durationMin }) }}</text>
					<text class="detail">{{ $t('learningCenter.examQuestionCount', { count: questionCount }) }}</text>
					<text class="detail">{{ $t('learningCenter.examFullScore', { score: fullScore }) }}</text>
					<text class="detail">{{ $t('learningCenter.examPassScore', { score: passScore }) }}</text>
					<view class="desc">
						<text class="desc-muted">{{ $t('learningCenter.examDescPart1') }}</text>
						<text class="desc-accent-warm">{{ maxAttempts }}</text>
						<text class="desc-muted">{{ $t('learningCenter.examDescPart2') }}</text>
						<text class="desc-accent-cool">{{ attemptedCount }}</text>
						<text class="desc-muted">{{ $t('learningCenter.examDescPart3') }}</text>
					</view>
				</view>
				<view class="scroll-bottom-space" />
			</scroll-view>

			<view class="footer">
				<view class="enter-btn" :class="{ 'enter-btn--disabled': !canEnter }" hover-class="enter-btn--active"
					@tap="enterExam">
					<text class="enter-btn-text">{{ $t('learningCenter.enterExam') }}</text>
				</view>
			</view>
		</template>
	</view>
  <custom-global-modal />
</template>

<script setup>

const { t } = useI18n();
import { ref, computed } from 'vue';
import { API } from '@/api/index.js';
import { useI18n } from 'vue-i18n';

const DEFAULT_COVER = '/static/image/mine/exam-start-banner.png';
const SIGNATURE_STORAGE_KEY = 'learning_center_pre_exam_signature_v1';

const loading = ref(true);
const examAccountId = ref('');
const taskId = ref('');
const examTitle = ref(t('learningCenter.defaultExamTitle'));
const coverUrl = ref(DEFAULT_COVER);
const durationMin = ref(30);
const questionCount = ref(0);
const fullScore = ref(100);
const passScore = ref(60);
const maxAttempts = ref(0);
const attemptedCount = ref(0);
const needSign = ref(false);
const historyId = ref('');

/** 是否还有考试次数 */
const canEnter = computed(() => maxAttempts.value > attemptedCount.value);

function hasCachedSignature() {
	try {
		const v = uni.getStorageSync(SIGNATURE_STORAGE_KEY);
		return typeof v === 'string' && v.length > 0;
	} catch {
		return false;
	}
}

function decodeParam(v) {
	if (v == null) return '';
	try {
		return decodeURIComponent(String(v));
	} catch {
		return String(v);
	}
}

async function loadExamInfo() {
	loading.value = true;
	try {
		const res = await API.learningCenter.startExamQuery(examAccountId.value);
		if (res.status !== 'success' || !res.data) throw new Error('load failed');
		const data = res.data;
		examTitle.value = data.taskName || examTitle.value;
		durationMin.value = data.paperDuration ?? durationMin.value;
		questionCount.value = data.totalQuestionNum ?? questionCount.value;
		fullScore.value = data.paperTotalScore ?? fullScore.value;
		passScore.value = data.paperPassScore ?? passScore.value;
		maxAttempts.value = data.totalExamNum ?? 0;
		attemptedCount.value = data.myExamNum ?? 0;
		needSign.value = !!data.needSign;
		historyId.value = data.examAccountId || examAccountId.value;
	} catch (e) {
		showNoticeModal({ title: t('learningCenter.examInfoLoadFail'), icon: 'none' });
		setTimeout(() => uni.navigateBack(), 1500);
	} finally {
		loading.value = false;
	}
}

onLoad((options) => {
	examAccountId.value = decodeParam(options?.examAccountId || options?.id);
	taskId.value = decodeParam(options?.taskId);
	if (decodeParam(options?.title)) examTitle.value = decodeParam(options.title);
	if (examAccountId.value) loadExamInfo();
});

function goExamPaper() {
	const q = [
		`historyId=${encodeURIComponent(historyId.value)}`,
		`title=${encodeURIComponent(examTitle.value)}`,
		`durationMin=${durationMin.value}`,
		`questionCount=${questionCount.value}`,
	].join('&');
	uni.navigateTo({ url: `/pages/mine/learning-center/my-exam/my-exam?${q}` });
}

function goSignatureThenExam() {
	const q = [
		`title=${encodeURIComponent(examTitle.value)}`,
		`durationMin=${durationMin.value}`,
		`questionCount=${questionCount.value}`,
		`historyId=${encodeURIComponent(historyId.value)}`,
	].join('&');
	uni.navigateTo({
		url: `/pages/mine/learning-center/pre-exam-signature/pre-exam-signature?${q}`,
	});
}

async function enterExam() {
	if (!canEnter.value) {
		showNoticeModal({ title: t('learningCenter.examAttemptsUsedUp'), icon: 'none' });
		return;
	}
	try {
		const res = await API.learningCenter.checkoutExamTask(taskId.value);
		if (res.status === 'success' && Array.isArray(res.data) && res.data.length > 0) {
			const trainTask = res.data[0];
			uni.showModal({
				title: t('common.tip'),
				content: t('learningCenter.completeTrainFirst', { name: trainTask.taskName || '' }),
				confirmText: t('learningCenter.goLearn'),
				success: (r) => {
					if (!r.confirm) return;
					const relId = trainTask.trainCourseTraineeRelList?.[0]?.id;
					if (relId) {
						const info = encodeURIComponent(JSON.stringify({ id: relId }));
						uni.navigateTo({ url: `/pages/mine/online-course/start-learn?info=${info}` });
					}
				},
			});
			return;
		}
	} catch (e) {
		showNoticeModal({ title: t('learningCenter.examCheckFail'), icon: 'none' });
		return;
	}

	if (needSign.value && !hasCachedSignature()) {
		goSignatureThenExam();
		return;
	}
	goExamPaper();
}
</script>

<style lang="scss" scoped>
.page {
	display: flex;
	flex-direction: column;
	height: 100vh;
	background: #ffffff;
	box-sizing: border-box;
}

.nav-wrap {
	flex-shrink: 0;
	border-bottom: 1rpx solid #f0f0f0;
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
}

.banner {
	display: block;
	width: 100%;
	background: #e8f0ff;
}

.content {
	padding: 40rpx 32rpx 24rpx;
}

.exam-name {
	display: block;
	font-size: 40rpx;
	font-weight: 700;
	color: #1a1a1a;
	line-height: 1.35;
	margin-bottom: 28rpx;
}

.detail {
	display: block;
	font-size: 28rpx;
	color: #595959;
	line-height: 1.55;
	margin-bottom: 8rpx;
}

.desc {
	margin-top: 24rpx;
	font-size: 28rpx;
	line-height: 1.55;
}

.desc-muted {
	color: #8c8c8c;
}

.desc-accent-warm {
	color: #ff6b35;
	font-weight: 600;
}

.desc-accent-cool {
	color: #3278ee;
	font-weight: 600;
}

.scroll-bottom-space {
	height: 32rpx;
}

.footer {
	flex-shrink: 0;
	padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
	background: #ffffff;
	box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.enter-btn {
	height: 88rpx;
	border-radius: 12rpx;
	background: #3278ee;
	display: flex;
	align-items: center;
	justify-content: center;
}

.enter-btn--disabled {
	opacity: 0.45;
}

.enter-btn--active {
	opacity: 0.9;
}

.enter-btn-text {
	font-size: 32rpx;
	font-weight: 500;
	color: #ffffff;
}
</style>
