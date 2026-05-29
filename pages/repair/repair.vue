<template>
	<view class="rp-page">
		<view class="rp-header app-gradient-header rp-header--gap">
			<custom-nav-bar :title="$t('device.repairPageTitle')" :show-back="true" bg-color="transparent"
				:tint-color="'#ffffff'" :blur="false" />

			<view class="rp-search-row">
				<view class="rp-search-box">
					<u-icon class="rp-search-icon" name="search" size="32rpx" color="#999999" />
					<input v-model="searchKeyword" class="rp-search-input" type="text" confirm-type="search"
						:placeholder="$t('device.repairSearchPlaceholder')" placeholder-class="rp-search-ph"
						@confirm="onSearchConfirm" />
					<view class="rp-search-btn" hover-class="rp-search-btn--active" :hover-stay-time="100"
						@click="onSearchConfirm">
						<text class="rp-search-btn-txt">{{ $t('device.repairSearch') }}</text>
					</view>
				</view>
				<view class="rp-scan-wrap" hover-class="rp-scan-wrap--active" :hover-stay-time="100" @click="onScanTap">
					<image class="scan-icon" src="/static/image/topbar/scan.svg" mode="aspectFit" />
				</view>
			</view>

			<view class="rp-tabs-bar">
				<scroll-view class="rp-tabs-scroll" scroll-x :show-scrollbar="false">
					<view class="rp-tabs-inner">
						<view v-for="(tab, index) in tabs" :key="tab.key" class="rp-tab"
							:class="{ 'rp-tab--active': activeTabIndex === index }" hover-class="rp-tab--hover" :hover-stay-time="100"
							@click="onTabChange(tab, index)">
							<text class="rp-tab-txt">{{ tab.label }}</text>
							<view v-if="tab.badge" class="rp-tab-badge">{{ tab.badge }}</view>
						</view>
					</view>
				</scroll-view>
				<view class="rp-filter-btn" :class="{ 'rp-filter-btn--open': filterVisible }"
					hover-class="rp-filter-btn--active" :hover-stay-time="100" @click="onFilterTap">
					<image class="filter-icon" src="/static/image/hidden-danger-manage/filter-box.png" mode="aspectFit" />
				</view>
			</view>

		</view>

		<view class="rp-body">
			<scroll-view class="rp-list-scroll" scroll-y :show-scrollbar="false" :lower-threshold="120" refresher-enabled
				:refresher-triggered="refresherTriggered" @scrolltolower="loadMore" @refresherrefresh="onPullRefresh"
				@refresherrestore="onRefreshRestore">
				<view class="rp-list-pad">
					<view v-if="loading" class="loading-wrap">
						<u-loading-icon mode="circle" size="40" />
					</view>
					<view v-else-if="recordList.length === 0" class="rp-empty">
						<u-empty mode="list" :text="$t('device.repairEmptyList')" margin-top="80" />
					</view>

					<template v-else>
						<view v-for="item in recordList" :key="item.id" class="rp-card" hover-class="rp-card--hover"
							:hover-stay-time="100" @click="onCardClick(item)">
							<view v-if="item.checkLabel" class="rp-stamp">
								<text class="rp-stamp-txt">{{ item.checkLabel }}</text>
							</view>
							<view class="rp-card-head">
								<text class="rp-card-title">{{ item.equipmentTitle }}</text>
								<view class="rp-tag" :class="item.tagClass">
									<text class="rp-tag-txt">{{ item.statusLabel }}</text>
								</view>
							</view>
							<view class="rp-card-row">
								<text class="rp-row-label">{{ $t('device.repairOrderDate') }}</text>
								<text class="rp-row-value">{{ item.orderDateText }}</text>
							</view>
							<view v-if="item.descText" class="rp-card-row rp-card-row--desc">
								<text class="rp-row-label">{{ $t('device.repairMaintDesc') }}</text>
								<text class="rp-row-value rp-row-value--ellipsis">{{ item.descText }}</text>
							</view>
							<view class="rp-card-foot">
								<u-icon name="arrow-right" size="28rpx" color="#cccccc" />
							</view>
						</view>
						<view v-if="recordList.length" class="rp-load-more">
							<text v-if="noMore" class="rp-load-more-txt">{{ $t('device.repairNoMore') }}</text>
							<text v-else-if="loadMoreLoading" class="rp-load-more-txt">{{ $t('device.repairLoadingMore') }}</text>
						</view>
					</template>

					<view v-if="!loading && recordList.length > 0" class="rp-list-footer-space" />
				</view>
			</scroll-view>
		</view>

		<u-popup :show="filterVisible" mode="bottom" round="24" @close="onFilterCancel">
			<view class="rp-filter-popup">
				<view class="rp-filter-popup-header">
					<text class="rp-filter-popup-title">{{ $t('device.repairFilterTitle') }}</text>
					<view class="rp-filter-popup-close" hover-class="rp-filter-popup-close--active" :hover-stay-time="100"
						@click="onFilterCancel">
						<u-icon name="close" size="36rpx" color="#999999" />
					</view>
				</view>
				<view class="rp-filter-section">
					<view class="rp-filter-section-head">
						<view class="rp-filter-section-bar" />
						<text class="rp-filter-section-title">{{ $t('device.repairFilterStatus') }}</text>
					</view>
					<view class="rp-filter-tags">
						<view v-for="opt in statusFilterOptions" :key="opt.value" class="rp-filter-tag"
							:class="{ 'rp-filter-tag--active': isDraftStatusActive(opt.value) }" hover-class="rp-filter-tag--hover"
							:hover-stay-time="100" @click="onSelectStatus(opt.value)">
							<text class="rp-filter-tag-txt">{{ opt.label }}</text>
							<view v-if="isDraftStatusActive(opt.value)" class="rp-filter-tag-check">
								<u-icon name="checkmark" size="20rpx" color="#ffffff" />
							</view>
						</view>
					</view>
				</view>
				<view class="rp-filter-actions">
					<view class="rp-filter-btn-cancel" hover-class="rp-filter-btn-cancel--active" :hover-stay-time="100"
						@click="onFilterCancel">
						<text class="rp-filter-btn-cancel-txt">{{ $t('common.cancel') }}</text>
					</view>
					<view class="rp-filter-btn-confirm" hover-class="rp-filter-btn-confirm--active" :hover-stay-time="100"
						@click="onFilterConfirm">
						<text class="rp-filter-btn-confirm-txt">{{ $t('device.repairConfirm') }}</text>
					</view>
				</view>
			</view>
		</u-popup>

		<view class="rp-bottom-bar">
			<view class="rp-create-btn" hover-class="rp-create-btn--active" :hover-stay-time="100" @click="onCreateTap">
				<text class="rp-create-btn-txt">{{ $t('device.repairCreateOrder') }}</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { $t } from '@/locale';

