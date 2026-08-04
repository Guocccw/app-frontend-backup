<template>
	<view class="page">
		<custom-nav-bar :title="$t('trainingRecords.examDetailTitle')" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view class="title-bar">
			<text class="title-bar-text">{{ examTitle }}</text>
		</view>

		<view class="header-panel">
			<view class="toolbar">
				<view class="search-box">
					<uni-icons class="search-icon" type="search" size="18" color="#b8c1cc" />
					<input class="search-input" type="text" confirm-type="search" :placeholder="$t('trainingRecords.searchNamePh')"
						placeholder-class="search-placeholder" v-model="nameKeyword" @confirm="onSearchConfirm" />
				</view>
			</view>

			<view class="tabs">
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === '' }" @tap="onFilterTabTap('')">
					<text class="tab-text">{{ $t('common.all') }}</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === 'qualified' }"
					@tap="onFilterTabTap('qualified')">
					<text class="tab-text">{{ $t('common.qualified') }}</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === 'unqualified' }"
					@tap="onFilterTabTap('unqualified')">
					<text class="tab-text">{{ $t('common.unqualified') }}</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === 'to_be_marked' }"
					@tap="onFilterTabTap('to_be_marked')">
					<text class="tab-text">{{ $t('trainingRecords.tabToBeMarked') }}</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === 'todo' }" @tap="onFilterTabTap('todo')">
					<text class="tab-text">{{ $t('trainingRecords.tabUndone') }}</text>
				</view>
			</view>
		</view>

		<view class="list-body">
			<z-paging
				v-if="listReady"
				:key="pagingKey"
				ref="pagingRef"
				v-model="resultList"
				class="list-paging"
				:fixed="false"
				:auto="true"
				:default-page-size="pageSize"
				:safe-area-inset-bottom="true"
				:loading-more-default-text="$t('common.loadingMore')"
				:loading-more-no-more-text="$t('common.noMore')"
				@query="queryList"
			>
				<view class="list-inner">
					<view v-for="row in resultList" :key="row.id" class="result-card">
						<view class="card-row card-row--top">
							<text class="dept">{{ row.deptName || '--' }}</text>
							<view class="status-tag" :class="'status-tag--' + row.resultStatus">
								{{ resultLabel(row.resultStatus) }}
							</view>
						</view>
						<view class="card-row card-row--mid">
							<text class="time-spent">{{ $t('trainingRecords.timeSpent', { time: row.timeSpent }) }}</text>
							<view class="score-wrap">
								<text class="score-num" :class="scoreClass(row)">{{ scoreNumber(row) }}</text>
								<text class="score-unit" :class="scoreClass(row)">{{ $t('trainingRecords.scoreUnit') }}</text>
							</view>
						</view>
						<view class="user-row">
							<view class="user-avatar">
								<uni-icons type="person-filled" size="22" color="#ffffff" />
							</view>
							<text class="user-name">{{ row.userName || '--' }}</text>
						</view>
					</view>
				</view>
				<template #empty>
					<view class="empty-tip">
						<text class="empty-tip-text">{{ $t('trainingRecords.emptyMember') }}</text>
					</view>
				</template>
			</z-paging>
		</view>
	</view>
  <custom-global-modal />
</template>

<script setup>

