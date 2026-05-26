<template>
	<view class="page">
		<custom-nav-bar title="查看详情" :show-back="true" bg-color="#ffffff" :blur="false" />

		<scroll-view class="main-scroll" scroll-y :show-scrollbar="false">
			<view class="summary-card">
				<view class="summary-head">
					<text class="summary-title">{{ summary.subject }}</text>
					<view class="summary-badge" :class="summary.qualified ? 'summary-badge--ok' : 'summary-badge--no'">
						<text class="summary-badge-text">{{ summary.qualified ? '已合格' : '未合格' }}</text>
					</view>
				</view>

				<view class="info-table">
					<view class="table-row">
						<view class="cell cell--label"><text class="cell-label-text">姓名</text></view>
						<view class="cell cell--value"><text class="cell-value-text">{{ summary.userName }}</text></view>
						<view class="cell cell--label"><text class="cell-label-text">成绩</text></view>
						<view class="cell cell--value">
							<text class="cell-value-text cell-value-text--score"
								:class="summary.qualified ? 'cell-value-text--score-ok' : 'cell-value-text--score-bad'">{{ summary.scoreDisplay }}</text>
						</view>
					</view>
					<view class="table-row">
						<view class="cell cell--label"><text class="cell-label-text">试卷总分</text></view>
						<view class="cell cell--value"><text class="cell-value-text">{{ summary.totalScore }}</text></view>
						<view class="cell cell--label"><text class="cell-label-text">合格分数</text></view>
						<view class="cell cell--value"><text class="cell-value-text">{{ summary.passScore }}</text></view>
					</view>
				</view>
			</view>

			<text class="section-title">考试详情</text>

			<view class="attempt-list">
				<view v-for="(a, idx) in attemptList" :key="idx" class="attempt-card" hover-class="attempt-card--active">
					<view class="attempt-top">
						<view class="attempt-left">
							<text class="attempt-duration">用时：{{ a.duration }}</text>
							<text class="attempt-submit">提交时间：{{ a.submitTime }}</text>
						</view>
						<view class="attempt-right">
							<view class="attempt-tag" :class="a.passed ? 'attempt-tag--ok' : 'attempt-tag--no'">
								<text class="attempt-tag-text">{{ a.passed ? '合格' : '不合格' }}</text>
							</view>
							<text class="attempt-score" :class="a.passed ? 'attempt-score--ok' : 'attempt-score--no'">{{ a.scoreText }}</text>
						</view>
					</view>
					<view class="attempt-stats">
						<view class="stat-item">
							<text class="stat-label">正确题数</text>
							<text class="stat-val">{{ a.correct }}</text>
						</view>
						<view class="stat-item">
							<text class="stat-label">错误题数</text>
							<text class="stat-val">{{ a.wrong }}</text>
						</view>
						<view class="stat-item">
							<text class="stat-label">未做题数</text>
							<text class="stat-val">{{ a.unanswered }}</text>
						</view>
					</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';

const summary = reactive({
	subject: '入职培训考试',
	userName: '张三',
	scoreDisplay: '88',
	totalScore: '100',
	passScore: '60',
	qualified: true,
});

const attemptList = ref([
	{
		duration: '14:30″',
		submitTime: '2021/05/30 08:30',
		passed: true,
		scoreText: '88分',
		correct: 10,
		wrong: 18,
		unanswered: 8,
	},
	{
		duration: '14:30″',
		submitTime: '2021/05/30 08:30',
		passed: false,
		scoreText: '48分',
		correct: 10,
		wrong: 18,
		unanswered: 8,
	},
]);

onLoad((options) => {
	if (options?.userName) {
		summary.userName = decodeURIComponent(options.userName);
	}
	if (options?.subject) {
		summary.subject = decodeURIComponent(options.subject);
	}
	if (options?.total != null && options.total !== '') {
		summary.totalScore = String(options.total);
	}
	if (options?.pass != null && options.pass !== '') {
		summary.passScore = String(options.pass);
	}
	const q = options?.qualified;
	if (q === '1' || q === 'true') {
		summary.qualified = true;
	} else if (q === '0' || q === 'false') {
		summary.qualified = false;
	}
	if (options?.score != null && options.score !== '') {
		summary.scoreDisplay = String(options.score);
	} else if (summary.qualified) {
		summary.scoreDisplay = '88';
	} else {
		summary.scoreDisplay = '0';
	}
});
</script>

