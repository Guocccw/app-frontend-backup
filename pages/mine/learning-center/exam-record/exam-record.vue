<template>
	<view class="page">
		<custom-nav-bar :title="$t('learningCenter.examRecordTitle')" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view v-if="loading" class="state-wrap">
			<text class="state-text">{{ $t('common.loadingMore') }}</text>
		</view>

		<scroll-view v-else class="body" scroll-y :show-scrollbar="false">
			<view class="card">
				<text class="exam-name">{{ examName }}</text>
				<view class="score-row">
					<text class="score-label">{{ $t('learningCenter.scoreLabel') }}</text>
					<text class="score-num" :class="qualified ? 'score-num--ok' : 'score-num--bad'">{{ scoreText }}</text>
				</view>
				<view class="info-row">
					<text class="info-label">{{ $t('learningCenter.examStatusLabel') }}</text>
					<text class="info-value">{{ statusText }}</text>
				</view>
				<view class="info-row">
					<text class="info-label">{{ $t('learningCenter.useTimeLabel') }}</text>
					<text class="info-value">{{ useTime }}</text>
				</view>
				<view class="info-row">
					<text class="info-label">{{ $t('learningCenter.submitTimeLabel') }}</text>
					<text class="info-value">{{ submitTime }}</text>
				</view>
			</view>
		</scroll-view>
	</view>
  <custom-global-modal />
</template>

<script setup>

const { t } = useI18n();
import { ref } from 'vue';
import { API } from '@/api/index.js';
import { formatDateTime } from '@/utils/learning-center.js';
import { useI18n } from 'vue-i18n';

const loading = ref(true);
const examName = ref('');
const scoreText = ref('--');
const statusText = ref('--');
const useTime = ref('--');
const submitTime = ref('--');
const qualified = ref(false);

function formatDuration(start, end) {
	if (!start || !end) return '--';
	const sec = Math.max(0, Math.floor((Number(end) - Number(start)) / 1000));
	const m = Math.floor(sec / 60);
	const s = sec % 60;
	return t('learningCenter.durationFormat', { minutes: m, seconds: s });
}

onLoad(async (options) => {
	const examAccountId = options?.examAccountId;
	if (options?.examName) {
		try {
			examName.value = decodeURIComponent(options.examName);
		} catch {
			examName.value = options.examName;
		}
	}
	if (!examAccountId) {
		loading.value = false;
		return;
	}
	try {
		const res = await API.learningCenter.getExamDetail(examAccountId);
		if (res.status !== 'success' || !res.data) throw new Error('load failed');
		const data = res.data;
		const hist = data.trainExamAccountHistory || {};
		examName.value = examName.value || data.examName || data.taskName || '';
		if (data.myScore != null && data.paperPassScore != null) {
			qualified.value = Number(data.myScore) >= Number(data.paperPassScore);
			scoreText.value = String(data.myScore);
			statusText.value = qualified.value
				? t('common.qualified')
				: t('common.unqualified');
		} else {
			scoreText.value = data.myScore != null ? String(data.myScore) : '--';
			statusText.value = '--';
		}
		useTime.value = formatDuration(hist.examStartTime, hist.examEndTime);
		submitTime.value = formatDateTime(hist.examEndTime);
	} catch (e) {
		showNoticeModal({ title: t('common.loadFailed'), icon: 'none' });
	} finally {
		loading.value = false;
	}
});
</script>

<style lang="scss" scoped>
.page {
	display: flex;
	flex-direction: column;
	height: 100vh;
	background: #f5f5f5;
}

.state-wrap {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
}

.state-text {
	font-size: 28rpx;
	color: #b8c1cc;
}

.body {
	flex: 1;
	height: 0;
	padding: 24rpx;
	box-sizing: border-box;
}

.card {
	background: #ffffff;
	border-radius: 16rpx;
	padding: 32rpx 28rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.exam-name {
	display: block;
	font-size: 32rpx;
	font-weight: 600;
	color: #1a1a1a;
	margin-bottom: 28rpx;
}

.score-row {
	display: flex;
	flex-direction: row;
	align-items: baseline;
	margin-bottom: 24rpx;
}

.score-label {
	font-size: 28rpx;
	color: #8c8c8c;
	margin-right: 16rpx;
}

.score-num {
	font-size: 48rpx;
	font-weight: 700;
}

.score-num--ok {
	color: #3278ee;
}

.score-num--bad {
	color: #ff4d4f;
}

.info-row {
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	padding: 16rpx 0;
	border-top: 1rpx solid #f0f0f0;
}

.info-label {
	font-size: 28rpx;
	color: #8c8c8c;
}

.info-value {
	font-size: 28rpx;
	color: #1a1a1a;
}
</style>