import { ref, computed, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import {
	ARCHIVE_PAGE_SIZE,
	EXAM_DETAIL_STATUS_LABEL,
	EXAM_DETAIL_TAB_STATUS,
	buildListParams,
	mapExamDetailRow,
} from '@/utils/training-archives.js';

const { t } = useI18n();

const userStore = userInfoStore();
const orgId = computed(() => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || '');

const archiveItem = ref(null);
const examTitle = ref('');
const nameKeyword = ref('');
const filterTab = ref('');

const resultList = ref([]);
const listReady = ref(false);
const pagingKey = ref(0);
const pagingRef = ref(null);
const pageSize = ARCHIVE_PAGE_SIZE;

const buildQueryChildren = () => {
	const children = [
		{
			property: 'taskId',
			value: [archiveItem.value?.id],
			operator: 'EQ',
			connect: 'SINGLE',
			children: null,
		},
	];

	const statuses = EXAM_DETAIL_TAB_STATUS[filterTab.value];
	if (statuses?.length) {
		children.push({
			property: 'examStatus',
			value: statuses,
			operator: 'IN',
			connect: 'SINGLE',
			children: null,
		});
	}

	const k = nameKeyword.value.trim();
	if (k) {
		children.push({
			property: 'examAccountName',
			value: [k],
			operator: 'LIKE',
			connect: 'SINGLE',
			children: null,
		});
	}

	return children;
};

function reloadPaging() {
	nextTick(() => {
		const paging = pagingRef.value;
		if (paging && typeof paging.reload === 'function') {
			paging.reload().catch(() => {});
			return;
		}
		pagingKey.value += 1;
	});
}

async function queryList(pageNo, pageSizeParam) {
	if (!archiveItem.value?.id || !orgId.value) {
		pagingRef.value?.complete([]);
		return;
	}
	try {
		const params = buildListParams(orgId.value, pageNo - 1, buildQueryChildren());
		if (pageSizeParam && pageSizeParam !== pageSize) {
			params.page.size = pageSizeParam;
		}
		const res = await API.trainingRecords.examAccountViewStatistic(params);
		if (res.status !== 'success') throw new Error('request failed');
		const rows = (res.data || []).map(mapExamDetailRow);
		const total = res.pageable?.totalElements ?? -1;
		const paging = pagingRef.value;
		if (total >= 0 && paging && typeof paging.completeByTotal === 'function') {
			paging.completeByTotal(rows, total);
		} else {
			paging?.complete(rows);
		}
	} catch (e) {
		showNoticeModal({ title: t('trainingRecords.examDetailLoadFail'), icon: 'none' });
		pagingRef.value?.complete(false);
	}
}

const onFilterTabTap = (tab) => {
	if (filterTab.value === tab) return;
	filterTab.value = tab;
	reloadPaging();
};

const onSearchConfirm = () => reloadPaging();

onLoad((options) => {
	if (!options?.item) return;
	try {
		archiveItem.value = JSON.parse(decodeURIComponent(options.item));
		examTitle.value = archiveItem.value?.title || '';
		listReady.value = true;
	} catch (e) {
		console.error('解析考试档案项失败', e);
	}
});

const resultLabel = (s) => EXAM_DETAIL_STATUS_LABEL[s]?.() || '';

const scoreNumber = (row) => {
	if (row.score == null || row.score === '') return '--';
	return String(row.score);
};

/** 合格蓝色；待阅卷橙色；其余红色（对齐旧版 tag 色） */
const scoreClass = (row) => {
	if (row.examStatus === 'qualified') return 'score--primary';
	if (row.examStatus === 'to_be_marked') return 'score--warning';
	return 'score--danger';
};
</script>

<style lang="scss" scoped>
.page {
	display: flex;
	flex-direction: column;
	height: 100vh;
	background: #f5f5f5;
	box-sizing: border-box;
}

.title-bar {
	padding: 20rpx 24rpx;
	background: #e8ecf0;
}

.title-bar-text {
	font-size: 28rpx;
	color: #1a1a1a;
	line-height: 1.45;
	font-weight: 500;
}

.header-panel {
	background: #ffffff;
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
	justify-content: space-between;
	align-items: center;
	padding: 8rpx 16rpx 20rpx;
}

.tab-item {
	position: relative;
	flex: 1;
	display: flex;
	justify-content: center;
	padding: 8rpx 8rpx 16rpx;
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

.result-card {
	background: #ffffff;
	border-radius: 16rpx;
	padding: 24rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.result-card--active {
	opacity: 0.96;
}

.card-row {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.card-row--top {
	justify-content: space-between;
	gap: 16rpx;
}

.card-row--mid {
	justify-content: space-between;
	align-items: flex-end;
	margin-top: 16rpx;
	gap: 16rpx;
}

.dept {
	flex: 1;
	min-width: 0;
	font-size: 30rpx;
	font-weight: 600;
	color: #1a1a1a;
	line-height: 1.35;
}

.time-spent {
	flex: 1;
	min-width: 0;
	font-size: 24rpx;
	color: #8c8c8c;
	line-height: 1.3;
}

.user-row {
	margin-top: 20rpx;
	display: flex;
	flex-direction: row;
	align-items: center;
}

.user-avatar {
	width: 64rpx;
	height: 64rpx;
	border-radius: 50%;
	background: #3278ee;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.user-name {
	margin-left: 16rpx;
	font-size: 28rpx;
	color: #1a1a1a;
	font-weight: 500;
}

.status-tag {
	flex-shrink: 0;
	padding: 6rpx 16rpx;
	font-size: 22rpx;
	border-radius: 8rpx;
	color: #ffffff;
	line-height: 1.2;
}

.status-tag--passed {
	background: #8c8c8c;
}

.status-tag--to_be_marked {
	background: #fa8c16;
}

.status-tag--failed,
.status-tag--not_participated,
.status-tag--incomplete {
	background: #ff4d4f;
}

.score-wrap {
	flex-shrink: 0;
	display: flex;
	flex-direction: row;
	align-items: baseline;
}

.score-num {
	font-size: 48rpx;
	font-weight: 600;
	line-height: 1.1;
}

.score-unit {
	margin-left: 4rpx;
	font-size: 24rpx;
	font-weight: 500;
	line-height: 1.2;
}

.score--primary {
	color: #3278ee;
}

.score--danger {
	color: #ff4d4f;
}

.score--warning {
	color: #fa8c16;
}

.empty-tip {
	padding: 48rpx 0 32rpx;
	display: flex;
	justify-content: center;
}

.empty-tip-text {
	font-size: 28rpx;
	color: #b8c1cc;
}
</style>
