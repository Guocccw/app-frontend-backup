<template>
  <view class="il-page">
    <view class="il-header il-header--gap">
      <custom-nav-bar
        :title="$t('statAnalysis.inspectionListTitle')"
        :show-back="true"
        bg-color="transparent"
        :tint-color="STAT_ANALYSIS_THEME.navTint"
        :blur="false"
        @back="goBack"
      />

      <view class="il-search-row">
        <view class="il-search-box">
          <image
            class="il-search-icon"
            src="/static/image/stat-analysis/search.png"
            mode="aspectFit"
          />
          <input
            v-model="searchKeyword"
            class="il-search-input"
            type="text"
            confirm-type="search"
            :placeholder="$t('statAnalysis.inspectionSearchPlaceholder')"
            placeholder-class="il-search-ph"
            @confirm="onSearchConfirm"
          />
          <view
            class="il-search-btn"
            hover-class="il-search-btn--active"
            :hover-stay-time="100"
            @click="onSearchConfirm"
          >
            <text class="il-search-btn-txt">{{ $t('common.search') }}</text>
          </view>
        </view>
        <view
          class="il-scan-wrap"
          hover-class="il-scan-wrap--active"
          :hover-stay-time="100"
          @click="onScanTap"
        >
          <image
            class="il-scan-icon"
            src="/static/image/stat-analysis/scan-code.png"
            mode="aspectFit"
          />
        </view>
      </view>

      <scroll-view class="il-tabs-scroll" scroll-x enable-flex :show-scrollbar="false">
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
      <z-paging
        v-if="listReady"
        :key="pagingKey"
        ref="pagingRef"
        v-model="recordList"
        class="il-list-paging"
        :fixed="false"
        :auto="true"
        :refresher-enabled="true"
        :use-virtual-list="true"
        cell-height-mode="dynamic"
        :preload-page="8"
        :inner-list-style="listPadStyle"
        :default-page-size="pageSize"
        :safe-area-inset-bottom="true"
        :empty-view-fixed="true"
        :empty-view-text="$t('statAnalysis.inspectionEmptyList')"
        :loading-more-default-text="$t('common.loadingMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryList"
      >
        <!-- 动态高度虚拟列表：人员展开会变高，需配合 didUpdateVirtualListCell -->
        <template #cell="{ item, index }">
          <view
            class="il-card"
            hover-class="il-card--hover"
            :hover-stay-time="100"
            @click="onCardClick(item)"
          >
            <view class="il-card-head">
              <view class="il-card-title-wrap">
                <text v-if="item.overdue" class="il-overdue-tag"
                  >【{{ $t('statAnalysis.inspectionOverdueTag') }}】</text
                >
                <text class="il-card-title">{{ item.equipmentTitle }}</text>
                <text v-if="item.categoryTag" class="il-category-tag">{{
                  item.categoryTag
                }}</text>
              </view>
              <view
                v-if="item.showStatusTag"
                class="il-tag"
                :class="item.statusTagClass"
              >
                <text class="il-tag-txt">{{ item.statusLabel }}</text>
              </view>
            </view>

            <view class="il-card-row">
              <text class="il-row-label">{{
                $t('statAnalysis.inspectionPlannedInspector')
              }}</text>
              <view class="il-row-value-wrap">
                <text class="il-row-value">{{
                  getPersonDisplay(item, 'planned')
                }}</text>
                <view
                  v-if="shouldShowPersonToggle(item, 'planned')"
                  class="il-row-expand"
                  hover-class="il-row-expand--hover"
                  :hover-stay-time="100"
                  @click.stop="togglePersonExpand(item.id, 'planned', index)"
                >
                  <image
                    class="il-row-expand-icon"
                    :src="getPersonToggleIcon(item, 'planned')"
                    mode="aspectFit"
                  />
                </view>
              </view>
            </view>

            <view class="il-card-row">
              <text class="il-row-label">{{
                $t('statAnalysis.inspectionActualInspector')
              }}</text>
              <view class="il-row-value-wrap">
                <text class="il-row-value">{{
                  getPersonDisplay(item, 'actual')
                }}</text>
                <view
                  v-if="shouldShowPersonToggle(item, 'actual')"
                  class="il-row-expand"
                  hover-class="il-row-expand--hover"
                  :hover-stay-time="100"
                  @click.stop="togglePersonExpand(item.id, 'actual', index)"
                >
                  <image
                    class="il-row-expand-icon"
                    :src="getPersonToggleIcon(item, 'actual')"
                    mode="aspectFit"
                  />
                </view>
              </view>
            </view>

            <view class="il-card-row">
              <text class="il-row-label">{{
                $t('statAnalysis.inspectionPlannedTime')
              }}</text>
              <text class="il-row-value">{{ item.plannedTimeText }}</text>
            </view>

            <view class="il-card-row">
              <text class="il-row-label">{{
                $t('statAnalysis.inspectionFinishTime')
              }}</text>
              <text class="il-row-value">{{ item.finishTimeText }}</text>
            </view>
          </view>
        </template>
      </z-paging>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { STAT_ANALYSIS_THEME } from './utils/stat-analysis-theme.js';
