<template>
	<view class="page">
		<custom-nav-bar :title="$t('trainingRecords.trainDetailTitle')" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view class="title-bar">
			<text class="title-bar-text">{{ trainingTitle }}</text>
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
				<view class="tab-item" :class="{ 'tab-item--active': statusTab === 'all' }" @tap="onStatusTabTap('all')">
					<text class="tab-text">{{ $t('common.all') }}</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': statusTab === 'done' }" @tap="onStatusTabTap('done')">
					<text class="tab-text">{{ $t('common.completed') }}</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': statusTab === 'undone' }"
					@tap="onStatusTabTap('undone')">
					<text class="tab-text">{{ $t('trainingRecords.tabUndone') }}</text>
				</view>
			</view>
		</view>

		<view class="list-body">
			<z-paging
				v-if="listReady"
				:key="pagingKey"
				ref="pagingRef"
				v-model="memberList"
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
					<view v-for="row in memberList" :key="row.id" class="record-card">
						<view class="card-row card-row--top">
							<text class="dept">{{ row.department }}</text>
							<view class="status-tag" :class="'status-tag--' + row.status">{{ statusLabel(row.status) }}</view>
						</view>
						<text class="time-text">{{ row.timestamp }}</text>
						<view class="user-row">
							<view class="user-avatar">
								<uni-icons type="person-filled" size="22" color="#ffffff" />
							</view>
							<text class="user-name">{{ row.userName }}</text>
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
	TRAINEE_STATUS_LABEL,
	TRAINEE_TAB_STATUS,
	buildListParams,
	mapTraineeDetailRow,
} from '@/utils/training-archives.js';

const { t } = useI18n();

const userStore = userInfoStore();
const orgId = computed(() => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || '');

const archiveItem = ref(null);
const trainingTitle = ref('');
const nameKeyword = ref('');
const statusTab = ref('all');

const memberList = ref([]);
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

	const statuses = TRAINEE_TAB_STATUS[statusTab.value];
	if (statuses?.length) {
		children.push({
			property: 'traineeStatus',
			value: statuses,
			operator: 'IN',
			connect: 'SINGLE',
			children: null,
		});
	}

	const k = nameKeyword.value.trim();
	if (k) {
		children.push({
			property: 'traineeName',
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
		const res = await API.trainingRecords.searchTraineeDetailPage(params);
		if (res.status !== 'success') throw new Error('request failed');
		const rows = (res.data || []).map(mapTraineeDetailRow);
		const total = res.pageable?.totalElements ?? -1;
		const paging = pagingRef.value;
		if (total >= 0 && paging && typeof paging.completeByTotal === 'function') {
			paging.completeByTotal(rows, total);
		} else {
			paging?.complete(rows);
		}
	} catch (e) {
		showNoticeModal({ title: t('trainingRecords.trainDetailLoadFail'), icon: 'none' });
		pagingRef.value?.complete(false);
	}
}

const onStatusTabTap = (tab) => {
	if (statusTab.value === tab) return;
	statusTab.value = tab;
	reloadPaging();
};

const onSearchConfirm = () => reloadPaging();

onLoad((options) => {
	if (!options?.item) return;
	try {
		archiveItem.value = JSON.parse(decodeURIComponent(options.item));
		trainingTitle.value = archiveItem.value?.title || '';
		listReady.value = true;
	} catch (e) {
		console.error('解析培训档案项失败', e);
	}
});

const statusLabel = (status) => TRAINEE_STATUS_LABEL[status]?.() || '';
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
	justify-content: space-around;
	align-items: center;
	padding: 8rpx 32rpx 20rpx;
}

.tab-item {
	position: relative;
	padding: 8rpx 24rpx 16rpx;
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

.record-card {
	background: #ffffff;
	border-radius: 16rpx;
	padding: 24rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.record-card--active {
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

.dept {
	flex: 1;
	min-width: 0;
	font-size: 30rpx;
	font-weight: 600;
	color: #1a1a1a;
	line-height: 1.35;
}

.status-tag {
	flex-shrink: 0;
	padding: 6rpx 16rpx;
	font-size: 22rpx;
	border-radius: 8rpx;
	color: #ffffff;
	line-height: 1.2;
}

.status-tag--completed {
	background: #8c8c8c;
}

.status-tag--in_progress {
	background: #fa8c16;
}

.status-tag--not_started {
	background: #ff4d4f;
}

.time-text {
	display: block;
	margin-top: 16rpx;
	font-size: 24rpx;
	color: #8c8c8c;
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
