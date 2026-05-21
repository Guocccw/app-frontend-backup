<template>
	<view class="page">
		<custom-nav-bar title="学习中心" :show-back="true" bg-color="#ffffff" :blur="false" />

		<scroll-view class="main-scroll" scroll-y :show-scrollbar="false">
			<view class="hero">
				<view class="hero-blue">
					<text class="hero-name">{{ userInfo.loginName }}</text>
					<text class="hero-points">当前总积分：{{ materials.score || 0 }}</text>
				</view>
				<view class="stats-card">
					<view class="stat-cell">
						<text class="stat-num">{{ materials.finished || 0 }}</text>
						<text class="stat-label">完成培训</text>
					</view>
					<view class="stat-cell">
						<text class="stat-num">{{ (Number(materials.percent || 0).toFixed(0)) }}</text>
						<text class="stat-label">完成率(%)</text>
					</view>
					<view class="stat-cell">
						<text class="stat-num">{{ materials.examComplete || 0 }}</text>
						<text class="stat-label">完成考试</text>
					</view>
					<view class="stat-cell">
						<text class="stat-num">{{ (Number(materials.examQualifiedPercent || 0).toFixed(0)) }}</text>
						<text class="stat-label">合格率(%)</text>
					</view>
				</view>
			</view>

			<view class="toolbar">
				<view class="search-box">
					<uni-icons class="search-icon" type="search" size="18" color="#b8c1cc" />
					<input class="search-input" type="text" confirm-type="search" placeholder="搜索"
						placeholder-class="search-placeholder" v-model="keyword" @confirm="onSearchConfirm" />
				</view>
				<view class="filter-btn" hover-class="filter-btn--active" @tap="openFilter">
					<uni-icons type="tune" size="22" color="#3278EE" />
				</view>
			</view>

			<view class="tabs">
				<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'train' }" @tap="activeTabClick('train')">
					<text class="tab-text">培训</text>
					<view class="tab-badge" v-if="trainTotalTrainElements">{{ trainTotalTrainElements }}</view>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'exam' }" @tap="activeTabClick('exam')">
					<text class="tab-text">考试</text>
					<view class="tab-badge" v-if="examTotalElements">{{ examTotalElements }}</view>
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

				<template v-if="activeTab === 'train'">
					<view class="filter-section">
						<text class="filter-section-title">计划状态</text>
						<view class="filter-options filter-options--triple">
							<view v-for="opt in planStatusOptions" :key="opt.value" class="filter-chip"
								:class="{ 'filter-chip--selected': isDraftSelected('planStatus', opt.value) }"
								@tap="toggleMulti('planStatus', opt.value)">
								<text class="filter-chip-text">{{ opt.label }}</text>
								<view v-if="isDraftSelected('planStatus', opt.value)" class="filter-chip-corner" aria-hidden="true">
									<text class="filter-chip-corner-check">✓</text>
								</view>
							</view>
						</view>
					</view>

					<view class="filter-section">
						<text class="filter-section-title">学习状态</text>
						<view class="filter-options filter-options--triple">
							<view v-for="opt in learnStatusOptions" :key="opt.value" class="filter-chip"
								:class="{ 'filter-chip--selected': isDraftSelected('traineeStatus', opt.value) }"
								@tap="toggleMulti('traineeStatus', opt.value)">
								<text class="filter-chip-text">{{ opt.label }}</text>
								<view v-if="isDraftSelected('traineeStatus', opt.value)" class="filter-chip-corner" aria-hidden="true">
									<text class="filter-chip-corner-check">✓</text>
								</view>
							</view>
						</view>
					</view>
				</template>

				<template v-else>
					<view class="filter-section">
						<text class="filter-section-title">考试状态</text>
						<view class="filter-options filter-options--triple">
							<view v-for="opt in examTaskStatusOptions" :key="opt.value" class="filter-chip"
								:class="{ 'filter-chip--selected': isDraftSelected('examTaskStatus', opt.value) }"
								@tap="toggleMulti('examTaskStatus', opt.value)">
								<text class="filter-chip-text">{{ opt.label }}</text>
								<view v-if="isDraftSelected('examTaskStatus', opt.value)" class="filter-chip-corner" aria-hidden="true">
									<text class="filter-chip-corner-check">✓</text>
								</view>
							</view>
						</view>
					</view>

					<view class="filter-section">
						<text class="filter-section-title">考试结果</text>
						<view class="filter-options filter-options--triple">
							<view v-for="opt in examResultStatusOptions" :key="opt.value" class="filter-chip"
								:class="{ 'filter-chip--selected': isDraftSelected('examStatus', opt.value) }"
								@tap="toggleMulti('examStatus', opt.value)">
								<text class="filter-chip-text">{{ opt.label }}</text>
								<view v-if="isDraftSelected('examStatus', opt.value)" class="filter-chip-corner" aria-hidden="true">
									<text class="filter-chip-corner-check">✓</text>
								</view>
							</view>
						</view>
					</view>
				</template>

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
const userInfo = userStore.userInfo;
const orgId = computed(() => userInfo?.currentOrgId || userInfo?.orgUnit?.id || '');

