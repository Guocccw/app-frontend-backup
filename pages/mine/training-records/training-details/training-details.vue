<template>
	<view class="page">
		<custom-nav-bar title="培训详情" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view class="title-bar">
			<text class="title-bar-text">{{ trainingTitle }}</text>
		</view>

		<view class="header-panel">
			<view class="toolbar">
				<view class="search-box">
					<uni-icons class="search-icon" type="search" size="18" color="#b8c1cc" />
					<input class="search-input" type="text" confirm-type="search" placeholder="请输入姓名"
						placeholder-class="search-placeholder" v-model="nameKeyword" @confirm="onSearchConfirm" />
				</view>
			</view>

			<view class="tabs">
				<view class="tab-item" :class="{ 'tab-item--active': statusTab === 'all' }" @tap="onStatusTabTap('all')">
					<text class="tab-text">全部</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': statusTab === 'done' }" @tap="onStatusTabTap('done')">
					<text class="tab-text">已完成</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': statusTab === 'undone' }"
					@tap="onStatusTabTap('undone')">
					<text class="tab-text">未完成</text>
				</view>
			</view>
		</view>

		<scroll-view class="list-scroll" scroll-y :show-scrollbar="false" :lower-threshold="120" refresher-enabled
			:refresher-triggered="isRefreshing" @refresherrefresh="onRefresh" @refresherrestore="onRefreshRestore"
			@scrolltolower="loadMore">
			<view class="list-inner">
				<view v-for="row in memberList" :key="row.id" class="record-card" hover-class="record-card--active"
					@tap="openViewDetail(row)">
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

				<view v-if="listLoading && !memberList.length" class="state-tip">
					<text class="state-tip-text">加载中...</text>
				</view>
				<view v-else-if="!memberList.length" class="empty-tip">
					<text class="empty-tip-text">暂无人员</text>
				</view>
				<view v-else-if="loadMoreLoading" class="state-tip">
					<text class="state-tip-text">加载中...</text>
				</view>
				<view v-else-if="listNoMore" class="state-tip">
					<text class="state-tip-text state-tip-text--muted">没有更多了</text>
				</view>
			</view>
			<view class="scroll-bottom-space" />
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';

const userStore = userInfoStore();
const userInfo = userStore.userInfo;
const orgId = computed(() => userInfo?.currentOrgId || userInfo?.orgUnit?.id || '');

const PAGE_SIZE = 15;

/** 列表页传入的档案卡片整项数据 */
const archiveItem = ref(null);
const trainingTitle = ref('');
const nameKeyword = ref('');
const statusTab = ref('all');

const memberList = ref([]);
const listPage = ref(0);
const listNoMore = ref(false);
const listLoading = ref(false);
const loadMoreLoading = ref(false);
const isRefreshing = ref(false);

/**
 * Tab -> traineeStatus 查询值（与旧版 archivesdetail getTrainDetail 一致）
 * 未完成含未学习、学习中
 */
const TAB_STATUS_MAP = {
	done: ['completed'],
	undone: ['unlearned', 'learning'],
};

/** 接口 traineeStatus -> 卡片展示态 */
const mapTraineeStatusToCard = (traineeStatus) => {
	if (traineeStatus === 'unlearned') return 'not_started';
	if (traineeStatus === 'learning') return 'in_progress';
	return 'completed';
};

/** 时间戳格式化为 YYYY/MM/DD HH:mm:ss（与设计稿一致） */
const formatDateTime = (ts) => {
	if (ts == null || ts === '') return '--';
	const n = Number(ts);
	if (!n) return '--';
	const d = new Date(n);
	if (Number.isNaN(d.getTime())) return '--';
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, '0');
	const day = String(d.getDate()).padStart(2, '0');
	const h = String(d.getHours()).padStart(2, '0');
	const min = String(d.getMinutes()).padStart(2, '0');
	const s = String(d.getSeconds()).padStart(2, '0');
	return `${y}/${m}/${day} ${h}:${min}:${s}`;
};

const mapApiRow = (item) => ({
	id: item.id,
	department: item.deptName || '--',
	userName: item.traineeName || '--',
	traineeStatus: item.traineeStatus,
	status: mapTraineeStatusToCard(item.traineeStatus),
	timestamp: formatDateTime(item.lastModifiedDate),
});

