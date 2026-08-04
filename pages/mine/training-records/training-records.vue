<template>
	<view class="page">
		<custom-nav-bar :title="$t('trainingRecords.pageTitle')" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view class="archive-panel">
			<view class="panel-head">
				<text class="panel-title">{{ $t('trainingRecords.archiveStats') }}</text>
				<view class="panel-action" hover-class="panel-action--active" @tap="toggleMonthly">
					<text class="panel-action-text">{{ monthlyMode ? $t('trainingRecords.switchAllStats') : $t('trainingRecords.switchMonthlyStats') }}</text>
				</view>
			</view>
			<view class="stats-grid">
				<view class="stat-block">
					<text class="stat-label">{{ $t('trainingRecords.trainTotal') }}</text>
					<text class="stat-value">{{ topData.courseTaskNum || 0 }}</text>
				</view>
				<view class="stat-block">
					<text class="stat-label">{{ $t('trainingRecords.courseTotal') }}</text>
					<text class="stat-value">{{ Number(Number(topData.courseNum || 0).toFixed(0)) }}</text>
				</view>
				<view class="stat-block">
					<text class="stat-label">{{ $t('trainingRecords.examTotal') }}</text>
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
				<text class="tab-text">{{ $t('trainingRecords.tabTrainStats') }}</text>
			</view>
			<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'exam' }" @tap="onTabTap('exam')">
				<text class="tab-text">{{ $t('trainingRecords.tabExamStats') }}</text>
			</view>
		</view>

		<view class="list-body">
			<z-paging
				v-if="listReady && activeTab === 'train'"
				ref="trainPagingRef"
				v-model="trainList"
				class="list-paging"
				:fixed="false"
				:auto="true"
				:default-page-size="pageSize"
				:safe-area-inset-bottom="true"
				:empty-view-fixed="true"
				:empty-view-text="$t('common.noData')"
				:loading-more-default-text="$t('common.loadingMore')"
				:loading-more-no-more-text="$t('common.noMore')"
				@query="queryTrainList"
			>
				<view class="list-inner">
					<view v-for="item in trainList" :key="item.id" class="archive-card" hover-class="archive-card--active"
						@tap="onArchiveCardTap(item)">
						<view class="card-top">
							<text class="card-title">{{ item.title }}</text>
							<view class="status-tag" :class="'status-tag--' + item.status">{{ statusText(item.status) }}</view>
						</view>
						<text class="card-range">{{ item.dateRange }}</text>
						<view class="card-metrics">
							<view class="metric-col">
								<text class="metric-label">{{ $t('trainingRecords.totalPeople') }}</text>
								<text class="metric-num">{{ item.totalPeople }}</text>
							</view>
							<view class="metric-col">
								<text class="metric-label">{{ $t('trainingRecords.donePeople') }}</text>
								<text class="metric-num">{{ formatDonePeople(item) }}</text>
							</view>
							<view class="metric-col">
								<text class="metric-label">{{ $t('trainingRecords.completionRate') }}</text>
								<text class="metric-num" :class="{ 'metric-num--rate': item.rate != null }">{{ formatRateText(item.rate)
								}}</text>
							</view>
						</view>
					</view>
				</view>
			</z-paging>

			<z-paging
				v-if="listReady && activeTab === 'exam'"
				ref="examPagingRef"
				v-model="examList"
				class="list-paging"
				:fixed="false"
				:auto="true"
				:default-page-size="pageSize"
				:safe-area-inset-bottom="true"
				:empty-view-fixed="true"
				:empty-view-text="$t('common.noData')"
				:loading-more-default-text="$t('common.loadingMore')"
				:loading-more-no-more-text="$t('common.noMore')"
				@query="queryExamList"
			>
				<view class="list-inner">
					<view v-for="item in examList" :key="item.id" class="archive-card" hover-class="archive-card--active"
						@tap="onArchiveCardTap(item)">
						<view class="card-top">
							<text class="card-title">{{ item.title }}</text>
							<view class="status-tag" :class="'status-tag--' + item.status">{{ statusText(item.status) }}</view>
						</view>
						<text class="card-range">{{ item.dateRange }}</text>
						<view class="card-metrics card-metrics--exam">
							<view class="metric-col metric-col--exam">
								<text class="metric-label metric-label--exam-top">{{ $t('trainingRecords.totalPeople') }}</text>
								<text class="metric-num metric-num--exam">{{ item.totalPeople }}</text>
							</view>
							<view class="metric-col metric-col--exam">
								<text class="metric-label metric-label--exam-top">{{ $t('trainingRecords.donePeople') }}</text>
								<text class="metric-num metric-num--exam">{{ formatDonePeople(item) }}</text>
							</view>
							<view class="metric-col metric-col--exam">
								<text class="metric-label metric-label--exam-top">{{ $t('trainingRecords.avgScore') }}</text>
								<text class="metric-num metric-num--exam">{{ item.avgScore }}</text>
							</view>
							<view class="metric-col metric-col--exam">
								<text class="metric-label metric-label--exam-top">{{ $t('trainingRecords.completionRate') }}</text>
								<text class="metric-num metric-num--exam" :class="{ 'metric-num--rate': item.completionRate != null }">{{
									formatRateText(item.completionRate) }}</text>
							</view>
							<view class="metric-col metric-col--exam">
								<text class="metric-label metric-label--exam-top">{{ $t('trainingRecords.passRate') }}</text>
								<text class="metric-num metric-num--exam" :class="{ 'metric-num--rate': item.passRate != null }">{{
									formatRateText(item.passRate) }}</text>
							</view>
						</view>
					</view>
				</view>
			</z-paging>
		</view>
	</view>
  <custom-global-modal />
