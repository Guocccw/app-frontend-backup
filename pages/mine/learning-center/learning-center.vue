<template>
	<view class="page">
		<custom-nav-bar title="学习中心" :show-back="true" bg-color="#ffffff" :blur="false" />

		<scroll-view class="main-scroll" scroll-y :show-scrollbar="false">
			<view class="hero">
				<view class="hero-blue">
					<text class="hero-name">张三</text>
					<text class="hero-points">当前总积分：30</text>
				</view>
				<view class="stats-card">
					<view class="stat-cell">
						<text class="stat-num">2</text>
						<text class="stat-label">完成培训</text>
					</view>
					<view class="stat-cell">
						<text class="stat-num">60</text>
						<text class="stat-label">完成率(%)</text>
					</view>
					<view class="stat-cell">
						<text class="stat-num">8</text>
						<text class="stat-label">完成考试</text>
					</view>
					<view class="stat-cell">
						<text class="stat-num">24</text>
						<text class="stat-label">合格率(%)</text>
					</view>
				</view>
			</view>

			<view class="toolbar">
				<view class="search-box">
					<uni-icons class="search-icon" type="search" size="18" color="#b8c1cc" />
					<input class="search-input" type="text" confirm-type="search" placeholder="搜索"
						placeholder-class="search-placeholder" v-model="keyword" />
				</view>
				<view class="filter-btn" hover-class="filter-btn--active" @tap="openFilter">
					<uni-icons type="tune" size="22" color="#3278EE" />
				</view>
			</view>

			<view class="tabs">
				<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'train' }" @tap="activeTab = 'train'">
					<text class="tab-text">培训</text>
					<view class="tab-badge">19</view>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'exam' }" @tap="activeTab = 'exam'">
					<text class="tab-text">考试</text>
					<view class="tab-badge">19</view>
				</view>
			</view>

			<view v-if="activeTab === 'train'" class="list-wrap">
				<view v-for="item in displayTrainList" :key="item.id" class="course-card" hover-class="course-card--active"
					@tap="onTrainCardTap(item)">
					<view class="thumb-wrap">
						<image class="thumb" :src="item.cover" mode="aspectFill" />
						<view class="status-badge" :class="'status-badge--' + item.status">{{ statusLabel(item.status) }}</view>
					</view>
					<view class="course-body">
						<text class="course-title">{{ item.title }}</text>
						<text class="course-meta">开始时间：{{ item.startTime }}</text>
						<text class="course-meta">结束时间：{{ item.endTime }}</text>
						<view class="course-actions">
							<text class="action-btn" :class="'action-btn--' + actionKind(item)">{{ actionText(item) }}</text>
						</view>
					</view>
				</view>
				<view v-if="!displayTrainList.length" class="empty-tip">
					<text class="empty-tip-text">暂无培训</text>
				</view>
			</view>

			<view v-else class="list-wrap">
				<view v-for="item in displayExamList" :key="item.id" class="course-card" hover-class="course-card--active"
					@tap="onExamCardTap(item)">
					<view class="thumb-wrap">
						<image class="thumb" :src="item.cover" mode="aspectFill" />
						<view class="status-badge" :class="'status-badge--' + item.status">{{ statusLabel(item.status) }}</view>
					</view>
					<view class="course-body">
						<text class="course-title">{{ item.title }}</text>
						<text class="course-meta">开始时间：{{ item.startTime }}</text>
						<text class="course-meta">结束时间：{{ item.endTime }}</text>
						<view class="course-actions">
							<text class="action-btn" :class="'action-btn--' + actionKind(item)">{{ actionText(item) }}</text>
						</view>
					</view>
				</view>
				<view class="empty-tip">
					<text class="empty-tip-text">考试列表接入中</text>
				</view>
			</view>
		</scroll-view>

		<view v-if="filterVisible" class="filter-mask" @tap="closeFilter" />
		<view class="filter-sheet" :class="{ 'filter-sheet--open': filterVisible }">
			<view class="filter-sheet-inner">
				<view class="filter-sheet-head">
					<view />
					<view class="filter-close" hover-class="filter-close--active" @tap="closeFilter">
						<uni-icons type="closeempty" size="22" color="#8c8c8c" />
					</view>
				</view>

				<view class="filter-section">
					<text class="filter-section-title">课程分类</text>
					<view class="filter-options">
						<view v-for="opt in categoryOptions" :key="opt.value" class="filter-chip"
							:class="{ 'filter-chip--selected': draft.category === opt.value }"
							@tap="toggleSingle('category', opt.value)">
							<text class="filter-chip-text">{{ opt.label }}</text>
							<view v-if="draft.category === opt.value" class="filter-chip-corner" aria-hidden="true">
								<text class="filter-chip-corner-check">✓</text>
							</view>
						</view>
					</view>
				</view>

				<view class="filter-section">
					<text class="filter-section-title">是否收藏</text>
					<view class="filter-options">
						<view v-for="opt in favoriteOptions" :key="opt.value" class="filter-chip"
							:class="{ 'filter-chip--selected': draft.favorite === opt.value }"
							@tap="toggleSingle('favorite', opt.value)">
							<text class="filter-chip-text">{{ opt.label }}</text>
							<view v-if="draft.favorite === opt.value" class="filter-chip-corner" aria-hidden="true">
								<text class="filter-chip-corner-check">✓</text>
							</view>
						</view>
					</view>
				</view>

				<view class="filter-section">
					<text class="filter-section-title">学习状态</text>
					<view class="filter-options filter-options--triple">
						<view v-for="opt in statusOptions" :key="opt.value" class="filter-chip"
							:class="{ 'filter-chip--selected': draft.learnStatus === opt.value }"
							@tap="toggleSingle('learnStatus', opt.value)">
							<text class="filter-chip-text">{{ opt.label }}</text>
							<view v-if="draft.learnStatus === opt.value" class="filter-chip-corner" aria-hidden="true">
								<text class="filter-chip-corner-check">✓</text>
							</view>
						</view>
					</view>
				</view>

				<view class="filter-footer">
					<button class="filter-btn-reset" hover-class="filter-btn-reset--active" @tap="resetDraft">重置</button>
					<button class="filter-btn-ok" hover-class="filter-btn-ok--active" @tap="confirmFilter">确定</button>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';

