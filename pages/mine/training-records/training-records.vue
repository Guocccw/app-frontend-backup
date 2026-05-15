<template>
	<view class="page">
		<custom-nav-bar title="培训考试档案" :show-back="true" bg-color="#ffffff" :blur="false" />

		<scroll-view class="main-scroll" scroll-y :show-scrollbar="false">
			<view class="archive-panel">
				<view class="panel-head">
					<text class="panel-title">档案统计</text>
					<view class="panel-action" hover-class="panel-action--active" @tap="toggleMonthly">
						<text class="panel-action-text">{{ monthlyMode ? '切换全部统计' : '切换当月统计' }}</text>
					</view>
				</view>
				<view class="stats-grid">
					<view v-for="(cell, idx) in archiveStats" :key="idx" class="stat-block">
						<text class="stat-value">{{ cell.value }}</text>
						<text class="stat-label">{{ cell.label }}</text>
					</view>
				</view>
			</view>

			<view class="toolbar">
				<view class="search-box">
					<uni-icons class="search-icon" type="search" size="18" color="#b8c1cc" />
					<input class="search-input" type="text" confirm-type="search" placeholder="搜索"
						placeholder-class="search-placeholder" v-model="keyword" />
				</view>
			</view>

			<view class="tabs">
				<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'train' }" @tap="activeTab = 'train'">
					<text class="tab-text">培训统计</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'exam' }" @tap="activeTab = 'exam'">
					<text class="tab-text">考试统计</text>
				</view>
			</view>

			<view class="list-wrap">
				<view v-for="item in filteredList" :key="item.id" class="archive-card" hover-class="archive-card--active"
					@tap="onArchiveCardTap(item)">
					<view class="card-top">
						<text class="card-title">{{ item.title }}</text>
						<view class="status-tag" :class="'status-tag--' + item.status">{{ statusText(item.status) }}</view>
					</view>
					<text class="card-range">{{ item.dateRange }}</text>
					<view v-if="activeTab === 'train'" class="card-metrics">
						<view class="metric-col">
							<text class="metric-num">{{ item.totalPeople }}</text>
							<text class="metric-label">总人数</text>
						</view>
						<view class="metric-col">
							<text class="metric-num">{{ formatCount(item.donePeople) }}</text>
							<text class="metric-label">已完成人数</text>
						</view>
						<view class="metric-col">
							<text class="metric-num metric-num--rate">{{ formatRate(item.rate) }}</text>
							<text class="metric-label">完成率</text>
						</view>
					</view>
					<view v-else class="card-metrics card-metrics--exam">
						<view class="metric-col metric-col--exam">
							<text class="metric-label metric-label--exam-top">总人数</text>
							<text class="metric-num metric-num--exam">{{ item.totalPeople }}</text>
						</view>
						<view class="metric-col metric-col--exam">
							<text class="metric-label metric-label--exam-top">已完成人数</text>
							<text class="metric-num metric-num--exam">{{ formatCount(item.donePeople) }}</text>
						</view>
						<view class="metric-col metric-col--exam">
							<text class="metric-label metric-label--exam-top">完成率</text>
							<text class="metric-num metric-num--exam"
								:class="{ 'metric-num--rate': item.completionRate != null }">{{ formatRate(item.completionRate) }}</text>
						</view>
						<view class="metric-col metric-col--exam">
							<text class="metric-label metric-label--exam-top">合格率</text>
							<text class="metric-num metric-num--exam"
								:class="{ 'metric-num--rate': item.passRate != null }">{{ formatRate(item.passRate) }}</text>
						</view>
					</view>
				</view>
				<view v-if="!filteredList.length" class="empty-tip">
					<text class="empty-tip-text">暂无数据</text>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, computed } from 'vue';

const keyword = ref('');
const activeTab = ref('train');
const monthlyMode = ref(false);

const statsAll = {
	hours: '4.32',
	learners: '20',
	trainings: '15',
	coursesA: '5',
	coursesB: '8',
};

