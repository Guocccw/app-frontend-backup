<template>
	<view class="hd-page">
		<view class="hd-header app-gradient-header" :class="{ 'hd-header--gap': !filterVisible }">
			<custom-nav-bar :title="isPageTitleHidden ? '' : '隐患记录'" :show-back="true"
				:bg-color="isPageTitleHidden ? '#ffffff' : 'transparent'"
				:tint-color="isPageTitleHidden ? '#333333' : '#ffffff'" :blur="false" />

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
				<view class="hd-filter-btn" :class="{ 'hd-filter-btn--open': filterVisible }"
					hover-class="hd-filter-btn--active" :hover-stay-time="100" @click="onFilterTap">
					<image class="filter-icon" src="/static/image/hidden-danger-manage/filter-box.png" mode="aspectFit"></image>
				</view>
			</view>

			<view v-if="filterVisible" class="hd-filter-panel">
				<view class="hd-filter-section">
					<text class="hd-filter-section-title">状态</text>
					<view class="hd-filter-tags">
						<view v-for="opt in statusOptions" :key="opt.value" class="hd-filter-tag"
							:class="{ 'hd-filter-tag--active': isDraftStatusActive(opt.value) }" hover-class="hd-filter-tag--hover"
							:hover-stay-time="100" @click="onSelectStatus(opt.value)">
							<text class="hd-filter-tag-txt">{{ opt.label }}</text>
						</view>
					</view>
				</view>
				<view class="hd-filter-actions">
					<view class="hd-filter-btn-reset" hover-class="hd-filter-btn-reset--active" :hover-stay-time="100"
						@click="onFilterReset">
						<text class="hd-filter-btn-reset-txt">重置</text>
					</view>
					<view class="hd-filter-btn-confirm" hover-class="hd-filter-btn-confirm--active" :hover-stay-time="100"
						@click="onFilterConfirm">
						<text class="hd-filter-btn-confirm-txt">确认</text>
					</view>
				</view>
			</view>
		</view>

		<view class="hd-body">
			<scroll-view class="hd-list-scroll" scroll-y :show-scrollbar="false" refresher-enabled
				:refresher-triggered="refresherTriggered" @scroll="onListScroll" @refresherrefresh="onPullRefresh"
				@refresherrestore="onRefreshRestore">
				<view class="hd-list-pad">
					<view v-if="loading" class="loading-wrap">
						<u-loading-icon mode="circle" size="40"></u-loading-icon>
					</view>
					<view v-else-if="displayList.length === 0" class="hd-empty">
						<u-empty mode="list" text="暂无隐患记录" margin-top="80" />
					</view>

					<template v-else>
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
					</template>


					<view v-if="!loading && displayList.length > 0" class="hd-list-footer-space" />
				</view>
			</scroll-view>
			<view v-if="filterVisible" class="hd-filter-mask" @click="closeFilter" />
		</view>

		<view class="hd-fab" hover-class="hd-fab--active" :hover-stay-time="100" @click="onCreateTap">
			<u-icon name="plus" color="#ffffff" size="48rpx" />
		</view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
const userStore = userInfoStore();
const userInfo = userStore.userInfo;
const orgId = computed(() => userInfo?.currentOrgId || userInfo?.orgUnit?.id || '');

/** 搜索关键词：后续对接列表接口时作为 query 参数 */
const searchKeyword = ref('');
const activeTabIndex = ref(0);
const refresherTriggered = ref(false);

/** 列表上拉超过阈值：导航栏白底黑字并收起标题 */
const NAV_ELEVATE_SCROLL_TOP = 20;
const isPageTitleHidden = ref(false);

const tabs = [
	{ key: 'pending', label: '待我处理', badge: '99+' },
	{ key: 'created', label: '已发起' },
	{ key: 'done', label: '已处理' },
	{ key: 'cc', label: '抄送我' },
	{ key: 'all', label: '全部' }
];


const recordList = ref([
	{
		id: '1',
		title: '[2111-AF01] 板式喂料机',
		statusKey: 'new',
		statusLabel: '新建',
		tagClass: 'hd-tag--new',
		nodeName: '初审',
		initiatorName: '徐三三',
		timeText: '2026.3.12 12:30:00',
		showArrow: true
	},
	{
		id: '2',
		title: '[2111-AF01] 板式喂料机',
		statusKey: 'returned',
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
		statusKey: 'audit',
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
		statusKey: 'processing',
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
		statusKey: 'accepted',
		statusLabel: '已验收',
		tagClass: 'hd-tag--accepted',
		nodeName: '初审',
		initiatorName: '徐三三',
		timeText: '2026.3.12 12:30:00',
		showArrow: true
	}
]);


