<template>
	<view class="page">
		<custom-nav-bar title="培训考试档案" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view class="archive-panel">
			<view class="panel-head">
				<text class="panel-title">档案统计</text>
				<view class="panel-action" hover-class="panel-action--active" @tap="toggleMonthly">
					<text class="panel-action-text">{{ monthlyMode ? '切换全部统计' : '切换当月统计' }}</text>
				</view>
			</view>
			<view class="stats-grid">
				<view class="stat-block">
					<text class="stat-label">培训总数</text>
					<text class="stat-value">{{ topData.courseTaskNum || 0 }}</text>
				</view>
				<view class="stat-block">
					<text class="stat-label">课程总数</text>
					<text class="stat-value">{{ Number(Number(topData.courseNum || 0).toFixed(0)) }}</text>
				</view>
				<view class="stat-block">
					<text class="stat-label">考试总数</text>
					<text class="stat-value">{{ Number(Number(topData.trainExamTaskNum || 0).toFixed(0)) }}</text>
				</view>
			</view>
		</view>

		<view class="filter-bar">
			<view class="search-box">
				<uni-icons class="search-icon" type="search" size="18" color="#b8c1cc" />
				<input class="search-input" type="text" confirm-type="search" :placeholder="searchPlaceholder"
					placeholder-class="search-placeholder" v-model="keyword" @confirm="onSearchConfirm" />
			</view>
		</view>

		<view class="tabs">
			<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'train' }" @tap="onTabTap('train')">
				<text class="tab-text">培训统计</text>
			</view>
			<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'exam' }" @tap="onTabTap('exam')">
				<text class="tab-text">考试统计</text>
			</view>
		</view>

		<!-- 仅 Tab 下列表区域可滚动、下拉刷新与上拉加载 -->
		<scroll-view class="list-scroll" scroll-y :show-scrollbar="false" refresher-enabled
			:refresher-triggered="isRefreshing" @refresherrefresh="onRefresh" @refresherrestore="onRefreshRestore"
			@scrolltolower="loadMore">
			<view class="list-inner">
				<view v-for="item in displayList" :key="item.id" class="archive-card" hover-class="archive-card--active"
					@tap="onArchiveCardTap(item)">
					<view class="card-top">
						<text class="card-title">{{ item.title }}</text>
						<view class="status-tag" :class="'status-tag--' + item.status">{{ statusText(item.status) }}</view>
					</view>
					<text class="card-range">{{ item.dateRange }}</text>
					<view v-if="activeTab === 'train'" class="card-metrics">
						<view class="metric-col">
							<text class="metric-label">总人数</text>
							<text class="metric-num">{{ item.totalPeople }}</text>
						</view>
						<view class="metric-col">
							<text class="metric-label">已完成人数</text>
							<text class="metric-num">{{ formatDonePeople(item) }}</text>
						</view>
						<view class="metric-col">
							<text class="metric-label">完成率</text>
							<text class="metric-num" :class="{ 'metric-num--rate': item.rate != null }">{{ formatRateText(item.rate)
							}}</text>
						</view>
					</view>
					<view v-else class="card-metrics card-metrics--exam">
						<view class="metric-col metric-col--exam">
							<text class="metric-label metric-label--exam-top">总人数</text>
							<text class="metric-num metric-num--exam">{{ item.totalPeople }}</text>
						</view>
						<view class="metric-col metric-col--exam">
							<text class="metric-label metric-label--exam-top">已完成人数</text>
							<text class="metric-num metric-num--exam">{{ formatDonePeople(item) }}</text>
						</view>
						<view class="metric-col metric-col--exam">
							<text class="metric-label metric-label--exam-top">平均分</text>
							<text class="metric-num metric-num--exam">{{ item.avgScore }}</text>
						</view>
						<view class="metric-col metric-col--exam">
							<text class="metric-label metric-label--exam-top">完成率</text>
							<text class="metric-num metric-num--exam" :class="{ 'metric-num--rate': item.completionRate != null }">{{
								formatRateText(item.completionRate) }}</text>
						</view>
						<view class="metric-col metric-col--exam">
							<text class="metric-label metric-label--exam-top">合格率</text>
							<text class="metric-num metric-num--exam" :class="{ 'metric-num--rate': item.passRate != null }">{{
								formatRateText(item.passRate) }}</text>
						</view>
					</view>
				</view>
				<view v-if="!listLoading && !displayList.length" class="empty-tip">
					<text class="empty-tip-text">暂无数据</text>
				</view>
			</view>
			<view class="scroll-bottom-space" />
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import {
	ARCHIVE_STATUS_LABEL,
	fetchArchivePage,
	formatRateText,
	mapExamArchiveItem,
	mapTrainArchiveItem,
} from '@/utils/training-archives.js';

