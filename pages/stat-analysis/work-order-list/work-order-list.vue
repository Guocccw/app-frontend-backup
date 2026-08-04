<template>
  <view class="wol-page">
    <view class="wol-header wol-header--gap">
      <custom-nav-bar
        :title="$t('statAnalysis.workOrderListTitle')"
        :show-back="true"
        bg-color="transparent"
        :blur="false"
        @back="goBack"
      />

      <view class="wol-search-row">
        <view class="wol-search-box">
          <image
            class="wol-search-icon"
            src="/static/image/stat-analysis/search.png"
            mode="aspectFit"
          />
          <input
            v-model="searchKeyword"
            class="wol-search-input"
            type="text"
            confirm-type="search"
            :placeholder="$t('statAnalysis.inspectionSearchPlaceholder')"
            placeholder-class="wol-search-ph"
            @confirm="onSearchConfirm"
          />
          <view
            class="wol-search-btn"
            hover-class="wol-search-btn--active"
            :hover-stay-time="100"
            @click="onSearchConfirm"
          >
            <text class="wol-search-btn-txt">{{ $t('common.search') }}</text>
          </view>
        </view>
        <view
          class="wol-scan-wrap"
          hover-class="wol-scan-wrap--active"
          :hover-stay-time="100"
          @click="onScanTap"
        >
          <image
            class="wol-scan-icon"
            src="/static/image/stat-analysis/scan-code.png"
            mode="aspectFit"
          />
        </view>
      </view>

      <view class="wol-tabs-bar">
        <scroll-view class="wol-tabs-scroll" scroll-x enable-flex :show-scrollbar="false">
          <view class="wol-tabs-inner">
            <view
              v-for="tab in tabs"
              :key="tab.key"
              class="wol-tab"
              :class="{ 'wol-tab--active': activeTypeTab === tab.key }"
              hover-class="wol-tab--hover"
              :hover-stay-time="100"
              @click="onTypeTabChange(tab.key)"
            >
              <text class="wol-tab-txt">{{ tab.label }}</text>
            </view>
          </view>
        </scroll-view>
        <view
          class="wol-filter-btn"
          :class="{ 'wol-filter-btn--active': isFilterActive }"
          hover-class="wol-filter-btn--active"
          :hover-stay-time="100"
          @click="onFilterTap"
        >
          <image
            class="wol-filter-icon"
            src="/static/image/stat-analysis/filter.png"
            mode="aspectFit"
          />
        </view>
      </view>
    </view>

    <view class="wol-body">
      <z-paging
        v-if="listReady"
        :key="pagingKey"
        ref="pagingRef"
        v-model="recordList"
        class="wol-list-paging"
        :fixed="false"
        :auto="true"
        :refresher-enabled="true"
        :use-virtual-list="true"
        cell-height-mode="dynamic"
        :preload-page="8"
        :inner-list-style="listPadStyle"
        :default-page-size="pageSize"
        :safe-area-inset-bottom="true"
        :loading-more-default-text="$t('common.loadingMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryList"
      >
        <template #empty>
          <view class="wol-empty">
            <u-empty
              mode="list"
              :text="$t('statAnalysis.workOrderEmptyList')"
              margin-top="80"
            />
          </view>
        </template>

        <!-- 虚拟列表：仅渲染可视区 cell；标题可能换行故用 dynamic 高度 -->
        <template #cell="{ item }">
          <view
            class="wol-card"
            hover-class="wol-card--hover"
            :hover-stay-time="100"
            @click="onCardClick(item)"
          >
            <view class="wol-card-head">
              <view class="wol-card-title-wrap">
                <text class="wol-card-title">{{ item.equipmentTitle }}</text>
                <text v-if="item.categoryTag" class="wol-category-tag">{{
                  item.categoryTag
                }}</text>
              </view>
              <view class="wol-tag" :class="item.statusTagClass">
                <text class="wol-tag-txt">{{ item.statusLabel }}</text>
              </view>
            </view>

            <view class="wol-card-row">
              <text class="wol-row-label">{{
                $t('statAnalysis.taskStatExecutor')
              }}</text>
              <text class="wol-row-value">{{ item.executorName }}</text>
            </view>

            <view class="wol-card-row">
              <text class="wol-row-label">{{
                $t('statAnalysis.inspectionPlannedTime')
              }}</text>
              <text class="wol-row-value">{{ item.plannedTimeText }}</text>
            </view>

            <view class="wol-card-row">
              <text class="wol-row-label">{{
                $t('statAnalysis.inspectionFinishTime')
              }}</text>
              <text class="wol-row-value">{{ item.finishTimeText }}</text>
            </view>
          </view>
        </template>
      </z-paging>

      <!-- 首屏 / Tab / 搜索 / 筛选 reload 时列表区加载动画；触底加载更多不遮挡 -->
      <view v-if="listLoading" class="wol-list-loading">
        <u-loading-icon
          mode="circle"
          size="40"
          :color="STAT_ANALYSIS_THEME.iconPrimary"
        />
        <text class="wol-list-loading-txt">{{ $t('common.loading') }}</text>
      </view>
    </view>
  </view>

  <u-popup
    :show="filterVisible"
    mode="bottom"
    round="24"
    @close="onFilterCancel"
  >
    <view class="wol-filter-popup">
      <view class="wol-filter-popup-header">
        <text class="wol-filter-popup-title">{{
          $t('statAnalysis.workOrderFilterTitle')
        }}</text>
        <view
          class="wol-filter-popup-close"
          hover-class="wol-filter-popup-close--active"
          :hover-stay-time="100"
          @click="onFilterCancel"
        >
          <u-icon
            name="close"
            size="36rpx"
            :color="STAT_ANALYSIS_THEME.iconSub"
          />
        </view>
      </view>

      <view class="wol-filter-section">
        <view class="wol-filter-section-head">
          <view class="wol-filter-section-bar" />
          <text class="wol-filter-section-title">{{
            $t('statAnalysis.workOrderFilterType')
          }}</text>
        </view>
        <view class="wol-filter-tags">
          <view
            v-for="opt in typeFilterOptions"
            :key="opt.value"
            class="wol-filter-tag"
            :class="{ 'wol-filter-tag--active': draftTypeFilter === opt.value }"
            hover-class="wol-filter-tag--hover"
            :hover-stay-time="100"
            @click="onDraftTypeSelect(opt.value)"
          >
            <text class="wol-filter-tag-txt">{{ opt.label }}</text>
            <view
              v-if="draftTypeFilter === opt.value"
              class="wol-filter-tag-check"
            >
              <u-icon
                name="checkmark"
                size="20rpx"
                :color="STAT_ANALYSIS_THEME.iconInverse"
              />
            </view>
          </view>
        </view>
      </view>

      <view class="wol-filter-section">
        <view class="wol-filter-section-head">
          <view class="wol-filter-section-bar" />
          <text class="wol-filter-section-title">{{
            $t('statAnalysis.workOrderFilterStatus')
          }}</text>
        </view>
        <view class="wol-filter-tags">
          <view
            v-for="opt in statusFilterOptions"
            :key="opt.value"
            class="wol-filter-tag"
            :class="{
              'wol-filter-tag--active': draftStatusFilter === opt.value,
            }"
            hover-class="wol-filter-tag--hover"
            :hover-stay-time="100"
            @click="onDraftStatusSelect(opt.value)"
          >
            <text class="wol-filter-tag-txt">{{ opt.label }}</text>
            <view
              v-if="draftStatusFilter === opt.value"
              class="wol-filter-tag-check"
            >
              <u-icon
                name="checkmark"
                size="20rpx"
                :color="STAT_ANALYSIS_THEME.iconInverse"
              />
            </view>
          </view>
        </view>
      </view>

      <view class="wol-filter-actions">
        <view
          class="wol-filter-btn-reset"
          hover-class="wol-filter-btn-reset--active"
          :hover-stay-time="100"
          @click="onFilterReset"
        >
          <text class="wol-filter-btn-reset-txt">{{
            $t('common.reset')
          }}</text>
        </view>
        <view
          class="wol-filter-btn-confirm"
          hover-class="wol-filter-btn-confirm--active"
          :hover-stay-time="100"
          @click="onFilterConfirm"
        >
          <text class="wol-filter-btn-confirm-txt">{{
            $t('common.confirm')
          }}</text>
        </view>
      </view>
    </view>
  </u-popup>
  <custom-global-modal />
