<template>
	<view class="page">
		<custom-nav-bar title="阅卷任务" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view class="toolbar">
			<view class="search-box">
				<uni-icons class="search-icon" type="search" size="18" color="#b8c1cc" />
				<input class="search-input" type="text" confirm-type="search" placeholder="请输入姓名"
					placeholder-class="search-placeholder" v-model="keyword" @confirm="onSearchConfirm" />
				<view v-if="keyword.trim()" class="search-clear" hover-class="search-clear--active" @tap="keyword = ''">
					<uni-icons type="clear" size="18" color="#b8c1cc" />
				</view>
			</view>
		</view>

		<view class="tabs">
			<!-- activeTab = 'pending' -->
			<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'pending' }" @tap="activeTabClick('pending')">
				<text class="tab-text">待阅卷</text>
				<view v-if="pendingTotal > 0" class="tab-badge">{{ pendingTotal > 99 ? '99+' : pendingTotal }}</view>
			</view>
			<!-- activeTab = 'done -->
			<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'done' }" @tap="activeTabClick('done')">
				<text class="tab-text">已阅卷</text>
				<uni-icons v-if="gradedTotal > 0" class="tab-side-icon" type="checkbox-filled" size="16" color="#3278ee" />
			</view>
		</view>

		<scroll-view class="list-scroll" scroll-y :show-scrollbar="false" :lower-threshold="120" refresher-enabled
			:refresher-triggered="isRefreshing" @refresherrefresh="onRefresh" @refresherrestore="onRefreshRestore"
			@scrolltolower="loadMore">
			<view v-for="item in displayList" :key="item.id" class="task-card" hover-class="task-card--active">
				<view class="task-main">
					<view class="info-row">
						<text class="info-label">考试名称</text>
						<text class="info-value">{{ item.examName }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">姓名</text>
						<text class="info-value">{{ item.name }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">部门</text>
						<text class="info-value">{{ item.dept }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">提交时间</text>
						<text class="info-value info-value--time">{{ item.submitTime }}</text>
					</view>
				</view>
				<view class="task-aside">
					<view class="status-pill" :class="item.status === 'pending' ? 'status-pill--pending' : 'status-pill--done'">
						<text class="status-pill-text">{{ item.status === 'pending' ? '待阅卷' : '已阅卷' }}</text>
					</view>
					<view class="btn-primary" hover-class="btn-primary--active" @tap="onPrimaryAction(item)">
						<text class="btn-primary-text">{{ item.status === 'pending' ? '阅卷' : '查看' }}</text>
					</view>
				</view>
			</view>

			<view v-if="!listLoading && !displayList.length" class="empty-tip">
				<uni-icons type="info" size="40" color="#d9d9d9" />
				<text class="empty-tip-text">{{ emptyHint }}</text>
			</view>
			<view class="scroll-bottom-space" />
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';

const userStore = userInfoStore();
const userInfo = userStore.userInfo;

const orgId = computed(() => userInfo?.currentOrgId || userInfo?.orgUnit?.id || '');
const judgeId = computed(() => userInfo?.accountId || userInfo?.id || '');

const keyword = ref('');
const activeTab = ref('pending');

const pendingList = ref([]);
const gradedList = ref([]);
const displayList = computed(() => (activeTab.value === 'pending' ? pendingList.value : gradedList.value));

const pendingTotal = ref(0);
const gradedTotal = ref(0);

const PAGE_SIZE = 15;
const pendingPage = ref(0);
const gradedPage = ref(0);
const pendingNoMore = ref(false);
const gradedNoMore = ref(false);
const listLoading = ref(false);
const loadMoreLoading = ref(false);
const isRefreshing = ref(false);

const emptyHint = computed(() => {
	if (keyword.value.trim()) return '未找到匹配的姓名';
	return activeTab.value === 'pending' ? '暂无待阅卷任务' : '暂无已阅卷记录';
});

/** 接口无数据时的演示数据，对接完成后可删除 */
const MOCK_PENDING_LIST = [
	{
		id: 'mock-pending-1',
		examName: '安全培训考试',
		name: '张三',
		dept: '人事部',
		submitTime: '2022-09-20 12:00:00',
		status: 'pending',
	},
	{
		id: 'mock-pending-2',
		examName: '安全培训考试',
		name: '李四',
		dept: '生产一部',
		submitTime: '2022-09-20 11:30:00',
		status: 'pending',
	},
	{
		id: 'mock-pending-3',
		examName: '设备操作规程考核',
		name: '王五',
		dept: '设备管理部设备管理室',
		submitTime: '2022-09-19 16:20:00',
		status: 'pending',
	},
];

const MOCK_GRADED_LIST = [
	{
		id: 'mock-graded-1',
		examName: '消防安全知识测验',
		name: '赵六',
		dept: '安环部',
		submitTime: '2022-09-19 09:15:00',
		status: 'graded',
		score: 88,
	},
	{
		id: 'mock-graded-2',
		examName: '安全培训考试',
		name: '钱七',
		dept: '仓储中心',
		submitTime: '2022-09-18 14:00:00',
		status: 'graded',
		score: 92,
	},
];

const filterMockList = (list) => {
	const k = keyword.value.trim();
	if (!k) return list;
	return list.filter((t) => t.name.includes(k));
};

/** 首屏无数据时用假数据填充，便于联调前预览 */
const fillPendingMockIfNeeded = () => {
	if (pendingPage.value !== 0 || pendingList.value.length) return;
	const mock = filterMockList(MOCK_PENDING_LIST);
	if (!mock.length) return;
	pendingList.value = mock;
	pendingTotal.value = mock.length;
	pendingNoMore.value = true;
};

const fillGradedMockIfNeeded = () => {
	if (gradedPage.value !== 0 || gradedList.value.length) return;
	const mock = filterMockList(MOCK_GRADED_LIST);
	if (!mock.length) return;
	gradedList.value = mock;
	gradedTotal.value = mock.length;
	gradedNoMore.value = true;
};

const formatDateTime = (ts) => {
	if (ts == null || ts === '') return '--';
	const n = Number(ts);
	const d = n ? new Date(n) : new Date(ts);
	if (Number.isNaN(d.getTime())) return '--';
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, '0');
	const day = String(d.getDate()).padStart(2, '0');
	const h = String(d.getHours()).padStart(2, '0');
	const min = String(d.getMinutes()).padStart(2, '0');
	const s = String(d.getSeconds()).padStart(2, '0');
	return `${y}-${m}-${day} ${h}:${min}:${s}`;
};

const mapUnFinishItem = (item) => ({
	id: item.id,
	examName: item.examName || '',
	name: item.personName || '',
	dept: item.depName || item.suppName || '',
	submitTime: formatDateTime(item.submitDate),
	status: 'pending',
});

const mapFinishItem = (item) => ({
	id: item.id,
	examName: item.examName || '',
	name: item.personName || '',
	dept: item.depName || item.suppName || '',
	submitTime: formatDateTime(item.submitDate),
	status: 'graded',
	score: item.scoreResult,
});

/** 组织 + 阅卷人 + 可选姓名模糊查询 */
const buildCondition = () => {
	const children = [
		{
			property: 'orgId',
			value: [orgId.value],
			operator: 'EQ',
			connect: 'SINGLE',
			children: null,
		},
		{
			property: 'judgeId',
			value: judgeId.value ? [judgeId.value] : [],
			operator: 'EQ',
			connect: 'SINGLE',
			children: null,
		},
	];
	const k = keyword.value.trim();
	if (k) {
		children.push({
			property: 'personName',
			value: [k],
			operator: 'LIKE',
			connect: 'SINGLE',
			children: null,
		});
	}
	return {
		connect: 'AND',
		children,
	};
};

const fetchTaskList = async (isRefresh = false) => {
	if (isRefresh) {
		pendingPage.value = 0;
		pendingNoMore.value = false;
		pendingList.value = [];
	}
	if (pendingNoMore.value && !isRefresh) return;

	listLoading.value = pendingPage.value === 0;
	try {
		const params = {
			page: {
				page: pendingPage.value,
				size: PAGE_SIZE,
			},
			condition: buildCondition(),
			addition: null,
		};
		const res = await API.gradingTask.searchPostUnFinish(params);
		if (res.status !== 'success') {
			throw new Error('request failed');
		}
		const rows = (res.data || []).map(mapUnFinishItem);
		if (isRefresh || pendingPage.value === 0) {
			pendingList.value = rows;
		} else {
			pendingList.value = [...pendingList.value, ...rows];
		}
		const pageable = res.pageable || {};
		pendingTotal.value = pageable.totalElements ?? 0;
		pendingNoMore.value = !!pageable.last || rows.length < PAGE_SIZE;
		fillPendingMockIfNeeded();
	} catch (error) {
		if (pendingPage.value > 0) {
			pendingPage.value--;
		}
		fillPendingMockIfNeeded();
		if (!pendingList.value.length) {
			uni.showToast({ title: '待阅卷列表加载失败', icon: 'none' });
		}
	} finally {
		listLoading.value = false;
	}
};

const searchPostFinish = async (isRefresh = false) => {
	if (isRefresh) {
		gradedPage.value = 0;
		gradedNoMore.value = false;
		gradedList.value = [];
	}
	if (gradedNoMore.value && !isRefresh) return;

	listLoading.value = gradedPage.value === 0;
	try {
		const params = {
			page: {
				page: gradedPage.value,
				size: PAGE_SIZE,
			},
			condition: buildCondition(),
			addition: null,
		};
		const res = await API.gradingTask.searchPostFinish(params);
		if (res.status !== 'success') {
			throw new Error('request failed');
		}
		const rows = (res.data || []).map(mapFinishItem);
		if (isRefresh || gradedPage.value === 0) {
			gradedList.value = rows;
		} else {
			gradedList.value = [...gradedList.value, ...rows];
		}
		const pageable = res.pageable || {};
		gradedTotal.value = pageable.totalElements ?? 0;
		gradedNoMore.value = !!pageable.last || rows.length < PAGE_SIZE;
		fillGradedMockIfNeeded();
	} catch (error) {
		if (gradedPage.value > 0) {
			gradedPage.value--;
		}
		fillGradedMockIfNeeded();
		if (!gradedList.value.length) {
			uni.showToast({ title: '已阅卷列表加载失败', icon: 'none' });
		}
	} finally {
		listLoading.value = false;
	}
};

const reloadCurrentList = async (isRefresh = false) => {
	if (activeTab.value === 'pending') {
		await fetchTaskList(isRefresh);
		return;
	}
	await searchPostFinish(isRefresh);
};

const activeTabClick = (tab) => {
	if (activeTab.value === tab) return;
	activeTab.value = tab;
	reloadCurrentList(true);
};

const onSearchConfirm = () => {
	reloadCurrentList(true);
};

const onRefresh = async () => {
	isRefreshing.value = true;
	try {
		await reloadCurrentList(true);
	} finally {
		isRefreshing.value = false;
	}
};

const onRefreshRestore = () => {
	isRefreshing.value = false;
};

const loadMore = async () => {
	const noMore = activeTab.value === 'pending' ? pendingNoMore.value : gradedNoMore.value;
	if (noMore || loadMoreLoading.value || listLoading.value) return;

	loadMoreLoading.value = true;
	if (activeTab.value === 'pending') {
		pendingPage.value++;
	} else {
		gradedPage.value++;
	}
	try {
		await reloadCurrentList(false);
	} finally {
		loadMoreLoading.value = false;
	}
};

onMounted(() => {
	reloadCurrentList(true);
});

const onPrimaryAction = (item) => {
	if (item.status === 'graded') {
		uni.showToast({
			title: '查看详情（待对接）',
			icon: 'none',
		});
		return;
	}
	const q = [
		`taskId=${encodeURIComponent(item.id)}`,
		`examName=${encodeURIComponent(item.examName)}`,
		`studentName=${encodeURIComponent(item.name)}`,
		`dept=${encodeURIComponent(item.dept)}`,
	].join('&');
	uni.navigateTo({
		url: `/pages/mine/grading-task/marking/marking?${q}`,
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

.toolbar {
	padding: 16rpx 24rpx 8rpx;
	background: #ffffff;
}

.search-box {
	display: flex;
	align-items: center;
	height: 72rpx;
	padding: 0 24rpx;
	background: #f2f4f7;
	border-radius: 36rpx;
	box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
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
	min-width: 0;
}

.search-placeholder {
	color: #b8c1cc;
}

.search-clear {
	padding: 8rpx;
	margin-right: -8rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.search-clear--active {
	opacity: 0.65;
}

.tabs {
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
	padding: 12rpx 24rpx 20rpx;
	gap: 100rpx;
	background: #ffffff;
}

.tab-item {
	position: relative;
	display: flex;
	flex-direction: row;
	align-items: center;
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

.tab-badge {
	margin-left: 8rpx;
	min-width: 32rpx;
	height: 32rpx;
	padding: 0 8rpx;
	background: #ff4d4f;
	border-radius: 16rpx;
	font-size: 20rpx;
	color: #ffffff;
	line-height: 32rpx;
	text-align: center;
}

.tab-side-icon {
	margin-left: 6rpx;
}

.list-scroll {
	flex: 1;
	height: 0;
	box-sizing: border-box;
	padding: 10rpx 24rpx;
}

.task-card {
	display: flex;
	flex-direction: row;
	align-items: stretch;
	background: #ffffff;
	border-radius: 16rpx;
	padding: 28rpx 24rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.task-card--active {
	opacity: 0.96;
}

.task-main {
	flex: 1;
	min-width: 0;
	padding-right: 20rpx;
}

.info-row {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	margin-bottom: 16rpx;
}

.info-row:last-child {
	margin-bottom: 0;
}

.info-label {
	width: 136rpx;
	flex-shrink: 0;
	font-size: 26rpx;
	color: #8c8c8c;
	line-height: 40rpx;
}

.info-label::after {
	content: '：';
}

.info-value {
	flex: 1;
	font-size: 26rpx;
	color: #1a1a1a;
	line-height: 40rpx;
	word-break: break-all;
}

.info-value--time {
	font-variant-numeric: tabular-nums;
}

.task-aside {
	flex-shrink: 0;
	width: 144rpx;
	display: flex;
	flex-direction: column;
	align-items: stretch;
	justify-content: space-between;
}

.status-pill {
	align-self: flex-end;
	padding: 6rpx 14rpx;
	border-radius: 8rpx;
}

.status-pill--pending {
	background: rgba(50, 120, 238, 0.1);
}

.status-pill--done {
	background: #f5f5f5;
}

.status-pill-text {
	font-size: 22rpx;
	line-height: 1.2;
}

.status-pill--pending .status-pill-text {
	color: #3278ee;
}

.status-pill--done .status-pill-text {
	color: #8c8c8c;
}

.btn-primary {
	margin-top: 20rpx;
	height: 64rpx;
	border-radius: 12rpx;
	background: #3278ee;
	display: flex;
	align-items: center;
	justify-content: center;
}

.btn-primary--active {
	opacity: 0.88;
}

.btn-primary-text {
	font-size: 28rpx;
	color: #ffffff;
	font-weight: 500;
}

.empty-tip {
	padding: 80rpx 32rpx 120rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 24rpx;
}

.empty-tip-text {
	font-size: 28rpx;
	color: #b8c1cc;
	text-align: center;
}

.scroll-bottom-space {
	height: calc(24rpx + env(safe-area-inset-bottom));
}
</style>