const userStore = userInfoStore();
const orgId = computed(() => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || '');

const keyword = ref('');
const activeTab = ref('train');
const monthlyMode = ref(false);
const topData = ref({});

const trainList = ref([]);
const examList = ref([]);
const displayList = computed(() => (activeTab.value === 'train' ? trainList.value : examList.value));

const searchPlaceholder = computed(() =>
	activeTab.value === 'train' ? '请输入培训名称' : '请输入考试名称'
);

const trainPage = ref(0);
const examPage = ref(0);
const trainNoMore = ref(false);
const examNoMore = ref(false);
const listLoading = ref(false);
const loadMoreLoading = ref(false);
const isRefreshing = ref(false);

const buildSearchChildren = () => {
	const k = keyword.value.trim();
	if (!k) return [];
	const property = activeTab.value === 'train' ? 'taskName' : 'examName';
	return [{ property, value: [k], operator: 'LIKE', connect: 'SINGLE', children: null }];
};

const fetchArchivesOverView = async () => {
	try {
		const viewType = monthlyMode.value ? 'month' : 'all';
		const res = await API.trainingRecords.getArchivesOverView(viewType);
		if (res.status === 'success') {
			topData.value = res.data || {};
		}
	} catch (e) {
		uni.showToast({ title: '档案统计加载失败', icon: 'none' });
	}
};

const loadTrainList = async (isRefresh) => {
	listLoading.value = trainPage.value === 0;
	try {
		await fetchArchivePage({
			request: API.trainingRecords.findArchivesCourseTask,
			orgId: orgId.value,
			pageNo: trainPage,
			extraChildren: buildSearchChildren(),
			mapRow: mapTrainArchiveItem,
			isRefresh,
			list: trainList,
			noMore: trainNoMore,
		});
	} catch (e) {
		uni.showToast({ title: '培训列表加载失败', icon: 'none' });
	} finally {
		listLoading.value = false;
	}
};

const loadExamList = async (isRefresh) => {
	listLoading.value = examPage.value === 0;
	try {
		await fetchArchivePage({
			request: API.trainingRecords.searchPost,
			orgId: orgId.value,
			pageNo: examPage,
			extraChildren: buildSearchChildren(),
			mapRow: mapExamArchiveItem,
			isRefresh,
			list: examList,
			noMore: examNoMore,
		});
	} catch (e) {
		uni.showToast({ title: '考试列表加载失败', icon: 'none' });
	} finally {
		listLoading.value = false;
	}
};

const reloadCurrentList = async (isRefresh = false) => {
	if (activeTab.value === 'train') {
		await loadTrainList(isRefresh);
		return;
	}
	await loadExamList(isRefresh);
};

const onTabTap = (tab) => {
	if (activeTab.value === tab) return;
	activeTab.value = tab;
	reloadCurrentList(true);
};

const onSearchConfirm = () => reloadCurrentList(true);

const onRefresh = async () => {
	isRefreshing.value = true;
	try {
		await Promise.all([fetchArchivesOverView(), reloadCurrentList(true)]);
	} finally {
		isRefreshing.value = false;
	}
};

const onRefreshRestore = () => {
	isRefreshing.value = false;
};

const loadMore = async () => {
	const noMore = activeTab.value === 'train' ? trainNoMore.value : examNoMore.value;
	if (noMore || loadMoreLoading.value || listLoading.value) return;
	loadMoreLoading.value = true;
	try {
		await reloadCurrentList(false);
	} finally {
		loadMoreLoading.value = false;
	}
};

onMounted(() => {
	fetchArchivesOverView();
	reloadCurrentList(true);
});

/** 与旧版 top.js 一致：仅切换统计总览，不刷新列表 */
const toggleMonthly = () => {
	monthlyMode.value = !monthlyMode.value;
	fetchArchivesOverView();
};

const statusText = (status) => ARCHIVE_STATUS_LABEL[status] || '';

const formatCount = (v) => (v == null ? '--' : String(v));

const formatDonePeople = (item) => {
	if (item.status === 'not_started') return '--';
	return formatCount(item.donePeople);
};

const onArchiveCardTap = (item) => {
	const itemQuery = encodeURIComponent(JSON.stringify(item));
	const path =
		activeTab.value === 'train'
			? '/pages/mine/training-records/training-details/training-details'
			: '/pages/mine/training-records/exam-details/exam-details';
	uni.navigateTo({ url: `${path}?item=${itemQuery}` });
};
</script>