</template>

<script setup>

import { STAT_ANALYSIS_THEME } from '../utils/stat-analysis-theme.js';
import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user.js';
import {
  useStatQuery,
  STAT_WORK_ORDER_LIST_CONTEXT_KEY,
} from '../composables/use-stat-query.js';
import {
  buildMaintAnalysisWorkOrderRequest,
  buildWorkOrderSearchRequest,
  isMaintAnalysisDrillQuery,
  normalizeWorkOrderItem,
  parseWorkOrderRows,
} from '../utils/work-order-search.js';

const { t } = useI18n();
const userStore = userInfoStore();
const statQuery = useStatQuery();
const { dateRange, selectedObject, curSpan, currentDate } = statQuery;

const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

const searchKeyword = ref('');
const activeTypeTab = ref('all');
const statusFilter = ref('all');
const draftTypeFilter = ref('');
const draftStatusFilter = ref('');
const filterVisible = ref(false);
const recordList = ref([]);
const listReady = ref(false);
const listLoading = ref(false);
const pagingKey = ref(0);
const pagingRef = ref(null);
const pageSize = 15;
/** 虚拟列表内边距（原 wol-list-pad），避免外层包一层导致占位高度计算偏差 */
const listPadStyle = {
  padding: '20rpx 24rpx 32rpx',
  boxSizing: 'border-box',
};
const maintReminderKey = ref('');
const materialCode = ref('');
const materialTaskType = ref('');
const taskStatsStatusKey = ref('');