const keyword = ref('');
const activeTab = ref('train');
const filterVisible = ref(false);

const activeTabClick = (tab) => {
	activeTab.value = tab;
	if (tab === 'train') {
		fetchMyTrainList(true);
	} else {
		fetchMyExamList(true);
	}
};

// 与后端 train_exam_task_status 字典值一致
const examTaskStatusOptions = [
	{ label: '未开始', value: 'not_started' },
	{ label: '进行中', value: 'in_progress' },
	{ label: '已结束', value: 'complete' },
];

// 与后端 train_task_examinee_status 字典值一致
const examResultStatusOptions = [
	{ label: '未参加', value: 'uncommitted' },
	{ label: '进行中', value: 'in_progress' },
	{ label: '合格', value: 'qualified' },
	{ label: '不合格', value: 'unqualified' },
	{ label: '待阅卷', value: 'to_be_marked' },
];

// 与后端 taskStatusTemp / traineeStatus 字典值一致
const planStatusOptions = [
	{ label: '未开始', value: 'not_started' },
	{ label: '进行中', value: 'under_way' },
	{ label: '已结束', value: 'ended' },
];

const learnStatusOptions = [
	{ label: '未学习', value: 'unlearned' },
	{ label: '学习中', value: 'learning' },
	{ label: '已完成', value: 'completed' },
];

const applied = reactive({
	planStatus: [],
	traineeStatus: [],
	examTaskStatus: [],
	examStatus: [],
});

const draft = reactive({
	planStatus: [],
	traineeStatus: [],
	examTaskStatus: [],
	examStatus: [],
});



const examList = ref([

	{
		id: '1',
		title: '生产安全学习',
		cover: '/static/image/mine/default-avatar.png',
		examTaskStatus: 'not_started',
		examStatus: 'uncommitted',
		status: 'uncommitted',
		startTime: '2020/05/30 08:00',
		endTime: '2020/06/30 18:00',
		ended: false,
	},
]);
const trainList = ref([
	// {
	// 	id: '1',
	// 	title: '生产安全学习',
	// 	cover: '/static/image/mine/default-avatar.png',
	// 	category: 'safety',
	// 	favorited: false,
	// 	status: 'not_started',
	// 	startTime: '2020/05/30 08:00',
	// 	endTime: '2020/06/30 18:00',
	// 	ended: false,
	// },
	// {
	// 	id: '2',
	// 	title: '实施培训实施培训实施培…',
	// 	cover: '/static/image/mine/default-avatar.png',
	// 	category: 'safety',
	// 	favorited: true,
	// 	status: 'not_started',
	// 	startTime: '2020/05/30 08:00',
	// 	endTime: '2020/05/30 08:00',
	// 	ended: false,
	// },
	// {
	// 	id: '3',
	// 	title: '设备维护基础',
	// 	cover: '/static/image/mine/default-avatar.png',
	// 	category: 'equipment',
	// 	favorited: false,
	// 	status: 'in_progress',
	// 	startTime: '2020/04/01 09:00',
	// 	endTime: '2020/12/31 17:00',
	// 	ended: false,
	// },
	// {
	// 	id: '4',
	// 	title: '年度安全复训',
	// 	cover: '/static/image/mine/default-avatar.png',
	// 	category: 'safety',
	// 	favorited: false,
	// 	status: 'completed',
	// 	startTime: '2019/01/01 08:00',
	// 	endTime: '2019/06/01 18:00',
	// 	ended: true,
	// },
]);


