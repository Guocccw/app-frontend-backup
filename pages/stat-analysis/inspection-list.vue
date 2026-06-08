<template>
  <view class="il-page">
    <view class="il-header app-gradient-header il-header--gap">
      <custom-nav-bar
        :title="$t('device.inspectionListTitle')"
        :show-back="true"
        bg-color="transparent"
        tint-color="#ffffff"
        :blur="false"
        @back="goBack"
      />

      <view class="il-search-row">
        <view class="il-search-box">
          <u-icon class="il-search-icon" name="search" size="32rpx" color="#999999" />
          <input
            v-model="searchKeyword"
            class="il-search-input"
            type="text"
            confirm-type="search"
            :placeholder="$t('device.inspectionSearchPlaceholder')"
            placeholder-class="il-search-ph"
            @confirm="onSearchConfirm"
          />
          <view class="il-search-btn" hover-class="il-search-btn--active" :hover-stay-time="100" @click="onSearchConfirm">
            <text class="il-search-btn-txt">{{ $t('device.repairSearch') }}</text>
          </view>
        </view>
        <view class="il-scan-wrap" hover-class="il-scan-wrap--active" :hover-stay-time="100" @click="onScanTap">
          <image class="il-scan-icon" src="/static/image/topbar/scan.svg" mode="aspectFit" />
        </view>
      </view>

      <scroll-view class="il-tabs-scroll" scroll-x :show-scrollbar="false">
        <view class="il-tabs-inner">
          <view
            v-for="tab in tabs"
            :key="tab.key"
            class="il-tab"
            :class="{ 'il-tab--active': activeTabKey === tab.key }"
            hover-class="il-tab--hover"
            :hover-stay-time="100"
            @click="onTabChange(tab.key)"
          >
            <text class="il-tab-txt">{{ tab.label }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <view class="il-body">
      <scroll-view
        class="il-list-scroll"
        scroll-y
        :show-scrollbar="false"
        :lower-threshold="120"
        refresher-enabled
        :refresher-triggered="refresherTriggered"
        @scrolltolower="loadMore"
        @refresherrefresh="onPullRefresh"
        @refresherrestore="onRefreshRestore"
      >
        <view class="il-list-pad">
          <view v-if="loading" class="loading-wrap">
            <u-loading-icon mode="circle" size="40" />
          </view>

          <view v-else-if="recordList.length === 0" class="il-empty">
            <u-empty mode="list" :text="$t('device.inspectionEmptyList')" margin-top="80" />
          </view>

          <template v-else>
            <view
              v-for="item in recordList"
              :key="item.id"
              class="il-card"
              hover-class="il-card--hover"
              :hover-stay-time="100"
              @click="onCardClick(item)"
            >
              <view class="il-card-head">
                <view class="il-card-title-wrap">
                  <text v-if="item.overdue" class="il-overdue-tag">【{{ $t('device.inspectionOverdueTag') }}】</text>
                  <text class="il-card-title">{{ item.equipmentTitle }}</text>
                  <text v-if="item.categoryTag" class="il-category-tag">{{ item.categoryTag }}</text>
                </view>
                <view v-if="item.showStatusTag" class="il-tag" :class="item.statusTagClass">
                  <text class="il-tag-txt">{{ item.statusLabel }}</text>
                </view>
              </view>

              <view class="il-card-row">
                <text class="il-row-label">{{ $t('device.inspectionPlannedInspector') }}</text>
                <view class="il-row-value-wrap">
                  <text class="il-row-value">{{ getPersonDisplay(item, 'planned') }}</text>
                  <view
                    v-if="shouldShowPersonExpand(item, 'planned')"
                    class="il-row-expand"
                    hover-class="il-row-expand--hover"
                    :hover-stay-time="100"
                    @click.stop="togglePersonExpand(item.id, 'planned')"
                  >
                    <u-icon name="arrow-right-double" size="28rpx" color="#1677ff" />
                  </view>
                </view>
              </view>

              <view class="il-card-row">
                <text class="il-row-label">{{ $t('device.inspectionActualInspector') }}</text>
                <view class="il-row-value-wrap">
                  <text class="il-row-value">{{ getPersonDisplay(item, 'actual') }}</text>
                  <view
                    v-if="shouldShowPersonExpand(item, 'actual')"
                    class="il-row-expand"
                    hover-class="il-row-expand--hover"
                    :hover-stay-time="100"
                    @click.stop="togglePersonExpand(item.id, 'actual')"
                  >
                    <u-icon name="arrow-right-double" size="28rpx" color="#1677ff" />
                  </view>
                </view>
              </view>

              <view class="il-card-row">
                <text class="il-row-label">{{ $t('device.inspectionPlannedTime') }}</text>
                <text class="il-row-value">{{ item.plannedTimeText }}</text>
              </view>

              <view class="il-card-row">
                <text class="il-row-label">{{ $t('device.inspectionFinishTime') }}</text>
                <text class="il-row-value">{{ item.finishTimeText }}</text>
              </view>
            </view>

            <view v-if="recordList.length" class="il-load-more">
              <text v-if="noMore" class="il-load-more-txt">{{ $t('device.repairNoMore') }}</text>
              <text v-else-if="loadMoreLoading" class="il-load-more-txt">{{ $t('device.repairLoadingMore') }}</text>
            </view>
          </template>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user.js';
import { useStatQuery, STAT_INSPECTION_LIST_CONTEXT_KEY } from './composables/use-stat-query.js';
import {
  buildInspectionSearchRequest,
  normalizeInspectionItem,
  parseInspectionRows,
} from './utils/inspection-search.js';

const PERSON_DISPLAY_MAX = 8;

const { t } = useI18n();
const userStore = userInfoStore();
const statQuery = useStatQuery();
const { dateRange, selectedObject, curSpan, currentDate } = statQuery;

const orgId = computed(() => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || '');

const searchKeyword = ref('');
const activeTabKey = ref('pending');
const recordList = ref([]);
const loading = ref(false);
const loadMoreLoading = ref(false);
const noMore = ref(false);
const refresherTriggered = ref(false);
const currentPage = ref(0);
const pageSize = 15;
const expandedPersonKeys = ref({});

const tabs = computed(() => [
  { key: 'all', label: t('device.taskStatAllScope') },
  { key: 'pending', label: t('device.taskStatPendingInspection') },
  { key: 'missed', label: t('device.taskStatMissedInspection') },
  { key: 'done', label: t('device.taskStatInspected') },
]);

function goBack() {
  uni.navigateBack({
    fail: () => uni.switchTab({ url: '/pages/home/home' }),
  });
}

function getPersonField(item, field) {
  return field === 'planned' ? item.plannedInspector : item.actualInspector;
}

function getPersonExpandKey(id, field) {
  return `${id}:${field}`;
}

function isPersonExpanded(id, field) {
  return !!expandedPersonKeys.value[getPersonExpandKey(id, field)];
}

function shouldShowPersonExpand(item, field) {
  const text = getPersonField(item, field);
  if (!text || text === '--') return false;
  return text.length > PERSON_DISPLAY_MAX && !isPersonExpanded(item.id, field);
}

function getPersonDisplay(item, field) {
  const text = getPersonField(item, field);
  if (!text || text === '--') return '--';
  if (isPersonExpanded(item.id, field) || text.length <= PERSON_DISPLAY_MAX) {
    return text;
  }
  return `${text.slice(0, PERSON_DISPLAY_MAX)}...`;
}

function togglePersonExpand(id, field) {
  const key = getPersonExpandKey(id, field);
  expandedPersonKeys.value = {
    ...expandedPersonKeys.value,
    [key]: !expandedPersonKeys.value[key],
  };
}

async function fetchList(isRefresh = false) {
  if (!orgId.value) {
    recordList.value = [];
    noMore.value = true;
    return;
  }

  if (isRefresh) {
    currentPage.value = 0;
    noMore.value = false;
    expandedPersonKeys.value = {};
  }

  if (isRefresh || currentPage.value === 0) {
    loading.value = true;
  } else {
    loadMoreLoading.value = true;
  }

  try {
    const request = buildInspectionSearchRequest(
      {
        orgId: orgId.value,
        keyword: searchKeyword.value,
        statusTab: activeTabKey.value,
        dateRange: dateRange.value,
        selectedObject: selectedObject.value,
      },
      currentPage.value,
      pageSize,
    );

    if (!request) {
      recordList.value = [];
      noMore.value = true;
      return;
    }

    const res = await API.statAnalysis.searchPatrolTasks(request);
    const rows = parseInspectionRows(res).map(item => normalizeInspectionItem(item, t));

    if (isRefresh || currentPage.value === 0) {
      recordList.value = rows;
    } else {
      recordList.value = [...recordList.value, ...rows];
    }

    noMore.value = rows.length < pageSize;
    if (!noMore.value) {
      currentPage.value += 1;
    }
  } catch (error) {
    console.error('[巡检列表] 加载失败:', error);
    if (isRefresh || currentPage.value === 0) {
      recordList.value = [];
    }
    noMore.value = true;
    uni.showToast({ title: t('device.inspectionLoadListFailed'), icon: 'none' });
  } finally {
    loading.value = false;
    loadMoreLoading.value = false;
  }
}

function onTabChange(key) {
  if (activeTabKey.value === key) return;
  activeTabKey.value = key;
  fetchList(true);
}

function onSearchConfirm() {
  fetchList(true);
}

function onScanTap() {
  uni.scanCode({
    scanType: ['qrCode', 'barCode'],
    success: res => {
      searchKeyword.value = res.result || '';
      fetchList(true);
    },
    fail: error => {
      if (error?.errMsg && !String(error.errMsg).includes('cancel')) {
        uni.showToast({ title: error.errMsg, icon: 'none' });
      }
    },
  });
}

function onPullRefresh() {
  refresherTriggered.value = true;
  fetchList(true).finally(() => {
    refresherTriggered.value = false;
  });
}

function onRefreshRestore() {
  refresherTriggered.value = false;
}

function loadMore() {
  if (loading.value || loadMoreLoading.value || noMore.value) return;
  fetchList(false);
}

function onCardClick(item) {
  if (!item?.id) return;
  // 详情页待接入，先保留点击反馈
  console.log('[巡检列表] 点击任务:', item.id);
}

function applyRouteOptions(options = {}) {
  const tab = options.tab || options.status;
  if (tab && ['all', 'pending', 'missed', 'done'].includes(tab)) {
    activeTabKey.value = tab;
  }
  if (options.keyword) {
    searchKeyword.value = decodeURIComponent(options.keyword);
  }
}

function readInspectionListContext() {
  const cached = uni.getStorageSync(STAT_INSPECTION_LIST_CONTEXT_KEY);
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
  uni.removeStorageSync(STAT_INSPECTION_LIST_CONTEXT_KEY);
}

onLoad(options => {
  applyRouteOptions(options || {});
  readInspectionListContext();
  fetchList(true);
});
</script>

<style lang="scss" scoped>
.il-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.il-header {
  flex-shrink: 0;

  &--gap {
    padding-bottom: 24rpx;
  }
}

.il-search-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 8rpx 24rpx 16rpx;
  box-sizing: border-box;
  gap: 16rpx;
}