const userStore = userInfoStore();
const orgId = computed(() => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || '');

const searchKeyword = ref('');
const activeTabIndex = ref(0);
const refresherTriggered = ref(false);
const filterVisible = ref(false);
const draftStatuses = ref([]);
const appliedStatuses = ref([]);

/** tab.key -> processTodo；全部 Tab 不传 processTodo */
const TAB_PROCESS_TODO_MAP = {
	waitForMeNum: '0',
	inewlyCreatedNum: '1',
	ihaveDealtWithNum: '2',
	makeACopyForMeNum: '3',
	all: null,
};

const tabs = ref([
	{ key: 'waitForMeNum', label: $t('device.repairTabWaitForMe'), badge: '' },
	{ key: 'inewlyCreatedNum', label: $t('device.repairTabInitiated'), badge: '' },
	{ key: 'ihaveDealtWithNum', label: $t('device.repairTabProcessed'), badge: '' },
	{ key: 'makeACopyForMeNum', label: $t('device.repairTabCc'), badge: '' },
	{ key: 'all', label: $t('device.repairTabAll'), badge: '' },
]);

const activeTabKey = ref('waitForMeNum');
const recordList = ref([]);
const loading = ref(false);
const loadMoreLoading = ref(false);
const noMore = ref(false);
const currentPage = ref(0);
const pageSize = 15;