const tabs = computed(() => [
  { key: 'all', label: t('common.all') },
  { key: 'maintenance', label: t('statAnalysis.taskStatMaintenance') },
  { key: 'repair', label: t('statAnalysis.taskStatRepair') },
]);

const typeFilterOptions = computed(() => [
  { value: 'maintenance', label: t('statAnalysis.taskStatMaintenance') },
  { value: 'repair', label: t('statAnalysis.taskStatRepair') },
]);

const statusFilterOptions = computed(() => [
  { value: 'pending', label: t('statAnalysis.repairStatusPendingExec') },
  { value: 'executed', label: t('statAnalysis.taskStatExecuted') },
]);

const isFilterActive = computed(
  () => activeTypeTab.value !== 'all' || statusFilter.value !== 'all'
);

function mapStatusToDraft(status) {
  if (!status || status === 'all') return '';
  if (status === 'done') return 'executed';
  return status;
}

function mapDraftToStatus(draft) {
  return draft || 'all';
}

function goBack() {
  uni.navigateBack({
    fail: () => uni.switchTab({ url: '/pages/home/home' }),
  });
}

function getPagingInstance() {
  const paging = pagingRef.value;
  return paging && typeof paging.reload === 'function' ? paging : null;
}

function reloadPaging() {
  nextTick(() => {
    const paging = getPagingInstance();
    if (paging) {
      paging.reload().catch(() => {});
      return;
    }
    pagingKey.value += 1;
  });
}

function completePaging(rows) {
  const paging = pagingRef.value;
  if (!paging || typeof paging.complete !== 'function') return;
  paging.complete(rows);
}

async function queryList(pageNo, pageSizeParam) {
  const isFirstPage = pageNo === 1;

  if (!orgId.value) {
    if (isFirstPage) {
      listLoading.value = false;
    }
    completePaging([]);
    return;
  }

  // 仅第一页（含 Tab/搜索/筛选 reload）展示列表区加载动画
  if (isFirstPage) {
    listLoading.value = true;
  }

  try {
    const queryContext = {
      orgId: orgId.value,
      keyword: searchKeyword.value,
      typeTab: activeTypeTab.value,
      statusFilter: statusFilter.value,
      taskStatsStatusKey: taskStatsStatusKey.value,
      dateRange: dateRange.value,
      selectedObject: selectedObject.value,
      maintReminderKey: maintReminderKey.value,
      materialCode: materialCode.value,
      materialTaskType: materialTaskType.value,
    };

    const request = isMaintAnalysisDrillQuery(queryContext)
      ? buildMaintAnalysisWorkOrderRequest(
          queryContext,
          pageNo - 1,
          pageSizeParam || pageSize
        )
      : buildWorkOrderSearchRequest(
          queryContext,
          pageNo - 1,
          pageSizeParam || pageSize
        );

    if (!request) {
      completePaging([]);
      return;
    }

    const res = await API.statAnalysis.searchTasks(request);
    const rows = parseWorkOrderRows(res).map(item =>
      normalizeWorkOrderItem(item, t)
    );
    completePaging(rows);
  } catch (error) {
    console.error('[工单列表] 加载失败:', error);
    showNoticeModal({
      title: t('statAnalysis.taskStatLoadListFailed'),
      icon: 'none',
    });
    const paging = pagingRef.value;
    if (paging && typeof paging.complete === 'function') {
      paging.complete(false);
    }
  } finally {
    if (isFirstPage) {
      listLoading.value = false;
    }
  }
}