<style lang="scss" scoped>
.page {
	display: flex;
	flex-direction: column;
	height: 100vh;
	background: $appBgColor;
	box-sizing: border-box;
}

.main-scroll {
	flex: 1;
	height: 0;
	box-sizing: border-box;
	padding: 16rpx 24rpx calc(32rpx + env(safe-area-inset-bottom));
}

.summary-card {
	background: #ffffff;
	border-radius: 16rpx;
	padding: 28rpx 24rpx 24rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.summary-head {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
	margin-bottom: 24rpx;
}

.summary-title {
	flex: 1;
	min-width: 0;
	font-size: 32rpx;
	font-weight: 600;
	color: #1a1a1a;
	line-height: 1.35;
}

.summary-badge {
	padding: 8rpx 20rpx;
	border-radius: 8rpx;
	flex-shrink: 0;
}

.summary-badge--ok {
	background: #42c795;
}

.summary-badge--no {
	background: #f56c6c;
}

.summary-badge-text {
	font-size: 24rpx;
	color: #ffffff;
	font-weight: 500;
}

.info-table {
	border: 1rpx solid #e8e8e8;
	border-radius: 8rpx;
	overflow: hidden;
}

.table-row {
	display: flex;
	flex-direction: row;
	border-top: 1rpx solid #e8e8e8;
}

.table-row:first-child {
	border-top: none;
}

.cell {
	flex: 1;
	min-width: 0;
	padding: 20rpx 12rpx;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: center;
	border-left: 1rpx solid #e8e8e8;
}

.cell:first-child {
	border-left: none;
}

.cell--label {
	background: #eaf4ff;
}

.cell--value {
	background: #ffffff;
}

.cell-label-text {
	font-size: 24rpx;
	color: #8c8c8c;
	text-align: center;
	line-height: 1.3;
}

.cell-value-text {
	font-size: 28rpx;
	color: #1a1a1a;
	font-weight: 500;
	text-align: center;
}

.cell-value-text--score {
	font-weight: 600;
	color: #42c795;
}

.cell-value-text--score-ok {
	color: #42c795;
}

.cell-value-text--score-bad {
	color: #f56c6c;
}

.section-title {
	display: block;
	margin: 28rpx 0 16rpx 4rpx;
	font-size: 26rpx;
	color: #8c8c8c;
}

.attempt-list {
	display: flex;
	flex-direction: column;
	gap: 24rpx;
}

.attempt-card {
	background: #ffffff;
	border-radius: 16rpx;
	padding: 24rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.attempt-card--active {
	opacity: 0.96;
}

.attempt-top {
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	align-items: flex-start;
	gap: 20rpx;
}

.attempt-left {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.attempt-duration {
	font-size: 32rpx;
	font-weight: 600;
	color: #1a1a1a;
	line-height: 1.35;
}

.attempt-submit {
	margin-top: 12rpx;
	font-size: 24rpx;
	color: #8c8c8c;
	line-height: 1.35;
}

.attempt-right {
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-items: flex-end;
	gap: 16rpx;
}

.attempt-tag {
	padding: 6rpx 18rpx;
	border-radius: 8rpx;
}

.attempt-tag--ok {
	background: #42c795;
}

.attempt-tag--no {
	background: #f56c6c;
}

.attempt-tag-text {
	font-size: 22rpx;
	color: #ffffff;
	font-weight: 500;
}

.attempt-score {
	font-size: 44rpx;
	font-weight: 700;
	line-height: 1.2;
}

.attempt-score--ok {
	color: #409eff;
}

.attempt-score--no {
	color: #f56c6c;
}

.attempt-stats {
	margin-top: 24rpx;
	padding-top: 20rpx;
	border-top: 1rpx solid #f0f0f0;
	display: flex;
	flex-direction: row;
	justify-content: space-between;
}

.stat-item {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8rpx;
}

.stat-label {
	font-size: 22rpx;
	color: #8c8c8c;
}

.stat-val {
	font-size: 28rpx;
	color: #1a1a1a;
	font-weight: 500;
}
</style>
