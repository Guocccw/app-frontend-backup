<template>
	<view class="page">
		<view class="nav-wrap">
			<custom-nav-bar title="开始考试" :show-back="true" bg-color="#ffffff" :blur="false" />
		</view>

		<scroll-view class="body" scroll-y :show-scrollbar="false">
			<image class="banner" :src="coverUrl" mode="widthFix" />

			<view class="content">
				<text class="exam-name">{{ examTitle }}</text>

				<text class="detail">考试时长：{{ durationMin }}min</text>
				<text class="detail">考试题数：{{ questionCount }}题</text>
				<text class="detail">满分：{{ fullScore }}分</text>
				<text class="detail">合格：{{ passScore }}分</text>

				<view class="desc">
					<text class="desc-muted">考试说明：本次考试有 </text>
					<text class="desc-accent-warm">{{ maxAttempts }}</text>
					<text class="desc-muted"> 次考核机会，已考 </text>
					<text class="desc-accent-cool">{{ attemptedCount }}</text>
					<text class="desc-muted"> 次。</text>
				</view>
			</view>

			<view class="scroll-bottom-space" />
		</scroll-view>

		<view class="footer">
			<view class="enter-btn" hover-class="enter-btn--active" @tap="enterExam">
				<text class="enter-btn-text">进入考试</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';

const DEFAULT_COVER = '/static/image/mine/exam-start-banner.png';
/** 与考前签名页一致，用于判断是否已签过名 */
const SIGNATURE_STORAGE_KEY = 'learning_center_pre_exam_signature_v1';

function hasCachedSignature() {
	try {
		const v = uni.getStorageSync(SIGNATURE_STORAGE_KEY);
		return typeof v === 'string' && v.length > 0;
	} catch {
		return false;
	}
}

const examTitle = ref('培训考试名称');
const coverUrl = ref(DEFAULT_COVER);
const durationMin = ref(30);
const questionCount = ref(20);
const fullScore = ref(100);
const passScore = ref(60);
const maxAttempts = ref(2);
const attemptedCount = ref(0);

function parseIntParam(v, fallback) {
	if (v === undefined || v === null || v === '') return fallback;
	const n = Number.parseInt(String(v), 10);
	return Number.isFinite(n) ? n : fallback;
}

onLoad((options) => {
	if (options?.title) {
		try {
			examTitle.value = decodeURIComponent(options.title);
		} catch {
			examTitle.value = options.title;
		}
	}
	if (options?.cover) {
		try {
			coverUrl.value = decodeURIComponent(options.cover);
		} catch {
			coverUrl.value = options.cover;
		}
	} else {
		coverUrl.value = DEFAULT_COVER;
	}

	durationMin.value = parseIntParam(options?.durationMin, durationMin.value);
	questionCount.value = parseIntParam(options?.questionCount, questionCount.value);
	fullScore.value = parseIntParam(options?.fullScore, fullScore.value);
	passScore.value = parseIntParam(options?.passScore, passScore.value);
	maxAttempts.value = parseIntParam(options?.maxAttempts, maxAttempts.value);
	attemptedCount.value = parseIntParam(options?.attemptedCount, attemptedCount.value);
});

function enterExam() {
	const q =
		`title=${encodeURIComponent(examTitle.value)}` +
		`&durationMin=${durationMin.value}` +
		`&questionCount=${questionCount.value}`;
	if (hasCachedSignature()) {
		uni.navigateTo({
			url: `/pages/mine/learning-center/my-exam/my-exam?${q}`,
		});
		return;
	}
	uni.navigateTo({
		url: `/pages/mine/learning-center/pre-exam-signature/pre-exam-signature?${q}`,
	});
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
	font-size: 30rpx;
	color: #8c8c8c;
	line-height: 1.65;
}

.desc {
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
	align-items: center;
	margin-top: 40rpx;
	line-height: 1.65;
}

.desc-muted {
	font-size: 30rpx;
	color: #8c8c8c;
}

.desc-accent-warm {
	font-size: 30rpx;
	font-weight: 600;
	color: #ff7875;
}

.desc-accent-cool {
	font-size: 30rpx;
	font-weight: 600;
	color: #13c2c2;
}

.scroll-bottom-space {
	height: 24rpx;
}

.footer {
	flex-shrink: 0;
	padding: 16rpx 48rpx calc(24rpx + env(safe-area-inset-bottom));
	background: #ffffff;
}

.enter-btn {
	height: 88rpx;
	border-radius: 8rpx;
	background: #3278ee;
	display: flex;
	align-items: center;
	justify-content: center;
}

.enter-btn--active {
	opacity: 0.88;
}

.enter-btn-text {
	font-size: 32rpx;
	font-weight: 500;
	color: #ffffff;
}
</style>