const buildQueryChildren = () => {
	const children = [
		{
			property: 'orgId',
			value: [orgId.value],
			operator: 'EQ',
			connect: 'SINGLE',
			children: null,
		},
		{
			property: 'isDelete',
			value: [false],
			operator: 'EQ',
			connect: 'SINGLE',
			children: null,
		},
		{
			property: 'taskId',
			value: [archiveItem.value?.id],
			operator: 'EQ',
			connect: 'SINGLE',
			children: null,
		},
	];

	const statuses = TAB_STATUS_MAP[statusTab.value];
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

const fetchSearchTraineeDetailPage = async (isRefresh = false) => {
	if (!archiveItem.value?.id) return;
	if (isRefresh) {
		listPage.value = 0;
		listNoMore.value = false;
		memberList.value = [];
	}
	if (listNoMore.value && !isRefresh) return;

	listLoading.value = listPage.value === 0;
	try {
		const params = {
			page: {
				orders: [{ property: 'id', direction: 'DESC' }],
				page: listPage.value,
				size: PAGE_SIZE,
			},
			condition: {
				property: null,
				value: null,
				type: null,
				operator: null,
				connect: 'AND',
				children: buildQueryChildren(),
			},
			addition: null,
		};
		const res = await API.trainingRecords.searchTraineeDetailPage(params);
		if (res.status !== 'success') {
			throw new Error('request failed');
		}
		const rows = (res.data || []).map(mapApiRow);
		if (isRefresh || listPage.value === 0) {
			memberList.value = rows;
		} else {
			memberList.value = [...memberList.value, ...rows];
		}
		const pageable = res.pageable || {};
		listNoMore.value = !!pageable.last || rows.length < PAGE_SIZE;
		if (!listNoMore.value) {
			listPage.value++;
		}
	} catch (error) {
		uni.showToast({ title: '获取培训详情失败', icon: 'none' });
	} finally {
		listLoading.value = false;
	}
};

const reloadList = async (isRefresh = false) => {
	await fetchSearchTraineeDetailPage(isRefresh);
};

const onStatusTabTap = (tab) => {
	if (statusTab.value === tab) return;
	statusTab.value = tab;
	reloadList(true);
};

const onSearchConfirm = () => {
	reloadList(true);
};

const onRefresh = async () => {
	isRefreshing.value = true;
	try {
		await reloadList(true);
	} finally {
		isRefreshing.value = false;
	}
};

const onRefreshRestore = () => {
	isRefreshing.value = false;
};

const loadMore = async () => {
	if (listNoMore.value || loadMoreLoading.value || listLoading.value || isRefreshing.value) return;
	loadMoreLoading.value = true;
	try {
		await reloadList(false);
	} finally {
		loadMoreLoading.value = false;
	}
};

onLoad((options) => {
	if (options?.item) {
		try {
			archiveItem.value = JSON.parse(decodeURIComponent(options.item));
			if (archiveItem.value?.title) {
				trainingTitle.value = archiveItem.value.title;
			}
			reloadList(true);
		} catch (e) {
			console.error('解析培训档案项失败', e);
		}
	}
});

const statusLabel = (status) => {
	const map = {
		completed: '已完成',
		in_progress: '进行中',
		not_started: '未开始',
	};
	return map[status] || '';
};

const openViewDetail = (row) => {
	const qualified = row.traineeStatus === 'completed' ? 1 : 0;
	const score = row.traineeStatus === 'completed' ? 88 : row.traineeStatus === 'learning' ? 72 : 0;
	const qs = [
		`userName=${encodeURIComponent(row.userName)}`,
		`subject=${encodeURIComponent(trainingTitle.value)}`,
		`score=${score}`,
		`total=100`,
		`pass=60`,
		`qualified=${qualified}`,
	].join('&');
	uni.navigateTo({
		url: `/pages/mine/training-records/view-details/view-details?${qs}`,
	});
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

.list-scroll {
	flex: 1;
	height: 0;
	box-sizing: border-box;
	background: #f5f5f5;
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

.empty-tip,
.state-tip {
	padding: 48rpx 0 32rpx;
	display: flex;
	justify-content: center;
}

.empty-tip-text,
.state-tip-text {
	font-size: 28rpx;
	color: #b8c1cc;
}

.state-tip-text--muted {
	color: #d9d9d9;
}

.scroll-bottom-space {
	height: calc(32rpx + env(safe-area-inset-bottom));
}
</style>