/** 维修工单状态码 -> 展示文案 */
const REPAIR_STATUS_LABEL = {
	XINJIAN: $t('device.repairStatusDispatch'),
	DAIZHIXING: $t('device.repairStatusPendingExec'),
	YIZHIXING: $t('device.repairStatusExecuted'),
	YIYANSHOU: $t('device.repairStatusAccepted'),
};

/** 维修工单状态码 -> 列表角标样式类 */
const REPAIR_STATUS_TAG_CLASS = {
	XINJIAN: 'rp-tag--dispatch',
	DAIZHIXING: 'rp-tag--pending',
	YIZHIXING: 'rp-tag--executed',
	YIYANSHOU: 'rp-tag--accepted',
};

const statusOptions = [
	{ value: 'all', label: $t('device.repairFilterAll') },
	{ value: 'XINJIAN', label: $t('device.repairStatusDispatch') },
	{ value: 'DAIZHIXING', label: $t('device.repairStatusPendingExec') },
	{ value: 'YIZHIXING', label: $t('device.repairStatusExecuted') },
	{ value: 'YIYANSHOU', label: $t('device.repairStatusAccepted') },
];

/** 弹框内展示的状态项（不含「综合」） */
const statusFilterOptions = computed(() => statusOptions.filter((opt) => opt.value !== 'all'));

const normalizeStatusCode = (status) => (status ? String(status).toUpperCase() : '');

const getStatusLabel = (status) => {
	const code = normalizeStatusCode(status);
	return REPAIR_STATUS_LABEL[code] || status || '';
};

const getStatusTagClass = (status) => {
	const code = normalizeStatusCode(status);
	return REPAIR_STATUS_TAG_CLASS[code] || '';
};

const formatOrderDate = (value) => {
	if (!value) {
		return '--';
	}
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		return `${value}`;
	}
	const pad = (num) => String(num).padStart(2, '0');
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** 列表项补充展示字段，避免模板内重复查找 */
const normalizeRepairItem = (item) => {
	const code = normalizeStatusCode(item?.status);
	const equipment = item?.equipment || {};
	const equipmentCode = equipment.code || '';
	const equipmentName = equipment.name || '';
	const equipmentTitle = equipmentCode
		? `[${equipmentCode}]${equipmentName}`
		: equipmentName || '--';
	const descText = (item?.maintDesc || item?.bugReport?.description || '').trim();
	let checkLabel = '';
	if (item?.checkConclusion === 'QUALIFIED') {
		checkLabel = $t('device.repairCheckQualified');
	} else if (item?.checkConclusion === 'UNQUALIFIED') {
		checkLabel = $t('device.repairCheckUnqualified');
	}
	return {
		...item,
		equipmentTitle,
		orderDateText: formatOrderDate(item?.createdDate),
		descText,
		checkLabel,
		tagClass: getStatusTagClass(item?.status),
		statusLabel: getStatusLabel(item?.status),
		statusKey: code,
	};
};

const formatBadge = (num) => {
	const value = Number(num) || 0;
	if (value <= 0) {
		return '';
	}
	return value > 99 ? '99+' : String(value);
};

const isDraftStatusActive = (value) => {
	if (value === 'all') {
		return draftStatuses.value.length === 0;
	}
	return draftStatuses.value.includes(value);
};

const buildListOrders = () => {
	if (activeTabKey.value === 'ihaveDealtWithNum') {
		return [{ property: 'maintTaskEndDate', direction: 'DESC' }];
	}
	if (['waitForMeNum', 'inewlyCreatedNum'].includes(activeTabKey.value)) {
		return [{ property: 'scheduleStartDate', direction: 'ASC' }];
	}
	return [{ property: 'createdDate', direction: 'DESC' }];
};