/** 状态筛选项：综合表示不过滤 */
const statusOptions = [
	{ value: 'all', label: '综合' },
	{ value: 'new', label: '新建' },
	{ value: 'returned', label: '已退回' },
	{ value: 'audit', label: '待审核' },
	{ value: 'processing', label: '处理中' },
	{ value: 'done', label: '已处理' },
	{ value: 'accepted', label: '已验收' }
];

const STATUS_LABEL_MAP = {
	new: '新建',
	returned: '已退回',
	audit: '待审核',
	processing: '处理中',
	done: '已处理',
	accepted: '已验收'
};

/** 筛选项 value -> 接口 BugReportStatusEnum */
const STATUS_API_MAP = {
	new: 'XINJIAN',
	returned: 'TUIHUI',
	audit: 'DAISHENHE',
	processing: 'YISHENHE',
	done: 'YICHULI',
	accepted: 'YIYANSHOU'
};

const filterVisible = ref(false);
/** 草稿/已应用状态均为多选；含 all 表示「综合」不过滤 */
const draftStatuses = ref(['all']);
const appliedStatuses = ref(['all']);

const isDraftStatusActive = (value) => draftStatuses.value.includes(value);

const displayList = computed(() => {
	const selected = appliedStatuses.value.filter((v) => v !== 'all');
	if (!selected.length) {
		return recordList.value;
	}
	const labels = selected.map((key) => STATUS_LABEL_MAP[key]).filter(Boolean);
	return recordList.value.filter((item) => labels.includes(item.statusLabel));
});

/** 将已选状态转为接口 status IN 条件值；综合或未选具体状态时返回 null */
const getStatusApiValues = (statusKeys) => {
	const selected = (statusKeys || []).filter((v) => v !== 'all');
	if (!selected.length) {
		return null;
	}
	return selected.map((key) => STATUS_API_MAP[key]).filter(Boolean);
};

// 加载状态
const loading = ref(false);
const loadMoreLoading = ref(false);
const noMore = ref(false);
const isRefreshing = ref(false);

// 分页参数
const currentPage = ref(0);
const pageSize = 10;
const totalElements = ref(0);

const onTabChange = (index) => {
	if (activeTabIndex.value === index) {
		return;
	}
	// debugger
	activeTabIndex.value = index;
	fetchHiddenDangerList(true)
};

const fetchHiddenDangerList = async (isRefresh = false) => {
	if (isRefresh) {
		currentPage.value = 0;
		// recordList.value = [];
		noMore.value = false;
	}

	loading.value = true;
	try {

		const params = {
			page: {
				orders: [{ property: 'code', direction: 'DESC' }],
				page: currentPage.value,
				size: pageSize,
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
					{
						property: 'processTodo',
						value: ['1'],
						operator: 'IN',
						connect: 'SINGLE',
						children: null,
					},
				],
			},
			addition: {
			},
		};
		const statusApiValues = getStatusApiValues(appliedStatuses.value);
		if (statusApiValues?.length) {
			params.condition.children.push({
				property: 'status',
				value: statusApiValues,
				operator: 'IN',
				connect: 'SINGLE',
				children: null,
			});
		}
		const res = await API.shiftHandover.getBugReports(params);
		// debugger
		if (res.status == 'success') {
			// recordList.value = res.data;
		}
	} catch (error) {
		if (currentPage.value > 0) {
			currentPage.value--;
		}
	} finally {
		// debugger
		loading.value = false;
		// loadMoreLoading.value = false;
	}
}

onLoad(() => {
	fetchHiddenDangerList(true);
});


const onSearchConfirm = () => {
	const kw = (searchKeyword.value || '').trim();
	// uni.showToast({
	// 	title: kw ? `搜索：${kw}` : '请输入查询条件',
	// 	icon: 'none'
	// });
};

const onScanTap = () => {
	uni.navigateTo({
		url: '/pages/mine/scan/code'
	});
};

const onFilterTap = () => {
	if (filterVisible.value) {
		closeFilter();
		return;
	}
	draftStatuses.value = [...appliedStatuses.value];
	filterVisible.value = true;
};

const closeFilter = () => {
	filterVisible.value = false;
};

const onSelectStatus = (value) => {
	// 「综合」与其它状态互斥：选综合即清空具体状态筛选
	if (value === 'all') {
		draftStatuses.value = ['all'];
		return;
	}
	let next = draftStatuses.value.filter((v) => v !== 'all');
	const index = next.indexOf(value);
	if (index >= 0) {
		next = next.filter((v) => v !== value);
	} else {
		next = [...next, value];
	}
	draftStatuses.value = next.length ? next : ['all'];
};

const onFilterReset = () => {
	draftStatuses.value = ['all'];
};