function clearMaintDrillContext() {
  maintReminderKey.value = '';
  materialCode.value = '';
  materialTaskType.value = '';
  taskStatsStatusKey.value = '';
}

function hasActiveDrillContext() {
  return Boolean(
    maintReminderKey.value ||
      materialCode.value ||
      materialTaskType.value ||
      taskStatsStatusKey.value
  );
}

function onTypeTabChange(key) {
  if (activeTypeTab.value === key) return;
  // 下钻带来的状态筛选离开下钻上下文后不应沿用，否则会带着 pending/done 走通用查询
  const shouldResetStatus = hasActiveDrillContext();
  clearMaintDrillContext();
  if (shouldResetStatus) {
    statusFilter.value = 'all';
    draftStatusFilter.value = '';
  }
  activeTypeTab.value = key;
  reloadPaging();
}

function onSearchConfirm() {
  reloadPaging();
}

function onScanTap() {
  uni.scanCode({
    scanType: ['qrCode', 'barCode'],
    success: res => {
      searchKeyword.value = res.result || '';
      reloadPaging();
    },
    fail: error => {
      if (error?.errMsg && !String(error.errMsg).includes('cancel')) {
        showNoticeModal({ title: t('statAnalysis.scanFailed'), icon: 'none' });
      }
    },
  });
}

function onFilterTap() {
  draftTypeFilter.value =
    activeTypeTab.value === 'all' ? '' : activeTypeTab.value;
  draftStatusFilter.value = mapStatusToDraft(statusFilter.value);
  filterVisible.value = true;
}

function onDraftTypeSelect(value) {
  draftTypeFilter.value = draftTypeFilter.value === value ? '' : value;
}

function onDraftStatusSelect(value) {
  draftStatusFilter.value = draftStatusFilter.value === value ? '' : value;
}

function onFilterCancel() {
  filterVisible.value = false;
}

function onFilterReset() {
  draftTypeFilter.value = '';
  draftStatusFilter.value = '';
}

function onFilterConfirm() {
  filterVisible.value = false;
  const nextTypeTab = draftTypeFilter.value || 'all';
  const nextStatus = mapDraftToStatus(draftStatusFilter.value);
  const typeChanged = activeTypeTab.value !== nextTypeTab;
  const statusChanged = statusFilter.value !== nextStatus;
  if (!typeChanged && !statusChanged) return;
  clearMaintDrillContext();
  activeTypeTab.value = nextTypeTab;
  statusFilter.value = nextStatus;
  reloadPaging();
}

function onCardClick(item) {
  if (!item?.id) return;
  const taskType = item.taskType || item.raw?.taskType;
  if (String(taskType).toUpperCase() === 'BAOYANG') {
    uni.navigateTo({
      url: `/pages/maintenance/maintenance-detail?id=${item.id}`,
    });
    return;
  }
  uni.navigateTo({
    url: `/pages/repair/repair-info?id=${item.id}&nobtn=1`,
  });
}

function applyRouteOptions(options = {}) {
  const typeTab = options.tab || options.type;
  if (typeTab && ['all', 'maintenance', 'repair'].includes(typeTab)) {
    activeTypeTab.value = typeTab;
  }
  const status = options.status;
  if (status && ['all', 'pending', 'executed', 'done'].includes(status)) {
    statusFilter.value = status === 'executed' ? 'executed' : status;
    draftStatusFilter.value = mapStatusToDraft(statusFilter.value);
  }
  if (options.keyword) {
    searchKeyword.value = decodeURIComponent(options.keyword);
  }
}

