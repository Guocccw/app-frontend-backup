<template>
	<view class="page">
		<custom-nav-bar title="培训详情" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view class="title-bar">
			<text class="title-bar-text">{{ trainingTitle }}</text>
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
				<view class="tab-item" :class="{ 'tab-item--active': statusTab === 'all' }" @tap="statusTab = 'all'">
					<text class="tab-text">全部</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': statusTab === 'done' }" @tap="statusTab = 'done'">
					<text class="tab-text">已完成</text>
				</view>
				<view class="tab-item" :class="{ 'tab-item--active': statusTab === 'undone' }" @tap="statusTab = 'undone'">
					<text class="tab-text">未完成</text>
				</view>
			</view>

			<view class="list-wrap">
				<view v-for="row in displayList" :key="row.id" class="record-card" hover-class="record-card--active"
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

const trainingTitle = ref('冀东铜川水泥2022年终安全考核培训学习');
const nameKeyword = ref('');
const statusTab = ref('all');

const memberList = ref([
	{
		id: '1',
		department: '人事部',
		status: 'completed',
		timestamp: '2020/05/30 08:00:00',
		userName: '张三',
	},
	{
		id: '2',
		department: '人事部',
		status: 'in_progress',
		timestamp: '2020/05/30 08:00:00',
		userName: '李四',
	},
	{
		id: '3',
		department: '生产部',
		status: 'not_started',
		timestamp: '2020/05/30 08:00:00',
		userName: '王五',
	},
	{
		id: '4',
		department: '安全部',
		status: 'completed',
		timestamp: '2020/05/31 09:30:00',
		userName: '赵六',
	},
]);

onLoad((options) => {
	if (options?.title) {
		trainingTitle.value = decodeURIComponent(options.title);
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

const displayList = computed(() => {
	let list = memberList.value;

	if (statusTab.value === 'done') {
		list = list.filter((r) => r.status === 'completed');
	} else if (statusTab.value === 'undone') {
		list = list.filter((r) => r.status === 'in_progress' || r.status === 'not_started');
	}

	const k = nameKeyword.value.trim();
	if (k) {
		list = list.filter((r) => r.userName.includes(k));
	}

	return list;
});

const openViewDetail = (row) => {
	const qualified = row.status === 'completed' ? 1 : 0;
	const score = row.status === 'completed' ? 88 : row.status === 'in_progress' ? 72 : 0;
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

.list-wrap {
	padding: 0 24rpx calc(32rpx + env(safe-area-inset-bottom));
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
	padding: 48rpx 0 80rpx;
	display: flex;
	justify-content: center;
}

.empty-tip-text {
	font-size: 28rpx;
	color: #b8c1cc;
}
</style>