const statsMonth = {
	hours: '1.20',
	learners: '8',
	trainings: '4',
	coursesA: '2',
	coursesB: '3',
};

const archiveStats = computed(() => {
	const s = monthlyMode.value ? statsMonth : statsAll;
	return [
		{ label: '总学时(小时)', value: s.hours },
		{ label: '学习人数', value: s.learners },
		{ label: '培训总数', value: s.trainings },
		{ label: '课程总数', value: s.coursesA },
		{ label: '课程总数', value: s.coursesB },
	];
});

const trainList = ref([
	{
		id: 't1',
		title: '安全考试实施培训实施培训实...',
		status: 'not_started',
		dateRange: '2021/05/30 - 2021/05/30',
		totalPeople: 100,
		donePeople: null,
		rate: null,
	},
	{
		id: 't2',
		title: '冀东铜川水泥2022考试',
		status: 'not_started',
		dateRange: '2021/05/30 - 2021/05/30',
		totalPeople: 100,
		donePeople: 30,
		rate: 30,
	},
	{
		id: 't3',
		title: '冀东铜川水泥2022考试',
		status: 'ended',
		dateRange: '2021/05/30 - 2021/05/30',
		totalPeople: 100,
		donePeople: 30,
		rate: 30,
	},
	{
		id: 't4',
		title: '冀东铜川水泥2022考试',
		status: 'in_progress',
		dateRange: '2021/05/30 - 2021/05/30',
		totalPeople: 100,
		donePeople: 30,
		rate: 30,
	},
]);

const examList = ref([
	{
		id: 'e1',
		title: '安全考试实施培训实施培训实施培训实施培训',
		status: 'not_started',
		dateRange: '2021/05/30 ~ 2021/05/30',
		totalPeople: 100,
		donePeople: null,
		completionRate: null,
		passRate: null,
	},
	{
		id: 'e2',
		title: '冀东铜川水泥2022考试',
		status: 'in_progress',
		dateRange: '2021/05/30 ~ 2021/05/30',
		totalPeople: 100,
		donePeople: 30,
		completionRate: 30,
		passRate: 30,
	},
]);

const currentList = computed(() => (activeTab.value === 'train' ? trainList.value : examList.value));

const filteredList = computed(() => {
	const k = keyword.value.trim();
	if (!k) return currentList.value;
	return currentList.value.filter((item) => item.title.includes(k));
});

const toggleMonthly = () => {
	monthlyMode.value = !monthlyMode.value;
};

const statusText = (status) => {
	const map = {
		not_started: '未开始',
		in_progress: '进行中',
		ended: '已结束',
	};
	return map[status] || '';
};

const formatCount = (v) => (v === null || v === undefined ? '--' : String(v));

const formatRate = (v) => (v === null || v === undefined ? '--' : `${v}%`);

const onArchiveCardTap = (item) => {
	if (activeTab.value === 'train') {
		uni.navigateTo({
			url: `/pages/mine/training-records/training-details/training-details?title=${encodeURIComponent(item.title)}`,
		});
		return;
	}
	uni.navigateTo({
		url: `/pages/mine/training-records/exam-details/exam-details?title=${encodeURIComponent(item.title)}`,
	});
};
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
}