/** 组装列表/统计查询条件（与旧版 eqtrepairmain 一致：taskType=WEIXIU + processTodo + 可选状态/搜索） */
const buildListConditionChildren = (includeProcessTodo = true) => {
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
			property: 'taskType',
			value: ['WEIXIU'],
			operator: 'EQ',
			connect: 'SINGLE',
			children: null,
		},
		{
			property: 'status',
			value: ['WEISHENGXIAO'],
			operator: 'NE',
			connect: 'SINGLE',
			children: null,
		},
	];

	const processTodo = TAB_PROCESS_TODO_MAP[activeTabKey.value];
	if (includeProcessTodo && processTodo != null) {
		children.push({
			property: 'processTodo',
			value: [processTodo],
			operator: 'IN',
			connect: 'SINGLE',
			children: null,
		});
	}

	if (appliedStatuses.value.length > 0) {
		children.push({
			property: 'status',
			value: [...appliedStatuses.value],
			operator: 'IN',
			connect: 'SINGLE',
			children: null,
		});
	}

	const kw = (searchKeyword.value || '').trim();
	if (kw) {
		children.push({
			property: null,
			value: null,
			type: null,
			operator: null,
			connect: 'OR',
			children: [
				{
					property: 'equipment.code',
					value: [kw],
					operator: 'LIKE',
					connect: 'SINGLE',
					children: null,
				},
				{
					property: 'equipment.name',
					value: [kw],
					operator: 'LIKE',
					connect: 'SINGLE',
					children: null,
				},
			],
		});
	}

	return children;
};

const parseRepairRows = (res) => {
	if (Array.isArray(res?.data)) {
		return res.data;
	}
	if (Array.isArray(res?.data?.content)) {
		return res.data.content;
	}
	return [];
};

const fetchRepairTaskCount = async () => {
	if (!orgId.value) {
		return;
	}
	try {
		const params = {
			condition: {
				property: null,
				value: null,
				type: null,
				operator: null,
				connect: 'AND',
				children: buildListConditionChildren(false),
			},
			addition: {},
		};
		const res = await API.repair.getRepairTaskWorkFlowCountStateNum(params);
		if (res.status === 'success' && res.data) {
			tabs.value.forEach((tab) => {
				if (tab.key === 'all') {
					tab.badge = '';
					return;
				}
				tab.badge = formatBadge(res.data[tab.key]);
			});
		}
	} catch (error) {
		console.error('[设备维修] 统计数量失败:', error);
	}
};

const getRepairList = async (isRefresh = false) => {
	if (!orgId.value) {
		recordList.value = [];
		return;
	}
	if (isRefresh) {
		currentPage.value = 0;
		noMore.value = false;
	} else if (loading.value || loadMoreLoading.value || noMore.value) {
		return;
	}
	if (currentPage.value === 0) {
		loading.value = true;
	} else {
		loadMoreLoading.value = true;
	}
	try {
		const params = {
			page: {
				orders: buildListOrders(),
				page: currentPage.value,
				size: pageSize,
			},
			condition: {
				property: null,
				value: null,
				type: null,
				operator: null,
				connect: 'AND',
				children: buildListConditionChildren(true),
			},
			addition: {},
		};
		const res = await API.repair.getRepairTasks(params);
		const rawList = parseRepairRows(res);
		const list = rawList.map(normalizeRepairItem);
		if (isRefresh || currentPage.value === 0) {
			recordList.value = list;
		} else {
			recordList.value = [...recordList.value, ...list];
		}
		const pageable = res.pageable || {};
		const totalPages = pageable.totalPages ?? 0;
		noMore.value =
			pageable.last === true ||
			list.length < pageSize ||
			(totalPages > 0 && currentPage.value >= totalPages - 1);
		if (Number.isFinite(Number(pageable.number))) {
			currentPage.value = Number(pageable.number) + 1;
		} else if (list.length >= pageSize) {
			currentPage.value += 1;
		}
	} catch (error) {
		console.error('[设备维修] 列表加载失败:', error);
		uni.showToast({ title: $t('device.repairLoadFailed'), icon: 'none' });
		if (currentPage.value === 0) {
			recordList.value = [];
		}
		if (isRefresh) {
			noMore.value = true;
		}
	} finally {
		loading.value = false;
		loadMoreLoading.value = false;
	}
};

