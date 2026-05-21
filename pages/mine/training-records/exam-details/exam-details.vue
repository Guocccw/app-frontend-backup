<template>
	<view class="page">
		<custom-nav-bar title="考试详情" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view class="title-bar">
			<text class="title-bar-text">{{ examTitle }}</text>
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
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === '' }" @tap="onFilterTabTap('')">
					<text class="tab-text">全部</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === 'qualified' }"
					@tap="onFilterTabTap('qualified')">
					<text class="tab-text">合格</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === 'unqualified' }"
					@tap="onFilterTabTap('unqualified')">
					<text class="tab-text">不合格</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === 'to_be_marked' }"
					@tap="onFilterTabTap('to_be_marked')">
					<text class="tab-text">待阅卷</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === 'todo' }" @tap="onFilterTabTap('todo')">
					<text class="tab-text">未完成</text>
				</view>
			</view>
		</view>

		<scroll-view class="list-scroll" scroll-y :show-scrollbar="false" :lower-threshold="120" refresher-enabled
			:refresher-triggered="isRefreshing" @refresherrefresh="onRefresh" @refresherrestore="onRefreshRestore"
			@scrolltolower="loadMore">
			<view class="list-inner">
				<view v-for="row in resultList" :key="row.id" class="result-card" hover-class="result-card--active"
					@tap="openViewDetail(row)">
					<view class="card-row card-row--top">
						<text class="dept">{{ row.deptName || '--' }}</text>
						<view class="status-tag" :class="'status-tag--' + row.resultStatus">
							{{ resultLabel(row.resultStatus) }}
						</view>
					</view>
					<view class="card-row card-row--mid">
						<text class="time-spent">用时：{{ row.timeSpent }}</text>
						<view class="score-wrap">
							<text class="score-num" :class="scoreClass(row)">{{ scoreNumber(row) }}</text>
							<text class="score-unit" :class="scoreClass(row)">分</text>
						</view>
					</view>
					<view class="user-row">
						<view class="user-avatar">
							<uni-icons type="person-filled" size="22" color="#ffffff" />
						</view>
						<text class="user-name">{{ row.userName || '--' }}</text>
					</view>
				</view>

				<view v-if="listLoading && !resultList.length" class="state-tip">
					<text class="state-tip-text">加载中...</text>
				</view>
				<view v-else-if="!resultList.length" class="empty-tip">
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
const examTitle = ref('');
const nameKeyword = ref('');
const filterTab = ref('');

const resultList = ref([]);
const listPage = ref(0);
const listNoMore = ref(false);
const listLoading = ref(false);
const loadMoreLoading = ref(false);
const isRefreshing = ref(false);

/**
 * Tab 键 -> 查询 examStatus 列表（与旧版 archivesdetail disTabActive 一致）
 * todo 含未参加、进行中；其余 tab 与字典值一一对应
 */
const TAB_STATUS_MAP = {
	qualified: ['qualified'],
	unqualified: ['unqualified'],
	to_be_marked: ['to_be_marked'],
	todo: ['uncommitted', 'in_progress'],
};

/** 接口 examStatus -> 卡片展示态 */
const mapExamStatusToResult = (examStatus) => {
	if (examStatus === 'qualified') return 'passed';
	if (examStatus === 'to_be_marked') return 'completed';
	if (examStatus === 'unqualified') return 'failed';
	if (examStatus === 'uncommitted') return 'not_participated';
	if (examStatus === 'in_progress') return 'incomplete';
	return 'incomplete';
};

/** 用时：起止时间差格式化为 mm:ss'' */
const formatTimeSpent = (startTime, endTime) => {
	if (!startTime || !endTime) return "--''";
	const diffSec = Math.max(0, Math.floor((Number(endTime) - Number(startTime)) / 1000));
	const m = Math.floor(diffSec / 60);
	const s = diffSec % 60;
	const mm = String(m).padStart(2, '0');
	const ss = String(s).padStart(2, '0');
	return `${mm}:${ss}''`;
};

const mapApiRow = (item) => ({
	id: item.id,
	deptName: item.deptName || '',
	userName: item.examAccountName || '',
	examStatus: item.examStatus,
	resultStatus: mapExamStatusToResult(item.examStatus),
	timeSpent: formatTimeSpent(item.examStartTime, item.examEndTime),
	score: item.myScore,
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

	const statuses = TAB_STATUS_MAP[filterTab.value];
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

const fetchExamAccountViewStatistic = async (isRefresh = false) => {
	if (!archiveItem.value?.id) return;
	if (isRefresh) {
		listPage.value = 0;
		listNoMore.value = false;
		resultList.value = [];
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
		const res = await API.trainingRecords.examAccountViewStatistic(params);
		if (res.status !== 'success') {
			throw new Error('request failed');
		}
		const rows = (res.data || []).map(mapApiRow);
		if (isRefresh || listPage.value === 0) {
			resultList.value = rows;
		} else {
			resultList.value = [...resultList.value, ...rows];
		}
		const pageable = res.pageable || {};
		listNoMore.value = !!pageable.last || rows.length < PAGE_SIZE;
		// 成功后推进页码，供下次上拉加载使用（与培训档案列表一致）
		if (!listNoMore.value) {
			listPage.value++;
		}
	} catch (error) {
		uni.showToast({ title: '获取考试详情失败', icon: 'none' });
	} finally {
		listLoading.value = false;
	}
};

const reloadList = async (isRefresh = false) => {
	await fetchExamAccountViewStatistic(isRefresh);
};

const onFilterTabTap = (tab) => {

	if (filterTab.value === tab) return;
	filterTab.value = tab;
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
				examTitle.value = archiveItem.value.title;
			}
			reloadList(true);
		} catch (e) {
			console.error('解析考试档案项失败', e);
		}
	}
});

const resultLabel = (s) => {
	const map = {
		completed: '已完成',
		passed: '已通过',
		failed: '未通过',
		not_participated: '未参加',
		incomplete: '进行中',
	};
	return map[s] || '';
};

/** 分数主数字：与旧版档案详情一致，无分显示 -- */
const scoreNumber = (row) => {
	if (row.score === null || row.score === undefined || row.score === '') return '--';
	return String(row.score);
};

/** 仅合格为蓝色，其余（含待阅卷、不合格、未参加）为红色 */
const scoreClass = (row) => {
	if (row.examStatus === 'qualified') return 'score--primary';
	return 'score--danger';
};

const openViewDetail = (row) => {
	const ok = row.resultStatus === 'completed' || row.resultStatus === 'passed';
	const qualified = ok ? 1 : 0;
	let score = row.score;
	if (score === null || score === undefined || score === '') {
		score = ok ? 0 : 0;
	}
	const qs = [
		`userName=${encodeURIComponent(row.userName)}`,
		`subject=${encodeURIComponent(examTitle.value)}`,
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

.list-scroll {
	flex: 1;
	height: 0;
	box-sizing: border-box;
	background: #f5f5f5;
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

.status-tag--completed,
.status-tag--passed {
	background: #8c8c8c;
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