function readWorkOrderListContext() {
  const cached = uni.getStorageSync(STAT_WORK_ORDER_LIST_CONTEXT_KEY);
  if (!cached || typeof cached !== 'object' || !cached.time) return;

  if (cached.selectedObject) {
    selectedObject.value = cached.selectedObject;
  }
  if (cached.curSpan?.id) {
    curSpan.value = { id: cached.curSpan.id };
  }
  if (cached.currentDate) {
    currentDate.value = cached.currentDate;
  }
  if (cached.typeTab) {
    activeTypeTab.value = cached.typeTab;
  }
  if (cached.statusFilter) {
    statusFilter.value = cached.statusFilter;
    draftStatusFilter.value = mapStatusToDraft(cached.statusFilter);
  }
  if (cached.maintReminderKey) {
    maintReminderKey.value = cached.maintReminderKey;
  }
  if (cached.materialCode) {
    materialCode.value = cached.materialCode;
  }
  if (cached.materialTaskType) {
    materialTaskType.value = cached.materialTaskType;
  }
  if (cached.taskStatsStatusKey) {
    taskStatsStatusKey.value = cached.taskStatsStatusKey;
  }
  uni.removeStorageSync(STAT_WORK_ORDER_LIST_CONTEXT_KEY);
}

function initWorkOrderListPage(options) {
  applyRouteOptions(options || {});
  readWorkOrderListContext();
  listReady.value = true;
}

workOrderListPageApi.initWorkOrderListPage = initWorkOrderListPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const workOrderListPageApi = {};

export default {
  onLoad(options) {
    workOrderListPageApi.initWorkOrderListPage?.(options);
  },
};
</script>

<style lang="scss">
page {
  height: 100%;
  overflow: hidden;
  background: #f5f5f5;
}
</style>

<style lang="scss" scoped>
.wol-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.wol-header {
  flex-shrink: 0;
  background:
    radial-gradient(
      circle at 8% 0%,
      rgba(203, 235, 255, 0.72) 0,
      rgba(203, 235, 255, 0) 38%
    ),
    radial-gradient(
      circle at 92% 0%,
      rgba(232, 224, 255, 0.72) 0,
      rgba(232, 224, 255, 0) 40%
    ),
    linear-gradient(
      180deg,
      #ecf6ff 0%,
      #f7fbff 58%,
      rgba(247, 251, 255, 0) 100%
    );

  &--gap {
    padding-bottom: 8rpx;
  }
}

.wol-search-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 8rpx 24rpx 16rpx;
  box-sizing: border-box;
  gap: 16rpx;
}

.wol-search-box {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  background-color: $appLightBgColor;
  border-radius: 100rpx;
  padding: 4rpx 4rpx 4rpx 20rpx;
  box-sizing: border-box;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.wol-search-icon {
  flex-shrink: 0;
  width: 32rpx;
  height: 32rpx;
  margin-right: 12rpx;
}

.wol-search-input {
  flex: 1;
  min-width: 0;
  height: 50rpx;
  font-size: 28rpx;
  color: $textColor;
}

.wol-search-ph {
  color: $textLighterColor;
}

.wol-search-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56rpx;
  padding: 0 28rpx;
  flex-shrink: 0;
  border-radius: 56rpx;
  background: linear-gradient(
    280deg,
    $mainColor 1.47%,
    lighten($mainColor, 12%) 89.84%
  );
}

.wol-search-btn--active {
  opacity: 0.88;
}

.wol-search-btn-txt {
  font-size: 26rpx;
  color: $appLightBgColor;
  font-weight: 500;
}

.wol-scan-wrap {
  width: 72rpx;
  height: 72rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.wol-scan-wrap--active {
  opacity: 0.85;
}

.wol-scan-icon {
  width: 48rpx;
  height: 48rpx;
}

.wol-tabs-bar {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  padding: 0 8rpx 0 0;
  box-sizing: border-box;
}

.wol-tabs-scroll {
  flex: 1;
  min-width: 0;
  height: 88rpx;
}

.wol-tabs-inner {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  height: 88rpx;
  padding: 0 8rpx 0 24rpx;
  box-sizing: border-box;
  width: 100%;
}

.wol-tab {
  position: relative;
  flex-shrink: 0;
  padding: 0 28rpx;
  height: 88rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 1;
}

.wol-tab-txt {
  font-size: 28rpx;
  color: $textLighterColor;
  white-space: nowrap;
  line-height: 40rpx;
}

.wol-tab--active .wol-tab-txt {
  color: $textColor;
  font-weight: 600;
}

.wol-tab--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 10rpx;
  transform: translateX(-50%);
  width: 56rpx;
  height: 6rpx;
  background-color: $textColor;
  border-radius: 6rpx;
}