const onTabChange = (tab, index) => {
	if (activeTabIndex.value === index) {
		return;
	}
	activeTabIndex.value = index;
	activeTabKey.value = tab.key;
	getRepairList(true);
};

const onSearchConfirm = () => {
	getRepairList(true);
};

const onScanTap = () => {
	uni.navigateTo({
		url: '/pages/mine/scan/code',
	});
};

const onFilterTap = () => {
	draftStatuses.value = [...appliedStatuses.value];
	filterVisible.value = true;
};

const onFilterCancel = () => {
	draftStatuses.value = [...appliedStatuses.value];
	filterVisible.value = false;
};

const onSelectStatus = (value) => {
	if (value === 'all') {
		draftStatuses.value = [];
		return;
	}
	const list = [...draftStatuses.value];
	const index = list.indexOf(value);
	if (index >= 0) {
		list.splice(index, 1);
	} else {
		list.push(value);
	}
	draftStatuses.value = list;
};

const onFilterConfirm = () => {
	appliedStatuses.value = [...draftStatuses.value];
	filterVisible.value = false;
	getRepairList(true);
};

const onCardClick = (item) => {
	console.log('item++++___+++++', item);

	debugger

	if (!item?.id) {
		return;
	}
	if (item.status === 'DAIZHIXING') {
		uni.navigateTo({
			url: `/pages/repair/repair-pending-execution?id=${item.id}`,
		});
		// uni.navigateTo({
		// 	url: `/pages/repair/repair-info?id=${item.id}`,
		// 	fail: () => {
		// 		uni.showToast({ title: $t('device.repairDetailPending'), icon: 'none' });
		// 	},
		// });
	} else {
		uni.navigateTo({
			url: `/pages/repair/repair-info?id=${item.id}`,
			fail: () => {
				uni.showToast({ title: $t('device.repairDetailPending'), icon: 'none' });
			},
		});
	};
}

const onCreateTap = () => {
	uni.navigateTo({
		url: '/pages/repair/add-repair',
		fail: () => {
			uni.showToast({ title: $t('device.repairCreatePending'), icon: 'none' });
		},
	});
};

const onPullRefresh = async () => {
	refresherTriggered.value = true;
	try {
		await Promise.all([fetchRepairTaskCount(), getRepairList(true)]);
	} finally {
		refresherTriggered.value = false;
	}
};

const onRefreshRestore = () => {
	refresherTriggered.value = false;
};

const loadMore = async () => {
	if (noMore.value || loadMoreLoading.value || loading.value) {
		return;
	}
	await getRepairList(false);
};

onLoad(() => {
	fetchRepairTaskCount();
	getRepairList(true);
});
</script>

<style lang="scss" scoped>
.rp-page {
	display: flex;
	flex-direction: column;
	height: 100vh;
	overflow: hidden;
	background-color: $appBgColor;
	box-sizing: border-box;
}

.rp-header {
	flex-shrink: 0;
	padding-bottom: 0;

	&--gap {
		padding-bottom: 32rpx;
	}
}

.rp-body {
	flex: 1;
	min-height: 0;
	position: relative;
	display: flex;
	flex-direction: column;
}

.rp-filter-popup {
	background-color: #ffffff;
	padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
	box-sizing: border-box;
}

.rp-filter-popup-header {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	height: 96rpx;
	padding: 0 32rpx;
	box-sizing: border-box;
}

.rp-filter-popup-title {
	font-size: 32rpx;
	font-weight: 600;
	color: $textColor;
	line-height: 44rpx;
}

