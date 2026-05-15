<template>
	<view class="hd-page">
		<view class="hd-header app-gradient-header">
			<custom-nav-bar title="隐患记录" :show-back="true" bg-color="transparent" tint-color="#ffffff" :blur="false" />

			<view class="hd-search-row">
				<view class="hd-search-box">
					<u-icon class="hd-search-icon" name="search" size="32rpx" color="#999999" />
					<input v-model="searchKeyword" class="hd-search-input" type="text" confirm-type="search" placeholder="查询"
						placeholder-class="hd-search-ph" @confirm="onSearchConfirm" />
					<view class="hd-search-btn" hover-class="hd-search-btn--active" :hover-stay-time="100"
						@click="onSearchConfirm">
						<text class="hd-search-btn-txt">搜索</text>
					</view>
				</view>
				<view class="hd-scan-wrap" hover-class="hd-scan-wrap--active" :hover-stay-time="100" @click="onScanTap">
					<image class="scan-icon" src="/static/image/topbar/scan.svg" mode="aspectFit"></image>
				</view>
			</view>

			<view class="hd-tabs-bar">
				<scroll-view class="hd-tabs-scroll" scroll-x :show-scrollbar="false">
					<view class="hd-tabs-inner">
						<view v-for="(tab, index) in tabs" :key="tab.key" class="hd-tab"
							:class="{ 'hd-tab--active': activeTabIndex === index }" hover-class="hd-tab--hover" :hover-stay-time="100"
							@click="onTabChange(index)">
							<text class="hd-tab-txt">{{ tab.label }}</text>
							<view v-if="tab.badge" class="hd-tab-badge">{{ tab.badge }}</view>
						</view>
					</view>
				</scroll-view>
				<view class="hd-filter-btn" hover-class="hd-filter-btn--active" :hover-stay-time="100" @click="onFilterTap">
					<u-icon name="level" size="40rpx" color="#ffffff" />
				</view>
			</view>
		</view>

		<scroll-view class="hd-list-scroll" scroll-y :show-scrollbar="false" refresher-enabled
			:refresher-triggered="refresherTriggered" @refresherrefresh="onPullRefresh" @refresherrestore="onRefreshRestore">
			<view class="hd-list-pad">
				<view v-for="item in displayList" :key="item.id" class="hd-card" hover-class="hd-card--hover"
					:hover-stay-time="100" @click="onCardClick(item)">
					<view class="hd-card-head">
						<text class="hd-card-title">{{ item.title }}</text>
						<view class="hd-tag" :class="item.tagClass">
							<text class="hd-tag-txt">{{ item.statusLabel }}</text>
						</view>
					</view>
					<view class="hd-card-meta">
						<text class="hd-meta-item">当前节点 {{ item.nodeName }}</text>
						<text class="hd-meta-item">发起人 {{ item.initiatorName }}</text>
					</view>
					<view class="hd-card-divider" />
					<view class="hd-card-foot">
						<view class="hd-time-wrap">
							<u-icon name="clock" size="24rpx" color="#999999" />
							<text class="hd-time-txt">{{ item.timeText }}</text>
						</view>
						<u-icon v-if="item.showArrow" name="arrow-right" size="28rpx" color="#cccccc" />
					</view>
				</view>

				<view v-if="displayList.length === 0" class="hd-empty">
					<u-empty mode="list" text="暂无隐患记录" margin-top="80" />
				</view>
				<view v-else class="hd-list-footer-space" />
			</view>
		</scroll-view>

		<view class="hd-fab" hover-class="hd-fab--active" :hover-stay-time="100" @click="onCreateTap">
			<u-icon name="plus" color="#ffffff" size="48rpx" />
		</view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

/** 搜索关键词：后续对接列表接口时作为 query 参数 */
const searchKeyword = ref('');
const activeTabIndex = ref(0);
const refresherTriggered = ref(false);

const tabs = [
	{ key: 'pending', label: '待我处理', badge: '99+' },
	{ key: 'created', label: '已发起' },
	{ key: 'done', label: '已处理' },
	{ key: 'cc', label: '抄送我' },
	{ key: 'all', label: '全部' }
];

