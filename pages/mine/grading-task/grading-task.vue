<template>
	<view class="page">
		<custom-nav-bar title="阅卷任务" back-text="返回" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view class="toolbar">
			<view class="search-box">
				<uni-icons class="search-icon" type="search" size="18" color="#b8c1cc" />
				<input class="search-input" type="text" confirm-type="search" placeholder="请输入姓名"
					placeholder-class="search-placeholder" v-model="keyword" />
				<view v-if="keyword.trim()" class="search-clear" hover-class="search-clear--active" @tap="keyword = ''">
					<uni-icons type="clear" size="18" color="#b8c1cc" />
				</view>
			</view>
		</view>

		<view class="tabs">
			<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'pending' }" @tap="activeTab = 'pending'">
				<text class="tab-text">待阅卷</text>
				<view v-if="pendingTotal > 0" class="tab-badge">{{ pendingTotal > 99 ? '99+' : pendingTotal }}</view>
			</view>
			<view class="tab-item" :class="{ 'tab-item--active': activeTab === 'done' }" @tap="activeTab = 'done'">
				<text class="tab-text">已阅卷</text>
				<uni-icons v-if="gradedTotal > 0" class="tab-side-icon" type="checkbox-filled" size="16" color="#3278ee" />
			</view>
		</view>

		<scroll-view class="list-scroll" scroll-y :show-scrollbar="false">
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

			<view v-if="!displayList.length" class="empty-tip">
				<uni-icons type="info" size="40" color="#d9d9d9" />
				<text class="empty-tip-text">{{ emptyHint }}</text>
			</view>
			<view class="scroll-bottom-space" />
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, computed } from 'vue';

const keyword = ref('');
const activeTab = ref('pending');

/** 接入接口后改为请求结果；当前为原型演示数据 */
const taskList = ref([
	{
		id: '1',
		examName: '安全培训考试',
		name: '张三',
		dept: '人事部',
		submitTime: '2022-09-20 12:00:00',
		status: 'pending',
	},
	{
		id: '2',
		examName: '安全培训考试',
		name: '李四',
		dept: '生产一部',
		submitTime: '2022-09-20 11:30:00',
		status: 'pending',
	},
	{
		id: '3',
		examName: '设备操作规程考核',
		name: '王五',
		dept: '设备管理部设备管理室',
		submitTime: '2022-09-19 16:20:00',
		status: 'pending',
	},
	{
		id: '4',
		examName: '消防安全知识测验',
		name: '赵六',
		dept: '安环部',
		submitTime: '2022-09-19 09:15:00',
		status: 'graded',
		score: 88,
	},
	{
		id: '5',
		examName: '安全培训考试',
		name: '钱七',
		dept: '仓储中心',
		submitTime: '2022-09-18 14:00:00',
		status: 'graded',
		score: 92,
	},
]);

const pendingTotal = computed(() => taskList.value.filter((t) => t.status === 'pending').length);
const gradedTotal = computed(() => taskList.value.filter((t) => t.status === 'graded').length);

const displayList = computed(() => {
	const k = keyword.value.trim();
	const byTab = taskList.value.filter((t) =>
		activeTab.value === 'pending' ? t.status === 'pending' : t.status === 'graded'
	);
	if (!k) return byTab;
	return byTab.filter((t) => t.name.includes(k));
});

const emptyHint = computed(() => {
	if (keyword.value.trim()) return '未找到匹配的姓名';
	return activeTab.value === 'pending' ? '暂无待阅卷任务' : '暂无已阅卷记录';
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
}

.search-box {
	display: flex;
	align-items: center;
	height: 72rpx;
	padding: 0 24rpx;
	background: #ffffff;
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
	background: transparent;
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
	padding: 0 24rpx;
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