.rp-filter-popup-close {
	position: absolute;
	right: 24rpx;
	top: 50%;
	transform: translateY(-50%);
	width: 56rpx;
	height: 56rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.rp-filter-popup-close--active {
	opacity: 0.75;
}

.rp-filter-section {
	padding: 8rpx 32rpx 32rpx;
	box-sizing: border-box;
}

.rp-filter-section-head {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 12rpx;
	margin-bottom: 24rpx;
}

.rp-filter-section-bar {
	width: 6rpx;
	height: 28rpx;
	background-color: $mainColor;
	border-radius: 3rpx;
	flex-shrink: 0;
}

.rp-filter-section-title {
	font-size: 30rpx;
	font-weight: 600;
	color: $textColor;
	line-height: 42rpx;
}

.rp-filter-tags {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	column-gap: 20rpx;
	row-gap: 20rpx;
}

.rp-filter-tag {
	position: relative;
	width: 100%;
	height: 72rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 12rpx;
	background-color: #ffffff;
	border: 2rpx solid #e5e5e5;
	box-sizing: border-box;
	overflow: hidden;
}

.rp-filter-tag--active {
	background-color: #e8f3ff;
	border-color: $mainColor;

	.rp-filter-tag-txt {
		color: $mainColor;
		font-weight: 500;
	}
}

.rp-filter-tag--hover {
	opacity: 0.88;
}

.rp-filter-tag-txt {
	font-size: 28rpx;
	color: #666666;
	line-height: 40rpx;
}

.rp-filter-tag-check {
	position: absolute;
	right: 0;
	bottom: 0;
	width: 32rpx;
	height: 32rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: $mainColor;
	border-radius: 12rpx 0 12rpx 0;
}

.rp-filter-actions {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 24rpx;
	padding: 0 32rpx;
	box-sizing: border-box;
}

.rp-filter-btn-cancel,
.rp-filter-btn-confirm {
	flex: 1;
	height: 88rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 16rpx;
	box-sizing: border-box;
}

.rp-filter-btn-cancel {
	background-color: #ffffff;
	border: 2rpx solid $mainColor;
}

.rp-filter-btn-cancel--active {
	opacity: 0.88;
}

.rp-filter-btn-cancel-txt {
	font-size: 30rpx;
	color: $mainColor;
	font-weight: 500;
}

.rp-filter-btn-confirm {
	background-color: $mainColor;
}

.rp-filter-btn-confirm--active {
	opacity: 0.9;
}

.rp-filter-btn-confirm-txt {
	font-size: 30rpx;
	color: #ffffff;
	font-weight: 500;
}

.rp-search-row {
	display: flex;
	flex-direction: row;
	align-items: center;
	padding: 8rpx 24rpx 20rpx;
	box-sizing: border-box;
	gap: 16rpx;
}

.rp-search-box {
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

.rp-search-icon {
	flex-shrink: 0;
	margin-right: 12rpx;
}

.rp-search-input {
	flex: 1;
	min-width: 0;
	height: 50rpx;
	font-size: 28rpx;
	color: $textColor;
}

.rp-search-ph {
	color: #bbbbbb;
}

.rp-search-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 56rpx;
	padding: 0 28rpx;
	flex-shrink: 0;
	border-radius: 56rpx;
	background: linear-gradient(280deg, #185bff 1.47%, #179eff 89.84%);
}

.rp-search-btn--active {
	opacity: 0.88;
}

.rp-search-btn-txt {
	font-size: 26rpx;
	color: #ffffff;
	font-weight: 500;
}

.rp-scan-wrap {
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

.rp-scan-wrap--active {
	opacity: 0.85;
}

.rp-tabs-bar {
	display: flex;
	flex-direction: row;
	align-items: stretch;
	padding: 0 8rpx 0 0;
	box-sizing: border-box;
}

.rp-tabs-scroll {
	flex: 1;
	min-width: 0;
	height: 88rpx;
}

.rp-tabs-inner {
	display: inline-flex;
	flex-direction: row;
	align-items: center;
	height: 88rpx;
	padding-left: 16rpx;
	padding-right: 8rpx;
	box-sizing: border-box;
}

.rp-tab {
	position: relative;
	flex-shrink: 0;
	padding: 0 22rpx;
	height: 88rpx;
	display: inline-flex;
	flex-direction: row;
	align-items: center;
	justify-content: center;
}

.rp-tab-txt {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.75);
	white-space: nowrap;
	line-height: 40rpx;
}

.rp-tab--active .rp-tab-txt {
	color: #ffffff;
	font-weight: 600;
}

.rp-tab--active::after {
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

.rp-tab--hover {
	opacity: 0.88;
}

.rp-tab-badge {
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

.rp-filter-btn {
	width: 88rpx;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
}

.rp-filter-btn--active {
	opacity: 0.8;
}

.rp-filter-btn--open {
	opacity: 1;
}

.rp-list-scroll {
	flex: 1;
	height: 0;
	min-height: 0;
	overflow: hidden;
	box-sizing: border-box;
}

.rp-list-pad {
	padding: 20rpx 24rpx 200rpx;
	box-sizing: border-box;
}

.rp-card {
	position: relative;
	background-color: #ffffff;
	border-radius: 24rpx;
	padding: 28rpx 28rpx 20rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
	box-sizing: border-box;
	overflow: hidden;
	background-image: url(/static/image/todo/item_bg.png);
	background-repeat: no-repeat;
	background-size: 100% 100%;
	background-position: center 2px;
}

.rp-card--hover {
	opacity: 0.96;
}

.rp-stamp {
	position: absolute;
	top: 16rpx;
	right: 120rpx;
	width: 96rpx;
	height: 96rpx;
	border: 4rpx solid #1677ff;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	transform: rotate(-18deg);
	opacity: 0.72;
	pointer-events: none;
}

.rp-stamp-txt {
	font-size: 24rpx;
	color: #1677ff;
	font-weight: 600;
}

.rp-card-head {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	justify-content: space-between;
	gap: 16rpx;
	margin-bottom: 16rpx;
}

.rp-card-title {
	flex: 1;
	min-width: 0;
	font-size: 30rpx;
	font-weight: 600;
	color: $textColor;
	line-height: 44rpx;
}

.rp-tag {
	flex-shrink: 0;
	padding: 6rpx 16rpx;
	border-radius: 8rpx;
}

.rp-tag-txt {
	font-size: 24rpx;
	font-weight: 500;
	line-height: 32rpx;
}

.rp-tag--dispatch {
	background-color: #fff3e6;

	.rp-tag-txt {
		color: #fa8c16;
	}
}

.rp-tag--pending {
	background-color: #fff1f0;

	.rp-tag-txt {
		color: #ff4d4f;
	}
}

.rp-tag--executed {
	background-color: #e8f3ff;

	.rp-tag-txt {
		color: #1677ff;
	}
}

.rp-tag--accepted {
	background-color: #f5f5f5;

	.rp-tag-txt {
		color: #8c8c8c;
	}
}

.rp-card-row {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	gap: 12rpx;
	margin-bottom: 8rpx;
}

.rp-card-row--desc {
	margin-bottom: 12rpx;
}

.rp-row-label {
	flex-shrink: 0;
	font-size: 26rpx;
	color: $selectColor;
	line-height: 40rpx;
}

.rp-row-value {
	flex: 1;
	min-width: 0;
	font-size: 26rpx;
	color: $textColor;
	line-height: 40rpx;
}

.rp-row-value--ellipsis {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.rp-card-foot {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: flex-end;
	padding-top: 4rpx;
}

.rp-empty {
	padding-top: 40rpx;
}

.rp-load-more {
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 24rpx 0 8rpx;
}

.rp-load-more-txt {
	font-size: 24rpx;
	color: #999999;
	line-height: 36rpx;
}

.rp-list-footer-space {
	height: 40rpx;
}

.rp-bottom-bar {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 200;
	padding: 16rpx 24rpx calc(16rpx + env(safe-area-inset-bottom));
	background-color: #ffffff;
	box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
	box-sizing: border-box;
}

.rp-create-btn {
	height: 88rpx;
	border-radius: 16rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(280deg, #185bff 1.47%, #179eff 89.84%);
}

.rp-create-btn--active {
	opacity: 0.9;
}

.rp-create-btn-txt {
	font-size: 32rpx;
	color: #ffffff;
	font-weight: 600;
}
</style>