const onFilterConfirm = () => {
	appliedStatuses.value = [...draftStatuses.value];
	filterVisible.value = false;
	fetchHiddenDangerList(true);
};

/** 进入隐患审核页（可编辑审核表单）的状态 */
const REVIEW_NAV_STATUS_KEYS = ['new', 'returned', 'processing'];

/** 进入隐患信息页：待审核可撤回，已验收为只读详情 */
const INFO_NAV_STATUS_KEYS = ['audit', 'accepted'];

const onCardClick = (item) => {
	const statusKey = item?.statusKey;
	if (!statusKey) {
		return;
	}

	if (REVIEW_NAV_STATUS_KEYS.includes(statusKey)) {
		uni.navigateTo({
			url: `/pages/hidden-danger-manage/hidden-danger-review/hidden-danger-review?id=${item.id}&status=${statusKey}`
		});
		return;
	}

	if (INFO_NAV_STATUS_KEYS.includes(statusKey)) {
		uni.navigateTo({
			url: `/pages/hidden-danger-manage/hidden-danger-information/hidden-danger-information?id=${item.id}&status=${statusKey}`
		});
		return;
	}

	uni.showToast({ title: '当前状态暂不支持查看', icon: 'none' });
};

const onCreateTap = () => {
	uni.navigateTo({
		url: '/pages/hidden-danger-manage/add-hidden-danger'
	});
	// uni.showToast({ title: '新建隐患（待接入）', icon: 'none' });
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

const onListScroll = (event) => {
	const top = event?.detail?.scrollTop || 0;
	isPageTitleHidden.value = top > NAV_ELEVATE_SCROLL_TOP;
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
	padding-bottom: 0;

	&--gap {
		padding-bottom: 32rpx;
	}

	/* 稿图：顶栏蓝色略深于渐变末端，覆盖 design-system 默认值以贴近设计 */
	// background: linear-gradient(180deg, #2d7be8 0%, #4f9dff 48%, #6db0ff 100%) !important;
}

.hd-body {
	flex: 1;
	min-height: 0;
	position: relative;
	display: flex;
	flex-direction: column;
}

.hd-filter-mask {
	position: absolute;
	left: 0;
	right: 0;
	top: 0;
	bottom: 0;
	z-index: 80;
	background-color: rgba(0, 0, 0, 0.45);
}

.hd-filter-panel {
	background-color: #ffffff;
	padding: 28rpx 24rpx 32rpx;
	box-sizing: border-box;
	border-radius: 0 0 24rpx 24rpx;
	box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.08);
}

.hd-filter-section-title {
	display: block;
	font-size: 30rpx;
	font-weight: 600;
	color: $textColor;
	line-height: 42rpx;
	margin-bottom: 24rpx;
}

.hd-filter-tags {
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	column-gap: 20rpx;
	row-gap: 20rpx;
}

.hd-filter-tag {
	width: 100%;
	height: 64rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 12rpx;
	background-color: #f5f5f5;
	box-sizing: border-box;
}

.hd-filter-tag--active {
	background-color: #e8f3ff;

	.hd-filter-tag-txt {
		color: #1677ff;
		font-weight: 500;
	}
}

.hd-filter-tag--hover {
	opacity: 0.88;
}

.hd-filter-tag-txt {
	font-size: 26rpx;
	color: #666666;
	line-height: 36rpx;
}

.hd-filter-actions {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 24rpx;
	margin-top: 12rpx;
}

.hd-filter-btn-reset,
.hd-filter-btn-confirm {
	flex: 1;
	height: 88rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 16rpx;
	box-sizing: border-box;
}

.hd-filter-btn-reset {
	background-color: #f5f5f5;
}

.hd-filter-btn-reset--active {
	opacity: 0.88;
}

.hd-filter-btn-reset-txt {
	font-size: 30rpx;
	color: #666666;
	font-weight: 500;
}

.hd-filter-btn-confirm {
	background: linear-gradient(280deg, #185bff 1.47%, #179eff 89.84%);
}

.hd-filter-btn-confirm--active {
	opacity: 0.9;
}

.hd-filter-btn-confirm-txt {
	font-size: 30rpx;
	color: #ffffff;
	font-weight: 500;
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

.filter-icon {
	width: 20px;
	height: 20px;
	object-fit: contain;
	object-position: center;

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
	width: 78rpx;
	height: 4rpx;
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

.hd-filter-btn--open {
	opacity: 1;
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
	background-color: $appLightBgColor;
	border-radius: 24rpx;
	padding: 28rpx 28rpx 24rpx;
	margin-bottom: 24rpx;
	padding: 28rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
	background-image: url("~@/static/image/todo/item_bg.png");
	background-repeat: no-repeat;
	background-origin: 100% 100%;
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