const currentExamPage = ref(0);
const examPageSize = 10;
const examTotalElements = ref(0);
// const examList = ref([]);


/** 考试 Tab 已确认筛选：考试状态 examTaskStatus、考试结果 examStatus，均为 IN */
const buildExamFilterConditions = () => {
	const children = [];
	if (applied.examTaskStatus.length > 0) {
		children.push({
			property: 'examTaskStatus',
			value: [...applied.examTaskStatus],
			operator: 'IN',
			connect: 'SINGLE',
			children: null,
		});
	}
	if (applied.examStatus.length > 0) {
		children.push({
			property: 'examStatus',
			value: [...applied.examStatus],
			operator: 'IN',
			connect: 'SINGLE',
			children: null,
		});
	}
	return children;
};

const fetchMyExamList = async (isRefresh = false) => {
	if (isRefresh) {
		currentExamPage.value = 0;
		// examList.value = [];
	}
	try {
		const params = {
			page: {
				orders: [{ direction: 'DESC', property: 'id' }],
				page: currentExamPage.value,
				size: examPageSize,
			},
			condition: {
				property: null,
				value: null,
				type: null,
				operator: null,
				connect: 'AND',
				children: [...buildTrainBaseConditions(), ...buildExamFilterConditions()],
			},
			addition: null,
		};
		const res = await API.learningCenter.getMyExamList(params);
		if (isRefresh || currentExamPage.value === 0) {
			// examList.value = res.data || [];
		} else {
			examList.value = [...examList.value, ...(res.data || [])];
		}
		examTotalElements.value = res.pageable?.totalElements ?? 0;
	} catch (error) {
		if (currentExamPage.value > 0) {
			currentExamPage.value--;
		}
	}
};


const currentTrainPage = ref(0);
const trainPageSize = 10;
const trainUserInfo = userStore.userInfo;
const trainTotalTrainElements = ref(0);

/** 培训列表基础查询条件（组织、未删除） */
const buildTrainBaseConditions = () => [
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
];

/** 培训 Tab 已确认筛选：计划状态 taskStatusTemp、学习状态 traineeStatus，均为 IN */
const buildTrainFilterConditions = () => {
	const children = [];
	if (applied.planStatus.length > 0) {
		children.push({
			property: 'taskStatusTemp',
			value: [...applied.planStatus],
			operator: 'IN',
			connect: 'SINGLE',
			children: null,
		});
	}
	if (applied.traineeStatus.length > 0) {
		children.push({
			property: 'traineeStatus',
			value: [...applied.traineeStatus],
			operator: 'IN',
			connect: 'SINGLE',
			children: null,
		});
	}
	const k = keyword.value.trim();
	if (k) {
		// children.push({
		// 	property: 'trainCourseTask.taskName',
		// 	value: [k],
		// 	operator: 'LIKE',
		// 	connect: 'SINGLE',
		// 	children: null,
		// });
	}
	return children;
};