const userStore = userInfoStore();

const keyword = ref('');
const activeTab = ref('train');
const filterVisible = ref(false);

const categoryOptions = [
	{ label: '安全', value: 'safety' },
	{ label: '设备', value: 'equipment' },
];

const favoriteOptions = [
	{ label: '我的收藏', value: 'fav' },
	{ label: '未收藏', value: 'unfav' },
];

const statusOptions = [
	{ label: '未学习', value: 'not_started' },
	{ label: '学习中', value: 'in_progress' },
	{ label: '已完成', value: 'completed' },
];

const applied = reactive({
	category: null,
	favorite: null,
	learnStatus: null,
});

const draft = reactive({
	category: null,
	favorite: null,
	learnStatus: null,
});

const examList = ref([

	{
		id: '1',
		title: '生产安全学习',
		cover: '/static/image/mine/default-avatar.png',
		category: 'safety',
		favorited: false,
		status: 'not_started',
		startTime: '2020/05/30 08:00',
		endTime: '2020/06/30 18:00',
		ended: false,
	},
]);
const trainList = ref([
	{
		id: '1',
		title: '生产安全学习',
		cover: '/static/image/mine/default-avatar.png',
		category: 'safety',
		favorited: false,
		status: 'not_started',
		startTime: '2020/05/30 08:00',
		endTime: '2020/06/30 18:00',
		ended: false,
	},
	{
		id: '2',
		title: '实施培训实施培训实施培…',
		cover: '/static/image/mine/default-avatar.png',
		category: 'safety',
		favorited: true,
		status: 'not_started',
		startTime: '2020/05/30 08:00',
		endTime: '2020/05/30 08:00',
		ended: false,
	},
	{
		id: '3',
		title: '设备维护基础',
		cover: '/static/image/mine/default-avatar.png',
		category: 'equipment',
		favorited: false,
		status: 'in_progress',
		startTime: '2020/04/01 09:00',
		endTime: '2020/12/31 17:00',
		ended: false,
	},
	{
		id: '4',
		title: '年度安全复训',
		cover: '/static/image/mine/default-avatar.png',
		category: 'safety',
		favorited: false,
		status: 'completed',
		startTime: '2019/01/01 08:00',
		endTime: '2019/06/01 18:00',
		ended: true,
	},
]);
// export const getMyExamList = async (params = {}) => {