.il-search-box {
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

.il-search-icon {
  flex-shrink: 0;
  margin-right: 12rpx;
}

.il-search-input {
  flex: 1;
  min-width: 0;
  height: 50rpx;
  font-size: 28rpx;
  color: $textColor;
}

.il-search-ph {
  color: #bbbbbb;
}

.il-search-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56rpx;
  padding: 0 28rpx;
  flex-shrink: 0;
  border-radius: 56rpx;
  background: linear-gradient(280deg, #185bff 1.47%, #179eff 89.84%);
}

.il-search-btn--active {
  opacity: 0.88;
}

.il-search-btn-txt {
  font-size: 26rpx;
  color: #ffffff;
  font-weight: 500;
}

.il-scan-wrap {
  width: 72rpx;
  height: 72rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.il-scan-wrap--active {
  opacity: 0.85;
}

.il-scan-icon {
  width: 48rpx;
  height: 48rpx;
}

.il-tabs-scroll {
  width: 100%;
  height: 88rpx;
}

.il-tabs-inner {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  height: 88rpx;
  padding: 0 24rpx;
  box-sizing: border-box;
}

.il-tab {
  position: relative;
  flex-shrink: 0;
  padding: 0 28rpx;
  height: 88rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.il-tab-txt {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.75);
  white-space: nowrap;
  line-height: 40rpx;
}

.il-tab--active .il-tab-txt {
  color: #ffffff;
  font-weight: 600;
}

.il-tab--active::after {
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

.il-tab--hover {
  opacity: 0.88;
}

.il-body {
  flex: 1;
  min-height: 0;
  height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.il-list-scroll {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.il-list-pad {
  padding: 20rpx 24rpx calc(32rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.loading-wrap,
.il-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
}

.il-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 28rpx 24rpx 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
}

.il-card--hover {
  opacity: 0.96;
}

.il-card-head {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.il-card-title-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8rpx;
}

.il-overdue-tag {
  flex-shrink: 0;
  font-size: 28rpx;
  font-weight: 600;
  color: #ff4d4f;
  line-height: 44rpx;
}

.il-card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  line-height: 44rpx;
  word-break: break-all;
}

.il-category-tag {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #1677ff;
  line-height: 44rpx;
}

.il-tag {
  flex-shrink: 0;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
}

.il-tag-txt {
  font-size: 24rpx;
  font-weight: 500;
  line-height: 32rpx;
}

.il-tag--done {
  background-color: #f0f0f0;

  .il-tag-txt {
    color: #666666;
  }
}

.il-tag--missed {
  background-color: #f3efff;

  .il-tag-txt {
    color: #722ed1;
  }
}

.il-card-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 16rpx;
  margin-top: 12rpx;
}

.il-row-label {
  flex-shrink: 0;
  width: 168rpx;
  font-size: 26rpx;
  color: #999999;
  line-height: 38rpx;
}

.il-row-value-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4rpx;
}

.il-row-value {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: #666666;
  line-height: 38rpx;
  word-break: break-all;
}

.il-row-expand {
  flex-shrink: 0;
  width: 40rpx;
  height: 38rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.il-row-expand--hover {
  opacity: 0.75;
}

.il-load-more {
  padding: 16rpx 0 8rpx;
  text-align: center;
}

.il-load-more-txt {
  font-size: 24rpx;
  color: #999999;
}
</style>