const fetchMyTrainList = async (isRefresh = false) => {
	if (isRefresh) {
		currentTrainPage.value = 0;
		trainList.value = [];
	}
	try {
		const params = {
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
				children: [...buildTrainBaseConditions(), ...buildTrainFilterConditions()],
			},
			addition: null,
		};

		const res = await API.learningCenter.searchMyTrain(params);

		if (isRefresh || currentTrainPage.value === 0) {
			trainList.value = res.data || [];
		} else {
			trainList.value = [...trainList.value, ...(res.data || [])];
		}
		trainTotalTrainElements.value = res.pageable?.totalElements ?? 0;
	} catch (error) {
		if (currentTrainPage.value > 0) {
			currentTrainPage.value--;
		}
	}
};

const materials = ref({
	examComplete: "0",
	examQualified: "0",
	examQualifiedPercent: "0",
	finished: "0",
	incompleteExam: "0",
	percent: "0.0",
	record: "0",
})

const fetchTrainCourseTasksMaterials = async () => {

	try {
		let params = {
			page: {
				orders: [{ direction: 'DESC', property: 'id' }],
				page: 0,
				size: 15,
			},
			condition: {
				property: null,
				value: null,
				type: null,
				operator: null,
				connect: 'AND',
				children: [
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
				],
			},
			addition: null,
		}
		const res = await API.learningCenter.getTrainCourseTasksMaterials(params);

		if (res.status === "success") {
			materials.value = res.data;
		}
	} catch (error) {

	}
};



onMounted(async () => {
	// await fetchMyExamList();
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

// 考试列表筛选由接口完成，展示层仅做关键词过滤
const displayExamList = computed(() => {
	const k = keyword.value.trim();
	if (!k) return examList.value;
	return examList.value.filter((c) => (c.title || c.examName || '').includes(k));
});

// 培训列表筛选由接口完成，展示层仅透传
const displayTrainList = computed(() => trainList.value);

const cloneDraftFromApplied = () => {
	draft.planStatus = [...applied.planStatus];
	draft.traineeStatus = [...applied.traineeStatus];
	draft.examTaskStatus = [...applied.examTaskStatus];
	draft.examStatus = [...applied.examStatus];
};

const openFilter = () => {
	cloneDraftFromApplied();
	filterVisible.value = true;
};

const closeFilter = () => {
	filterVisible.value = false;
};

const isDraftSelected = (key, value) => Array.isArray(draft[key]) && draft[key].includes(value);

const toggleMulti = (key, value) => {
	if (!Array.isArray(draft[key])) {
		draft[key] = [];
	}
	const idx = draft[key].indexOf(value);
	if (idx >= 0) {
		draft[key].splice(idx, 1);
	} else {
		draft[key].push(value);
	}
};

const resetDraft = () => {
	if (activeTab.value === 'train') {
		draft.planStatus = [];
		draft.traineeStatus = [];
	} else {
		draft.examTaskStatus = [];
		draft.examStatus = [];
	}
};

const confirmFilter = () => {
	if (activeTab.value === 'train') {
		applied.planStatus = [...draft.planStatus];
		applied.traineeStatus = [...draft.traineeStatus];
		filterVisible.value = false;
		fetchMyTrainList(true);
	} else {
		applied.examTaskStatus = [...draft.examTaskStatus];
		applied.examStatus = [...draft.examStatus];
		filterVisible.value = false;
		fetchMyExamList(true);
	}
};

const onExamCardTap = (item) => {
	if (item.ended) return;
	uni.navigateTo({
		url: '/pages/mine/learning-center/start-exam/start-exam',
	});
};

const onSearchConfirm = () => {
	if (activeTab.value === 'train') {
		fetchMyTrainList(true);
	} else {
		fetchMyExamList(true);
	}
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

/* 每行最多 3 个选项，超出自动换行（如考试结果 5 项：3+2） */
.filter-options--triple {
	flex-wrap: wrap;
}

.filter-options--triple .filter-chip {
	flex: 0 0 calc((100% - 40rpx) / 3);
	width: calc((100% - 40rpx) / 3);
	max-width: calc((100% - 40rpx) / 3);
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