const currentPage = ref(0);
const pageSize = 10;
const userInfo = userStore.userInfo;
// const totalElements = ref(0);
// const examList = ref([]);


const fetchMyExamList = async () => {

	try {
		let params = {
			page: {
				orders: [{ direction: 'DESC', property: 'id' }],
				page: currentPage.value,
				size: pageSize,
				condition: {
					property: null,
					value: null,
					type: null,
					operator: null,
					connect: 'AND',
					children: [
						{
							property: 'orgId',
							value: [userInfo.accountId],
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
					],
				},
				addition: null,
			},
		}
		const res = await API.learningCenter.getMyExamList(params);

	} catch (error) {

	} finally {
		// loading.value = false;
	}
	// if (res.status === "success") {
	// 	examList.value = res.data;
	// }
};


const currentTrainPage = ref(0);
const trainPageSize = 10;
const trainUserInfo = userStore.userInfo;

const fetchMyTrainList = async (isRefresh = false) => {
	if (isRefresh) {
		currentTrainPage.value = 0;
		trainList.value = [];
	}
	try {
		let params = {
			page: {
				orders: [{ direction: 'DESC', property: 'id' }],
				page: currentTrainPage.value,
				size: trainPageSize,
			},
		}
		const res = await API.learningCenter.searchMyTrain(params);
		if (isRefresh || currentPage.value === 0) {
			trainList.value = res.data;
		} else {
			trainList.value = [...trainList.value, ...res.data];
		}
	} catch (error) {
		// console.error(error);
		if (currentPage.value > 0) {
			currentPage.value--;
		}
	}
};

const fetchTrainCourseTasksMaterials = async () => {

	try {
		let params = {
			page: {
				orders: [{ direction: 'DESC', property: 'id' }],
				page: currentTrainPage.value,
				size: trainPageSize,
			},
			condition: {
				property: null,
				value: null,
				type: null,
				operator: null,
				connect: 'AND',
			},
			addition: null,
		}
		const res = await API.learningCenter.getTrainCourseTasksMaterials(params);
		// if (isRefresh || currentTrainPage.value === 0) {
		// trainList.value = res.data;
		// } else {
		// trainList.value = [...trainList.value, ...res.data];
		// }
		if (res.status === "success") {
			// trainList.value = res.data;
		}
	} catch (error) {
		// console.error(error);
	}
};



onMounted(async () => {
	await fetchMyExamList();
	fetchMyTrainList()
	fetchTrainCourseTasksMaterials()
});

const statusLabel = (status) => {
	const map = {
		not_started: '未学习',
		in_progress: '学习中',
		completed: '已完成',
	};
	return map[status] || '';
};

const actionText = (item) => {
	if (item.ended) return '已结束';
	if (item.status === 'not_started') return '开始培训';
	if (item.status === 'in_progress') return '继续培训';
	return '重新培训';
};

const actionKind = (item) => {
	if (item.ended) return 'ended';
	if (item.status === 'not_started') return 'start';
	if (item.status === 'in_progress') return 'continue';
	return 'retry';
};

const matchesApplied = (item) => {
	if (applied.category && item.category !== applied.category) return false;
	if (applied.favorite === 'fav' && !item.favorited) return false;
	if (applied.favorite === 'unfav' && item.favorited) return false;
	if (applied.learnStatus && item.status !== applied.learnStatus) return false;
	return true;
};
const displayExamList = computed(() => {
	const k = keyword.value.trim();
	let list = examList.value.filter(matchesApplied);
	if (k) list = list.filter((c) => c.title.includes(k));
	return list;
});

const displayTrainList = computed(() => {
	const k = keyword.value.trim();
	let list = trainList.value.filter(matchesApplied);
	if (k) list = list.filter((c) => c.title.includes(k));
	return list;
});

const cloneDraftFromApplied = () => {
	draft.category = applied.category;
	draft.favorite = applied.favorite;
	draft.learnStatus = applied.learnStatus;
};

const openFilter = () => {
	cloneDraftFromApplied();
	filterVisible.value = true;
};

const closeFilter = () => {
	filterVisible.value = false;
};

const toggleSingle = (key, value) => {
	draft[key] = draft[key] === value ? null : value;
};

const resetDraft = () => {
	draft.category = null;
	draft.favorite = null;
	draft.learnStatus = null;
};

const confirmFilter = () => {
	applied.category = draft.category;
	applied.favorite = draft.favorite;
	applied.learnStatus = draft.learnStatus;
	filterVisible.value = false;
};

const onExamCardTap = (item) => {
	if (item.ended) return;
	uni.navigateTo({
		url: '/pages/mine/learning-center/start-exam/start-exam',
	});
};

const onTrainCardTap = (item) => {
	if (item.ended) return;
	uni.navigateTo({
		url: '/pages/mine/online-course/start-learn',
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

.hero {
	position: relative;
	padding-bottom: 8rpx;
}

.hero-blue {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	padding: 28rpx 32rpx 56rpx;
	background: linear-gradient(180deg, #3278ee 0%, #2b6fd8 100%);
}

.hero-name,
.hero-points {
	font-size: 28rpx;
	color: #ffffff;
}

.stats-card {
	margin: -40rpx 24rpx 0;
	padding: 28rpx 16rpx;
	background: #ffffff;
	border-radius: 16rpx;
	box-shadow: 0 8rpx 32rpx rgba(50, 120, 238, 0.12);
	display: flex;
	flex-direction: row;
	position: relative;
	z-index: 1;
}

.stat-cell {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.stat-num {
	font-size: 36rpx;
	font-weight: 600;
	color: #1a1a1a;
	line-height: 1.2;
}

.stat-label {
	margin-top: 12rpx;
	font-size: 22rpx;
	color: #8c8c8c;
}

.toolbar {
	display: flex;
	flex-direction: row;
	align-items: center;
	padding: 24rpx 24rpx 16rpx;
	background: #fff;
}

.search-box {
	flex: 1;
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

.filter-btn {
	margin-left: 20rpx;
	width: 72rpx;
	height: 72rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #ffffff;
	border-radius: 36rpx;
	box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.filter-btn--active {
	opacity: 0.85;
}

.tabs {
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
	padding: 8rpx 24rpx 20rpx;
	gap: 80rpx;
	background: #ffffff;
	margin-bottom: 20rpx;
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

.list-wrap {
	padding: 0 24rpx calc(24rpx + env(safe-area-inset-bottom));
}

.list-wrap--placeholder {
	padding-top: 80rpx;
}

.course-card {
	display: flex;
	flex-direction: row;
	background: #ffffff;
	border-radius: 16rpx;
	padding: 24rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.course-card--active {
	opacity: 0.96;
}

.thumb-wrap {
	position: relative;
	width: 176rpx;
	height: 176rpx;
	flex-shrink: 0;
	border-radius: 12rpx;
	overflow: hidden;
}

.thumb {
	width: 100%;
	height: 100%;
}

.status-badge {
	position: absolute;
	top: 0;
	left: 0;
	padding: 6rpx 14rpx;
	font-size: 20rpx;
	color: #ffffff;
	border-radius: 0 0 12rpx 0;
	line-height: 1.2;
}

.status-badge--not_started {
	background: #ff4d4f;
}

.status-badge--in_progress {
	background: #fa8c16;
}

.status-badge--completed {
	background: #8c8c8c;
}

.course-body {
	flex: 1;
	margin-left: 20rpx;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.course-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #1a1a1a;
	overflow: hidden;
	text-overflow: ellipsis;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	line-clamp: 2;
	-webkit-line-clamp: 2;
}

.course-meta {
	margin-top: 12rpx;
	font-size: 24rpx;
	color: #8c8c8c;
}

.course-actions {
	margin-top: auto;
	padding-top: 16rpx;
	display: flex;
	flex-direction: row;
	justify-content: flex-end;
}

.action-btn {
	font-size: 26rpx;
}

.action-btn--start,
.action-btn--retry {
	color: #3278ee;
}

.action-btn--continue {
	color: #52c41a;
}

.action-btn--ended {
	color: #bfbfbf;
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

.filter-mask {
	position: fixed;
	left: 0;
	right: 0;
	top: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.45);
	z-index: 998;
}

.filter-sheet {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 999;
	transform: translateY(100%);
	transition: transform 0.28s ease;
	pointer-events: none;
}

.filter-sheet--open {
	transform: translateY(0);
	pointer-events: auto;
}

.filter-sheet-inner {
	background: #ffffff;
	border-radius: 24rpx 24rpx 0 0;
	padding: 0 32rpx calc(24rpx + env(safe-area-inset-bottom));
	max-height: 85vh;
	overflow-y: auto;
	box-sizing: border-box;
}

.filter-sheet-head {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	height: 88rpx;
}

.filter-close {
	width: 64rpx;
	height: 64rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.filter-close--active {
	opacity: 0.7;
}

.filter-section {
	margin-bottom: 36rpx;
}

.filter-section-title {
	display: block;
	font-size: 28rpx;
	font-weight: 600;
	color: #1a1a1a;
	margin-bottom: 20rpx;
}

.filter-options {
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
	gap: 20rpx;
}

.filter-options--triple {
	flex-wrap: nowrap;
}

.filter-options--triple .filter-chip {
	flex: 1 1 0;
	min-width: 0;
}

.filter-chip {
	position: relative;
	min-width: 0;
	padding: 24rpx 20rpx;
	background: #f0f2f5;
	border-radius: 8rpx;
	border: 2rpx solid transparent;
	box-sizing: border-box;
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
}

.filter-options:not(.filter-options--triple) .filter-chip {
	flex: 1;
}

.filter-chip--selected {
	background: #ffffff;
	border-color: #3278ee;
}

.filter-chip-text {
	font-size: 28rpx;
	color: #595959;
}

.filter-chip--selected .filter-chip-text {
	color: #3278ee;
	font-weight: 500;
}

/* 选中态：右下角蓝色三角 + 白色对勾，与设计稿一致 */
.filter-chip-corner {
	position: absolute;
	right: 0;
	bottom: 0;
	width: 36rpx;
	height: 36rpx;
	pointer-events: none;
}

.filter-chip-corner::after {
	content: '';
	position: absolute;
	right: 0;
	bottom: 0;
	width: 0;
	height: 0;
	border-style: solid;
	border-width: 0 0 36rpx 36rpx;
	border-color: transparent transparent #3278ee transparent;
}

.filter-chip-corner-check {
	position: absolute;
	right: 4rpx;
	bottom: 2rpx;
	z-index: 1;
	font-size: 16rpx;
	line-height: 1;
	color: #ffffff;
	font-weight: 700;
}

.filter-footer {
	display: flex;
	flex-direction: row;
	gap: 24rpx;
	margin-top: 8rpx;
	padding-top: 24rpx;
	padding-bottom: 8rpx;
	border-top: 1rpx solid #f0f0f0;
}

.filter-btn-reset,
.filter-btn-ok {
	flex: 1;
	height: 88rpx;
	line-height: 88rpx;
	font-size: 30rpx;
	border-radius: 12rpx;
	margin: 0;
	padding: 0;
	font-weight: 500;
}

.filter-btn-reset {
	background: #ffffff;
	color: #8c8c8c;
	border: 2rpx solid #e0e0e0;
}

.filter-btn-reset--active {
	opacity: 0.92;
}

.filter-btn-ok {
	background: #3278ee;
	color: #ffffff;
	border: none;
}

.filter-btn-ok--active {
	opacity: 0.9;
}

.filter-btn-reset::after,
.filter-btn-ok::after {
	border: none;
}
</style>