/** 演示数据：与 UI 稿卡片文案、状态色一致，联调接口后替换为请求结果 */
const recordList = ref([
	{
		id: '1',
		title: '[2111-AF01] 板式喂料机',
		statusLabel: '新建',
		tagClass: 'hd-tag--new',
		nodeName: '初审',
		initiatorName: '徐三三',
		timeText: '2026.3.12 12:30:00',
		showArrow: false
	},
	{
		id: '2',
		title: '[2111-AF01] 板式喂料机',
		statusLabel: '已退回',
		tagClass: 'hd-tag--returned',
		nodeName: '初审',
		initiatorName: '徐三三',
		timeText: '2026.3.12 12:30:00',
		showArrow: true
	},
	{
		id: '3',
		title: '[2111-AF01] 板式喂料机',
		statusLabel: '待审核',
		tagClass: 'hd-tag--audit',
		nodeName: '初审',
		initiatorName: '徐三三',
		timeText: '2026.3.12 12:30:00',
		showArrow: true
	},
	{
		id: '4',
		title: '[2111-AF01] 板式喂料机',
		statusLabel: '处理中',
		tagClass: 'hd-tag--processing',
		nodeName: '初审',
		initiatorName: '徐三三',
		timeText: '2026.3.12 12:30:00',
		showArrow: true
	},
	{
		id: '5',
		title: '[2111-AF01] 板式喂料机',
		statusLabel: '已验收',
		tagClass: 'hd-tag--accepted',
		nodeName: '初审',
		initiatorName: '徐三三',
		timeText: '2026.3.12 12:30:00',
		showArrow: true
	}
]);

const displayList = computed(() => recordList.value);

const onTabChange = (index) => {
	if (activeTabIndex.value === index) {
		return;
	}
	activeTabIndex.value = index;
	// 切换 Tab 后重新拉列表（此处保留占位，避免联调前静默无反馈）
	uni.showToast({ title: `已切换：${tabs[index].label}`, icon: 'none', duration: 1200 });
};

const onSearchConfirm = () => {
	const kw = (searchKeyword.value || '').trim();
	uni.showToast({
		title: kw ? `搜索：${kw}` : '请输入查询条件',
		icon: 'none'
	});
};

const onScanTap = () => {
	uni.showToast({ title: '扫码查询（待接入）', icon: 'none' });
};

const onFilterTap = () => {
	uni.showToast({ title: '筛选（待接入）', icon: 'none' });
};

const onCardClick = (item) => {
	uni.showToast({ title: `记录 ${item.id}`, icon: 'none' });
};

const onCreateTap = () => {
	uni.showToast({ title: '新建隐患（待接入）', icon: 'none' });
};

const onPullRefresh = async () => {
	refresherTriggered.value = true;
	try {
		await new Promise((r) => setTimeout(r, 600));
		uni.showToast({ title: '已刷新', icon: 'none' });
	} finally {
		refresherTriggered.value = false;
	}
};

const onRefreshRestore = () => {
	refresherTriggered.value = false;
};

onMounted(() => {
	// 预留：进入页拉取列表；当前使用静态演示数据还原 UI
});
</script>

<style lang="scss" scoped>
.hd-page {
	display: flex;
	flex-direction: column;
	min-height: 100vh;
	background-color: $appBgColor;
	box-sizing: border-box;
}

.hd-header {
	flex-shrink: 0;
	padding-bottom: 32rpx;
	/* 稿图：顶栏蓝色略深于渐变末端，覆盖 design-system 默认值以贴近设计 */
	// background: linear-gradient(180deg, #2d7be8 0%, #4f9dff 48%, #6db0ff 100%) !important;
}

.hd-search-row {
	display: flex;
	flex-direction: row;
	align-items: center;
	padding: 8rpx 24rpx 20rpx;
	box-sizing: border-box;
	gap: 16rpx;
}

.hd-search-box {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: row;
	align-items: center;
	background-color: #ffffff;
	border-radius: 100rpx;
	padding: 4rpx 4rpx 4rpx 20rpx;
	box-sizing: border-box;
	box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.hd-search-icon {
	flex-shrink: 0;
	margin-right: 12rpx;
}

.hd-search-input {
	flex: 1;
	min-width: 0;
	height: 50rpx;
	font-size: 28rpx;
	color: $textColor;
}

.hd-search-ph {
	color: #bbbbbb;
}

.hd-search-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 56rpx;
	padding: 0 28rpx;
	flex-shrink: 0;
	border-radius: 56rpx;
	background: linear-gradient(280deg, #185BFF 1.47%, #179EFF 89.84%);
}

.hd-search-btn--active {
	opacity: 0.88;
}

.hd-search-btn-txt {
	font-size: 26rpx;
	color: #ffffff;
	font-weight: 500;
}

.hd-scan-wrap {
	width: 72rpx;
	height: 72rpx;
	border-radius: 16rpx;
	// background-color: rgba(255, 255, 255, 0.22);
	display: flex;
	align-items: center;
	justify-content: center;

	.scan-icon {
		width: 48rpx;
		height: 48rpx;
		object-fit: contain;
		object-position: center;
	}
}

.hd-scan-wrap--active {
	opacity: 0.85;
}

.hd-tabs-bar {
	display: flex;
	flex-direction: row;
	align-items: stretch;
	padding: 0 8rpx 0 0;
	box-sizing: border-box;
}

.hd-tabs-scroll {
	flex: 1;
	min-width: 0;
	height: 88rpx;
}

.hd-tabs-inner {
	display: inline-flex;
	flex-direction: row;
	align-items: center;
	height: 88rpx;
	padding-left: 16rpx;
	padding-right: 8rpx;
	box-sizing: border-box;
}

.hd-tab {
	position: relative;
	flex-shrink: 0;
	padding: 0 22rpx;
	height: 88rpx;
	display: inline-flex;
	flex-direction: row;
	align-items: center;
	justify-content: center;
}

.hd-tab-txt {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.75);
	white-space: nowrap;
	line-height: 40rpx;
}