</template>

<script setup>

import { ref, computed, onMounted, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import {
	ARCHIVE_PAGE_SIZE,
	ARCHIVE_STATUS_LABEL,
	buildAndCondition,
	buildOrgBaseChildren,
	formatRateText,
	mapExamArchiveItem,
	mapTrainArchiveItem,
} from '@/utils/training-archives.js';

const { t } = useI18n();

const userStore = userInfoStore();
const orgId = computed(() => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || '');

const keyword = ref('');
const activeTab = ref('train');
const monthlyMode = ref(false);
const topData = ref({});

const trainList = ref([]);
const examList = ref([]);
const listReady = ref(false);
const trainPagingRef = ref(null);
const examPagingRef = ref(null);
const pageSize = ARCHIVE_PAGE_SIZE;

const searchPlaceholder = computed(() =>
	activeTab.value === 'train'
		? t('trainingRecords.searchTrainPh')
		: t('trainingRecords.searchExamPh')
);

function buildListRequest(pageNo, pageSizeParam, tab) {
	return {
		page: {
			orders: [{ property: 'id', direction: 'DESC' }],
			page: pageNo - 1,
			size: pageSizeParam || pageSize,
		},
		condition: buildAndCondition(
			buildOrgBaseChildren(orgId.value, (() => {
				const k = keyword.value.trim();
				if (!k) return [];
				const property = tab === 'train' ? 'taskName' : 'examName';
				return [{ property, value: [k], operator: 'LIKE', connect: 'SINGLE', children: null }];
			})())
		),
		addition: null,
	};
}

function getActivePagingRef() {
	return activeTab.value === 'train' ? trainPagingRef.value : examPagingRef.value;
}

function completePaging(pagingRef, rows, total) {
	const paging = pagingRef.value;
	if (!paging) return;
	if (total >= 0 && typeof paging.completeByTotal === 'function') {
		paging.completeByTotal(rows, total);
		return;
	}
	if (typeof paging.complete === 'function') {
		paging.complete(rows);
	}
}

function reloadPaging() {
	nextTick(() => {
		const paging = getActivePagingRef();
		if (paging && typeof paging.reload === 'function') {
			paging.reload().catch(() => {});
		}
	});
}

async function queryTrainList(pageNo, pageSizeParam) {
	if (!orgId.value) {
		trainPagingRef.value?.complete([]);
		return;
	}
	try {
		if (pageNo === 1) {
			fetchArchivesOverView();
		}
		const res = await API.trainingRecords.findArchivesCourseTask(
			buildListRequest(pageNo, pageSizeParam, 'train')
		);
		if (res.status !== 'success') throw new Error('request failed');
		const rows = (res.data || []).map(mapTrainArchiveItem);
		const total = res.pageable?.totalElements ?? -1;
		completePaging(trainPagingRef, rows, total);
	} catch (e) {
		showNoticeModal({ title: t('trainingRecords.trainListLoadFail'), icon: 'none' });
		trainPagingRef.value?.complete(false);
	}
}

async function queryExamList(pageNo, pageSizeParam) {
	if (!orgId.value) {
		examPagingRef.value?.complete([]);
		return;
	}
	try {
		if (pageNo === 1) {
			fetchArchivesOverView();
		}
		const res = await API.trainingRecords.searchPost(
			buildListRequest(pageNo, pageSizeParam, 'exam')
		);
		if (res.status !== 'success') throw new Error('request failed');
		const rows = (res.data || []).map(mapExamArchiveItem);
		const total = res.pageable?.totalElements ?? -1;
		completePaging(examPagingRef, rows, total);
	} catch (e) {
		showNoticeModal({ title: t('trainingRecords.examListLoadFail'), icon: 'none' });
		examPagingRef.value?.complete(false);
	}
}

const fetchArchivesOverView = async () => {
	try {
		const viewType = monthlyMode.value ? 'month' : 'all';
		const res = await API.trainingRecords.getArchivesOverView(viewType);
		if (res.status === 'success') {
			topData.value = res.data || {};
		}
	} catch (e) {
		showNoticeModal({ title: t('trainingRecords.statsLoadFail'), icon: 'none' });
	}
};

const onTabTap = (tab) => {
	if (activeTab.value === tab) return;
	activeTab.value = tab;
};

const onSearchConfirm = () => reloadPaging();

onMounted(() => {
	fetchArchivesOverView();
	listReady.value = true;
});

/** 与旧版 top.js 一致：仅切换统计总览，不刷新列表 */
const toggleMonthly = () => {
	monthlyMode.value = !monthlyMode.value;
	fetchArchivesOverView();
};

const statusText = (status) => ARCHIVE_STATUS_LABEL[status]?.() || '';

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

.list-body {
	flex: 1;
	min-height: 0;
	height: 0;
	display: flex;
	flex-direction: column;
	background: #f5f5f5;
}

.list-paging {
	flex: 1;
	width: 100%;
	height: 100%;
	min-height: 0;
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
</style>