.wol-tab--hover {
  opacity: 0.88;
}

.wol-filter-btn {
  width: 80rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.wol-filter-btn--active {
  opacity: 0.85;
}

.wol-filter-icon {
  width: 40rpx;
  height: 40rpx;
  object-fit: contain;
}

.wol-body {
  position: relative;
  flex: 1;
  min-height: 0;
  height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.wol-list-paging {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.wol-list-loading {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  background-color: rgba(245, 245, 245, 0.72);
}

.wol-list-loading-txt {
  margin-top: 16rpx;
  font-size: 26rpx;
  color: $textLighterColor;
  line-height: 36rpx;
}

.wol-list-pad {
  padding: 20rpx 24rpx calc(32rpx + constant(safe-area-inset-bottom));
  padding: 20rpx 24rpx calc(32rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.wol-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
}

.wol-card {
  position: relative;
  overflow: hidden;
  background-color: $appLightBgColor;
  border-radius: 24rpx;
  padding: 28rpx 28rpx 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
  background-image: url(/static/image/todo/item_bg.png);
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-position: center 2px;
}

.wol-card--hover {
  opacity: 0.96;
}

.wol-card-head {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.wol-card-title-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8rpx;
}

.wol-card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
  word-break: break-all;
}

.wol-category-tag {
  flex-shrink: 0;
  font-size: 24rpx;
  color: $mainColor;
  line-height: 44rpx;
}

.wol-tag {
  flex-shrink: 0;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
}

.wol-tag-txt {
  font-size: 24rpx;
  font-weight: 500;
  line-height: 32rpx;
}

.wol-tag--pending {
  background-color: rgba($mainColor, 0.06);

  .wol-tag-txt {
    color: $mainColor;
  }
}

.wol-tag--done {
  background-color: $uni-bg-color-grey;

  .wol-tag-txt {
    color: $textLighterColor;
  }
}

.wol-card-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 16rpx;
  margin-top: 12rpx;
}

.wol-row-label {
  flex-shrink: 0;
  width: 168rpx;
  font-size: 26rpx;
  color: $selectColor;
  line-height: 38rpx;
}

.wol-row-value {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: $textColor;
  line-height: 38rpx;
  word-break: break-all;
}

.wol-filter-popup {
  padding: 32rpx 32rpx calc(32rpx + constant(safe-area-inset-bottom));
  padding: 32rpx 32rpx calc(32rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background-color: $appLightBgColor;
}

.wol-filter-popup-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 32rpx;
}

.wol-filter-popup-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.wol-filter-popup-close {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.wol-filter-popup-close--active {
  opacity: 0.75;
}

.wol-filter-section {
  margin-bottom: 40rpx;
}

.wol-filter-section-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
}

.wol-filter-section-bar {
  width: 6rpx;
  height: 28rpx;
  border-radius: 6rpx;
  background-color: $mainColor;
}

.wol-filter-section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 40rpx;
}

.wol-filter-tags {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20rpx;
}

.wol-filter-tag {
  position: relative;
  min-height: 72rpx;
  padding: 16rpx 32rpx;
  border-radius: 12rpx;
  background-color: $appLightBgColor;
  border: 2rpx solid $borderLightColor;
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.wol-filter-tag--active {
  background-color: #edf4ff;
  border-color: $mainColor;
}

.wol-filter-tag--hover {
  opacity: 0.88;
}

.wol-filter-tag-txt {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.wol-filter-tag--active .wol-filter-tag-txt {
  color: $mainColor;
}

.wol-filter-tag-check {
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

.wol-filter-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24rpx;
}

.wol-filter-btn-reset,
.wol-filter-btn-confirm {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;
  box-sizing: border-box;
}

.wol-filter-btn-reset {
  background-color: $appLightBgColor;
  border: 2rpx solid $mainColor;
}

.wol-filter-btn-reset--active {
  opacity: 0.88;
}

.wol-filter-btn-reset-txt {
  font-size: 30rpx;
  color: $mainColor;
  font-weight: 500;
}

.wol-filter-btn-confirm {
  background-color: $mainColor;
}

.wol-filter-btn-confirm--active {
  opacity: 0.9;
}

.wol-filter-btn-confirm-txt {
  font-size: 30rpx;
  color: $appLightBgColor;
  font-weight: 500;
}
</style>