import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user.js';
import {
  useStatQuery,
  STAT_INSPECTION_LIST_CONTEXT_KEY,
} from './composables/use-stat-query.js';
import {
  buildInspectionSearchRequest,
  normalizeInspectionItem,
  parseInspectionRows,
  parseInspectionTotal,
} from './utils/inspection-search.js';

const PERSON_DISPLAY_MAX = 8;

const { t } = useI18n();
const userStore = userInfoStore();
const statQuery = useStatQuery();
const { dateRange, selectedObject, curSpan, currentDate } = statQuery;

const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

const searchKeyword = ref('');
const activeTabKey = ref('pending');
const listReady = ref(false);
const pagingKey = ref(0);
const pagingRef = ref(null);
const recordList = ref([]);
const pageSize = 15;
/** 虚拟列表内边距（原 il-list-pad） */
const listPadStyle = {
  padding: '20rpx 24rpx 32rpx',
  boxSizing: 'border-box',
};
const expandedPersonKeys = ref({});

function getPagingInstance() {
  const paging = pagingRef.value;
  return paging && typeof paging.reload === 'function' ? paging : null;
}

/** 刷新列表；ref 未就绪时通过 key 重建组件触发首屏加载 */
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

function completePaging(rows, total) {
  const paging = pagingRef.value;
  if (!paging) return;
  if (total >= 0 && typeof paging.completeByTotal === 'function') {
    paging.completeByTotal(rows, total);
  } else if (typeof paging.complete === 'function') {
    paging.complete(rows);
  }
}