.hd-tab--active .hd-tab-txt {
	color: #ffffff;
	font-weight: 600;
}

.hd-tab--active::after {
	content: '';
	position: absolute;
	left: 50%;
	bottom: 8rpx;
	transform: translateX(-50%);
	width: 48rpx;
	height: 6rpx;
	background-color: #ffffff;
	border-radius: 6rpx;
}

.hd-tab--hover {
	opacity: 0.88;
}

.hd-tab-badge {
	position: absolute;
	top: 8rpx;
	right: 2rpx;
	min-width: 36rpx;
	height: 32rpx;
	padding: 0 8rpx;
	border-radius: 20rpx;
	background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
	color: #ffffff;
	font-size: 20rpx;
	line-height: 32rpx;
	text-align: center;
	box-shadow: 0 2rpx 8rpx rgba(255, 77, 79, 0.35);
}

.hd-filter-btn {
	width: 88rpx;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
}

.hd-filter-btn--active {
	opacity: 0.8;
}

.hd-list-scroll {
	flex: 1;
	height: 0;
	min-height: 0;
	box-sizing: border-box;
}

.hd-list-pad {
	padding: 20rpx 24rpx 200rpx;
	box-sizing: border-box;
}

.hd-card {
	background-color: #ffffff;
	border-radius: 24rpx;
	padding: 28rpx 28rpx 24rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
	box-sizing: border-box;
}

.hd-card--hover {
	opacity: 0.96;
}

.hd-card-head {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	justify-content: space-between;
	gap: 16rpx;
	margin-bottom: 20rpx;
}

.hd-card-title {
	flex: 1;
	min-width: 0;
	font-size: 30rpx;
	font-weight: 600;
	color: $textColor;
	line-height: 44rpx;
}

.hd-tag {
	flex-shrink: 0;
	padding: 6rpx 16rpx;
	border-radius: 8rpx;
}

.hd-tag-txt {
	font-size: 24rpx;
	font-weight: 500;
	line-height: 32rpx;
}

.hd-tag--new {
	background-color: #e8f3ff;

	.hd-tag-txt {
		color: #1677ff;
	}
}

.hd-tag--returned {
	background-color: #fff3e6;

	.hd-tag-txt {
		color: #fa8c16;
	}
}

.hd-tag--audit {
	background-color: #e6fffb;

	.hd-tag-txt {
		color: #13c2c2;
	}
}

.hd-tag--processing {
	background-color: #f9f0ff;

	.hd-tag-txt {
		color: #722ed1;
	}
}

.hd-tag--accepted {
	background-color: #f5f5f5;

	.hd-tag-txt {
		color: #8c8c8c;
	}
}

.hd-card-meta {
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
	gap: 12rpx 40rpx;
}

.hd-meta-item {
	font-size: 26rpx;
	color: $selectColor;
	line-height: 40rpx;
}

.hd-card-divider {
	height: 1rpx;
	background-color: $borderLightColor;
	margin: 24rpx 0 20rpx;
}

.hd-card-foot {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
}

.hd-time-wrap {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 10rpx;
}

.hd-time-txt {
	font-size: 24rpx;
	color: $textLighterColor;
	line-height: 36rpx;
}

.hd-empty {
	padding-top: 40rpx;
}

.hd-list-footer-space {
	height: 40rpx;
}

.hd-fab {
	position: fixed;
	right: 32rpx;
	bottom: calc(48rpx + env(safe-area-inset-bottom));
	width: 112rpx;
	height: 112rpx;
	border-radius: 56rpx;
	z-index: 200;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(180deg, #4a9dff 0%, #1677ff 100%);
	box-shadow: 0 12rpx 32rpx rgba(22, 119, 255, 0.45);
}

.hd-fab--active {
	transform: scale(0.96);
	opacity: 0.95;
}
</style>