<style lang="scss" scoped>
/* 设计稿：浅灰页面底 + 白卡片列表，统计/搜索/Tab 为顶部白色区域 */
.page {
	display: flex;
	flex-direction: column;
	height: 100vh;
	background: #f5f5f5;
	box-sizing: border-box;
}

.list-scroll {
	flex: 1;
	height: 0;
	box-sizing: border-box;
	background: #f5f5f5;
}

.list-inner {
	padding: 16rpx 24rpx 0;
}

.archive-panel {
	margin: 0;
	padding: 28rpx 32rpx 32rpx;
	background: #ffffff;
}

.panel-head {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 24rpx;
}

.panel-title {
	font-size: 32rpx;
	font-weight: 600;
	color: #333333;
}

/* 设计稿：描边圆角胶囊按钮，灰字非实心蓝底 */
.panel-action {
	padding: 8rpx 20rpx;
	border: 1rpx solid #d9d9d9;
	border-radius: 32rpx;
	background: #ffffff;
}

.panel-action--active {
	opacity: 0.85;
}

.panel-action-text {
	font-size: 24rpx;
	color: #666666;
	line-height: 1.4;
}

.stats-grid {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
}

.stat-block {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 8rpx 4rpx 0;
}

.stat-label {
	font-size: 22rpx;
	color: #999999;
	text-align: center;
	line-height: 1.3;
}

.stat-value {
	margin-top: 12rpx;
	font-size: 36rpx;
	font-weight: 600;
	color: #333333;
	line-height: 1.2;
}

.filter-bar {
	padding: 20rpx 24rpx 12rpx;
	background: #ffffff;
}

.search-box {
	display: flex;
	align-items: center;
	height: 72rpx;
	padding: 0 24rpx;
	background: #f5f5f5;
	border-radius: 16rpx;
}

.search-icon {
	margin-right: 12rpx;
	flex-shrink: 0;
}

.search-input {
	flex: 1;
	height: 72rpx;
	font-size: 28rpx;
	color: #333333;
	min-width: 0;
}

.search-placeholder {
	color: #999999;
}

.tabs {
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
	padding: 4rpx 24rpx 16rpx;
	gap: 120rpx;
	background: #ffffff;
	border-bottom: 1rpx solid #f0f0f0;
}

.tab-item {
	position: relative;
	padding-bottom: 14rpx;
}

.tab-text {
	font-size: 30rpx;
	color: #999999;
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
	width: 56rpx;
	height: 6rpx;
	background: #3278ee;
	border-radius: 3rpx;
}

.scroll-bottom-space {
	height: calc(32rpx + env(safe-area-inset-bottom));
}

.archive-card {
	background: #ffffff;
	border-radius: 16rpx;
	padding: 28rpx 24rpx 32rpx;
	margin-bottom: 20rpx;
}

.archive-card--active {
	opacity: 0.96;
}

.card-top {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
}

.card-title {
	flex: 1;
	min-width: 0;
	font-size: 30rpx;
	font-weight: 600;
	color: #333333;
	line-height: 1.4;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.status-tag {
	flex-shrink: 0;
	padding: 4rpx 12rpx;
	font-size: 22rpx;
	border-radius: 8rpx;
	color: #ffffff;
	line-height: 1.3;
}

.status-tag--not_started {
	background: #ff4d4f;
}

.status-tag--in_progress {
	background: #fa8c16;
}

.status-tag--ended {
	background: #bfbfbf;
}

.card-range {
	display: block;
	margin-top: 12rpx;
	font-size: 24rpx;
	color: #999999;
}

.card-metrics {
	margin-top: 24rpx;
	padding-top: 24rpx;
	border-top: 1rpx solid #f0f0f0;
	display: flex;
	flex-direction: row;
	align-items: flex-start;
}

.metric-col {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	min-width: 0;
}

.metric-label {
	font-size: 22rpx;
	color: #999999;
	line-height: 1.3;
	text-align: center;
}

.metric-num {
	margin-top: 10rpx;
	font-size: 32rpx;
	font-weight: 600;
	color: #333333;
	line-height: 1.2;
	text-align: center;
}

.metric-num--rate {
	color: #ff4d4f;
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
	font-size: 22rpx;
	color: #999999;
	line-height: 1.2;
	text-align: center;
}

.metric-num--exam {
	margin-top: 0;
	font-size: 28rpx;
	font-weight: 600;
	color: #333333;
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