.archive-panel {
	margin: 16rpx 24rpx 0;
	padding: 28rpx 24rpx 32rpx;
	background: #ffffff;
	border-radius: 16rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.panel-head {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 28rpx;
}

.panel-title {
	font-size: 32rpx;
	font-weight: 600;
	color: #1a1a1a;
}

.panel-action {
	padding: 10rpx 20rpx;
	background: #f2f4f7;
	border-radius: 32rpx;
}

.panel-action--active {
	opacity: 0.88;
}

.panel-action-text {
	font-size: 24rpx;
	color: #3278ee;
}

.stats-grid {
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
}

.stat-block {
	width: 33.33%;
	box-sizing: border-box;
	padding: 16rpx 8rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.stat-value {
	font-size: 34rpx;
	font-weight: 600;
	color: #1a1a1a;
	line-height: 1.2;
}

.stat-label {
	margin-top: 10rpx;
	font-size: 22rpx;
	color: #8c8c8c;
	text-align: center;
	line-height: 1.3;
}

.toolbar {
	padding: 24rpx 24rpx 12rpx;
}

.search-box {
	display: flex;
	align-items: center;
	height: 72rpx;
	padding: 0 24rpx;
	background: #f2f4f7;
	border-radius: 36rpx;
}

.search-icon {
	margin-right: 12rpx;
	flex-shrink: 0;
}

.search-input {
	flex: 1;
	height: 72rpx;
	font-size: 28rpx;
	color: #1a1a1a;
}

.search-placeholder {
	color: #b8c1cc;
}

.tabs {
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
	padding: 8rpx 24rpx 20rpx;
	gap: 120rpx;
}

.tab-item {
	position: relative;
	padding-bottom: 12rpx;
}

.tab-text {
	font-size: 30rpx;
	color: #8c8c8c;
}

.tab-item--active .tab-text {
	color: #3278ee;
	font-weight: 600;
}

.tab-item--active::after {
	content: '';
	position: absolute;
	left: 50%;
	bottom: 0;
	transform: translateX(-50%);
	width: 48rpx;
	height: 6rpx;
	background: #3278ee;
	border-radius: 3rpx;
}

.list-wrap {
	padding: 0 24rpx calc(32rpx + env(safe-area-inset-bottom));
}

.archive-card {
	background: #ffffff;
	border-radius: 16rpx;
	padding: 28rpx 24rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.archive-card--active {
	opacity: 0.96;
}

.card-top {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	justify-content: space-between;
	gap: 16rpx;
}

.card-title {
	flex: 1;
	min-width: 0;
	font-size: 30rpx;
	font-weight: 600;
	color: #1a1a1a;
	line-height: 1.4;
	overflow: hidden;
	text-overflow: ellipsis;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	line-clamp: 2;
}

.status-tag {
	flex-shrink: 0;
	padding: 6rpx 16rpx;
	font-size: 22rpx;
	border-radius: 8rpx;
	color: #ffffff;
	line-height: 1.2;
}

.status-tag--not_started {
	background: #ff4d4f;
}

.status-tag--in_progress {
	background: #fa8c16;
}

.status-tag--ended {
	background: #8c8c8c;
}

.card-range {
	display: block;
	margin-top: 16rpx;
	font-size: 24rpx;
	color: #8c8c8c;
}

.card-metrics {
	margin-top: 28rpx;
	display: flex;
	flex-direction: row;
	align-items: flex-start;
}

.metric-col {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.metric-num {
	font-size: 32rpx;
	font-weight: 600;
	color: #1a1a1a;
	line-height: 1.2;
}

.metric-num--rate {
	color: #ff4d4f;
}

.metric-label {
	margin-top: 10rpx;
	font-size: 22rpx;
	color: #8c8c8c;
}

.card-metrics--exam {
	align-items: stretch;
}

.metric-col--exam {
	flex: 1;
	min-width: 0;
	padding: 0 4rpx;
}

.metric-label--exam-top {
	margin-top: 0;
	margin-bottom: 8rpx;
	font-size: 20rpx;
	color: #8c8c8c;
	line-height: 1.2;
	text-align: center;
}

.metric-num--exam {
	font-size: 28rpx;
	font-weight: 600;
	color: #1a1a1a;
	line-height: 1.2;
	text-align: center;
	word-break: break-all;
}

.card-metrics--exam .metric-num--rate {
	color: #ff4d4f;
}

.empty-tip {
	padding: 48rpx 0 80rpx;
	display: flex;
	justify-content: center;
}

.empty-tip-text {
	font-size: 28rpx;
	color: #b8c1cc;
}
</style>