const tabs = computed(() => [
  { key: 'all', label: t('common.all') },
  { key: 'pending', label: t('statAnalysis.taskStatPendingInspection') },
  { key: 'missed', label: t('statAnalysis.taskStatMissedInspection') },
  { key: 'done', label: t('statAnalysis.taskStatInspected') },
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

function shouldShowPersonToggle(item, field) {
  const text = getPersonField(item, field);
  if (!text || text === '--') return false;
  return text.length > PERSON_DISPLAY_MAX;
}

function getPersonToggleIcon(item, field) {
  return isPersonExpanded(item.id, field)
    ? '/static/image/stat-analysis/chevron-collapse.png'
    : '/static/image/stat-analysis/chevron-expand.png';
}

function getPersonDisplay(item, field) {
  const text = getPersonField(item, field);
  if (!text || text === '--') return '--';
  if (isPersonExpanded(item.id, field) || text.length <= PERSON_DISPLAY_MAX) {
    return text;
  }
  return `${text.slice(0, PERSON_DISPLAY_MAX)}...`;
}

function togglePersonExpand(id, field, index) {
  const key = getPersonExpandKey(id, field);
  expandedPersonKeys.value = {
    ...expandedPersonKeys.value,
    [key]: !expandedPersonKeys.value[key],
  };
  // 展开/收起改变 cell 高度后刷新动态虚拟列表缓存，避免滚动错位
  if (typeof index === 'number' && index >= 0) {
    nextTick(() => {
      pagingRef.value?.didUpdateVirtualListCell?.(index);
    });
  }
}

async function queryList(pageNo, pageSizeParam) {
  if (!orgId.value) {
    completePaging([], 0);
    return;
  }

  if (pageNo === 1) {
    expandedPersonKeys.value = {};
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
      pageNo - 1,
      pageSizeParam
    );

    if (!request) {
      completePaging([], 0);
      return;
    }

    const res = await API.statAnalysis.searchPatrolTasks(request);
    const rows = parseInspectionRows(res).map(item =>
      normalizeInspectionItem(item, t)
    );
    completePaging(rows, parseInspectionTotal(res));
  } catch (error) {
    console.error('[巡检列表] 加载失败:', error);
    showNoticeModal({
      title: t('statAnalysis.inspectionLoadListFailed'),
      icon: 'none',
    });
    const paging = pagingRef.value;
    if (paging && typeof paging.complete === 'function') {
      paging.complete(false);
    }
  }
}

function onTabChange(key) {
  if (activeTabKey.value === key) return;
  activeTabKey.value = key;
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

function resolvePatrolDetailStatus(item) {
  const status = String(item?.status || '').toUpperCase();
  if (['TOPATROL', 'LOSS', 'PATROLED'].includes(status)) {
    return status;
  }
  const tabStatusMap = {
    pending: 'TOPATROL',
    missed: 'LOSS',
    done: 'PATROLED',
  };
  return tabStatusMap[activeTabKey.value] || 'PATROLED';
}

/** 对齐归档 eqtAnalysisPatrolDetail：按任务 id 进只读详情 */
function onCardClick(item) {
  const taskId = item?.id || item?.raw?.id;
  if (!taskId) {
    showNoticeModal({
      title: t('statAnalysis.inspectionMissingTaskId'),
      icon: 'none',
    });
    return;
  }

  const status = resolvePatrolDetailStatus(item);
  const query = [
    `taskId=${encodeURIComponent(taskId)}`,
    `status=${status}`,
  ].join('&');

  uni.navigateTo({
    url: `/pages/inspection-task/inspection-task-detail?${query}`,
  });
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

function initInspectionListPage(options) {
  applyRouteOptions(options || {});
  readInspectionListContext();
  listReady.value = true;
}

inspectionListPageApi.initInspectionListPage = initInspectionListPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const inspectionListPageApi = {};

export default {
  onLoad(options) {
    inspectionListPageApi.initInspectionListPage?.(options);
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
.il-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.il-header {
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
  background-color: $appLightBgColor;
  border-radius: 100rpx;
  padding: 4rpx 4rpx 4rpx 20rpx;
  box-sizing: border-box;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.il-search-icon {
  flex-shrink: 0;
  width: 32rpx;
  height: 32rpx;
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
  color: $textLighterColor;
}

.il-search-btn {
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

.il-search-btn--active {
  opacity: 0.88;
}

.il-search-btn-txt {
  font-size: 26rpx;
  color: $appLightBgColor;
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
  width: 100%;
  // justify-content: center;
}

.il-tab {
  position: relative;
  flex-shrink: 0;
  padding: 0 28rpx;
  height: 88rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 1;
}

.il-tab-txt {
  font-size: 28rpx;
  color: $textLighterColor;
  white-space: nowrap;
  line-height: 40rpx;
}

.il-tab--active .il-tab-txt {
  color: $textColor;
  font-weight: 600;
}

.il-tab--active::after {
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

.il-list-paging {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.il-list-pad {
  padding: 20rpx 24rpx calc(32rpx + constant(safe-area-inset-bottom));
  padding: 20rpx 24rpx calc(32rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.il-card {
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

.il-card--hover {
  opacity: 0.96;
}

.il-card-head {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 16rpx;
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
  color: #ff5252;
  line-height: 44rpx;
}

.il-card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
  word-break: break-all;
}

.il-category-tag {
  flex-shrink: 0;
  font-size: 24rpx;
  color: $mainColor;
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
  background-color: $uni-bg-color-grey;

  .il-tag-txt {
    color: $textLighterColor;
  }
}

/* 设计稿：漏检浅紫底 + 紫字 */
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
  color: $selectColor;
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
  color: $textColor;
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

.il-row-expand-icon {
  width: 28rpx;
  height: 28rpx;
}

.il-row-expand--hover {
  opacity: 0.75;
}
</style>

