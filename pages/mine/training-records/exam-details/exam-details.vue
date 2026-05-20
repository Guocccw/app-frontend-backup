<template>
	<view class="page">
		<custom-nav-bar title="培训详情" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view class="title-bar">
			<text class="title-bar-text">{{ examTitle }}</text>
		</view>

		<scroll-view class="main-scroll" scroll-y :show-scrollbar="false">
			<view class="toolbar">
				<view class="search-box">
					<uni-icons class="search-icon" type="search" size="18" color="#b8c1cc" />
					<input class="search-input" type="text" confirm-type="search" placeholder="请输入姓名"
						placeholder-class="search-placeholder" v-model="nameKeyword" />
				</view>
			</view>

			<view class="tabs">
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === 'all' }" @tap="filterTab = 'all'">
					<text class="tab-text">全部</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === 'passed' }" @tap="filterTab = 'passed'">
					<text class="tab-text">已通过</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === 'failed' }" @tap="filterTab = 'failed'">
					<text class="tab-text">未通过</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': filterTab === 'incomplete' }" @tap="filterTab = 'incomplete'">
					<text class="tab-text">未完成</text>
				</view>
			</view>

			<view class="list-wrap">
				<view v-for="row in displayList" :key="row.id" class="result-card" hover-class="result-card--active"
					@tap="openViewDetail(row)">
					<view class="card-body">
						<view class="card-left">
							<text class="dept">{{ row.department }}</text>
							<text class="time-spent">用时：{{ row.timeSpent }}</text>
							<view class="user-row">
								<view class="user-avatar">
									<uni-icons type="person-filled" size="22" color="#ffffff" />
								</view>
								<text class="user-name">{{ row.userName }}</text>
							</view>
						</view>
						<view class="card-right">
							<view class="status-tag" :class="'status-tag--' + row.resultStatus">{{ resultLabel(row.resultStatus) }}</view>
							<text class="score-text" :class="scoreClass(row)">{{ formatScore(row) }}</text>
						</view>
					</view>
				</view>
				<view v-if="!displayList.length" class="empty-tip">
					<text class="empty-tip-text">暂无人员</text>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';

const examTitle = ref('冀东铜川水泥2022年终安全考试');
const nameKeyword = ref('');
const filterTab = ref('all');

/** completed | passed: 灰标 + 蓝分；failed | not_participated: 红标 + 红分 */
const resultList = ref([
	{
		id: '1',
		department: '人事部',
		resultStatus: 'completed',
		timeSpent: "14:30''",
		userName: '张三',
		score: 89,
	},
	{
		id: '2',
		department: '人事部',
		resultStatus: 'passed',
		timeSpent: "14:30''",
		userName: '李四',
		score: 89,
	},
	{
		id: '3',
		department: '生产部',
		resultStatus: 'failed',
		timeSpent: "42:10''",
		userName: '王五',
		score: 59,
	},
	{
		id: '4',
		department: '安全部',
		resultStatus: 'not_participated',
		timeSpent: "--''",
		userName: '赵六',
		score: null,
	},
]);

onLoad((options) => {
	if (options?.title) {
		examTitle.value = decodeURIComponent(options.title);
	}
});

const resultLabel = (s) => {
	const map = {
		completed: '已完成',
		passed: '已通过',
		failed: '未通过',
		not_participated: '未参加',
	};
	return map[s] || '';
};

const formatScore = (row) => {
	if (row.score === null || row.score === undefined) return '--分';
	return `${row.score}分`;
};

const scoreClass = (row) => {
	if (row.resultStatus === 'failed' || row.resultStatus === 'not_participated') {
		return 'score-text--danger';
	}
	return 'score-text--primary';
};

const displayList = computed(() => {
	let list = resultList.value;

	if (filterTab.value === 'passed') {
		list = list.filter((r) => r.resultStatus === 'passed' || r.resultStatus === 'completed');
	} else if (filterTab.value === 'failed') {
		list = list.filter((r) => r.resultStatus === 'failed');
	} else if (filterTab.value === 'incomplete') {
		list = list.filter((r) => r.resultStatus === 'not_participated');
	}

	const k = nameKeyword.value.trim();
	if (k) {
		list = list.filter((r) => r.userName.includes(k));
	}

	return list;
});

const openViewDetail = (row) => {
	const ok = row.resultStatus === 'completed' || row.resultStatus === 'passed';
	const qualified = ok ? 1 : 0;
	let score = row.score;
	if (score === null || score === undefined) {
		score = ok ? 88 : 0;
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
	background: $appBgColor;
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

.main-scroll {
	flex: 1;
	height: 0;
	box-sizing: border-box;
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
	font-size: 28rpx;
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

.result-card {
	background: #ffffff;
	border-radius: 16rpx;
	padding: 28rpx 24rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.result-card--active {
	opacity: 0.96;
}

.card-body {
	display: flex;
	flex-direction: row;
	align-items: stretch;
	justify-content: space-between;
	gap: 20rpx;
}

.card-left {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.dept {
	font-size: 30rpx;
	font-weight: 600;
	color: #1a1a1a;
	line-height: 1.35;
}

.time-spent {
	margin-top: 14rpx;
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
	width: 56rpx;
	height: 56rpx;
	border-radius: 50%;
	background: #3278ee;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.user-name {
	margin-left: 14rpx;
	font-size: 28rpx;
	color: #1a1a1a;
	font-weight: 500;
}

.card-right {
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-items: flex-end;
	justify-content: space-between;
	min-height: 140rpx;
	padding-top: 2rpx;
}

.status-tag {
	padding: 6rpx 16rpx;
	font-size: 22rpx;
	border-radius: 8rpx;
	color: #ffffff;
	line-height: 1.2;
}

.status-tag--completed,
.status-tag--passed {
	background: #bfbfbf;
}

.status-tag--failed,
.status-tag--not_participated {
	background: #ff4d4f;
}

.score-text {
	font-size: 44rpx;
	font-weight: 600;
	line-height: 1.2;
	margin-top: auto;
	padding-bottom: 4rpx;
}

.score-text--primary {
	color: #3278ee;
}

.score-text--danger {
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
