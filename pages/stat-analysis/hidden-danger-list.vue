<template>
  <view class="hl-page">
    <view class="hl-header hl-header--gap">
      <custom-nav-bar
        :title="$t('statAnalysis.hazardListTitle')"
        :show-back="true"
        bg-color="transparent"
        :tint-color="STAT_ANALYSIS_THEME.navTint"
        :blur="false"
        @back="goBack"
      />

      <view class="hl-search-row">
        <view class="hl-search-box">
          <image
            class="hl-search-icon"
            src="/static/image/stat-analysis/search.png"
            mode="aspectFit"
          />
          <input
            v-model="searchKeyword"
            class="hl-search-input"
            type="text"
            confirm-type="search"
            :placeholder="$t('statAnalysis.inspectionSearchPlaceholder')"
            placeholder-class="hl-search-ph"
            @confirm="onSearchConfirm"
          />
          <view
            class="hl-search-btn"
            hover-class="hl-search-btn--active"
            :hover-stay-time="100"
            @click="onSearchConfirm"
          >
            <text class="hl-search-btn-txt">{{ $t('common.search') }}</text>
          </view>
        </view>
        <view
          class="hl-scan-wrap"
          hover-class="hl-scan-wrap--active"
          :hover-stay-time="100"
          @click="onScanTap"
        >
          <image
            class="hl-scan-icon"
            src="/static/image/stat-analysis/scan-code.png"
            mode="aspectFit"
          />
        </view>
      </view>

      <scroll-view class="hl-tabs-scroll" scroll-x enable-flex :show-scrollbar="false">
        <view class="hl-tabs-inner">
          <view
            v-for="tab in tabs"
            :key="tab.key"
            class="hl-tab"
            :class="{ 'hl-tab--active': activeTabKey === tab.key }"
            hover-class="hl-tab--hover"
            :hover-stay-time="100"
            @click="onTabChange(tab.key)"
          >
            <text class="hl-tab-txt">{{ tab.label }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <view class="hl-body">
      <z-paging
        v-if="listReady"
        :key="pagingKey"
        ref="pagingRef"
        v-model="recordList"
        class="hl-list-paging"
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
        :empty-view-text="$t('statAnalysis.hazardEmptyList')"
        :loading-more-default-text="$t('common.loadingMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryList"
      >
        <!-- 动态高度虚拟列表：症状展开会变高，需配合 didUpdateVirtualListCell -->
        <template #cell="{ item, index }">
          <view
            class="hl-card"
            hover-class="hl-card--hover"
            :hover-stay-time="100"
            @click="onCardClick(item)"
          >
            <view class="hl-card-head">
              <text class="hl-card-title">{{ item.equipmentTitle }}</text>
              <view
                v-if="item.statusLabel"
                class="hl-tag"
                :class="item.statusTagClass"
              >
                <text class="hl-tag-txt">{{ item.statusLabel }}</text>
              </view>
            </view>

            <view class="hl-card-row">
              <text class="hl-row-label">{{
                $t('statAnalysis.hazardDiscoverer')
              }}</text>
              <text class="hl-row-value">{{ item.discoverer }}</text>
            </view>

            <view class="hl-card-row">
              <text class="hl-row-label">{{
                $t('statAnalysis.hazardDiscoverTime')
              }}</text>
              <text class="hl-row-value">{{ item.discoverTimeText }}</text>
            </view>

            <view class="hl-card-row">
              <text class="hl-row-label">{{
                $t('statAnalysis.hazardSymptomTime')
              }}</text>
              <view class="hl-row-value-wrap">
                <text class="hl-row-value">{{ getSymptomDisplay(item) }}</text>
                <view
                  v-if="shouldShowSymptomToggle(item)"
                  class="hl-row-expand"
                  hover-class="hl-row-expand--hover"
                  :hover-stay-time="100"
                  @click.stop="toggleSymptomExpand(item.id, index)"
                >
                  <image
                    class="hl-row-expand-icon"
                    :src="getSymptomToggleIcon(item)"
                    mode="aspectFit"
                  />
                </view>
              </view>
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
  STAT_HAZARD_LIST_CONTEXT_KEY,
} from './composables/use-stat-query.js';
import {
  buildHazardSearchRequest,
  normalizeHazardItem,
  parseHazardRows,
} from './utils/hazard-search.js';
import { navigateToBugReportDetail } from '@/pages/hidden-danger-manage/utils/hidden-danger-list-nav.js';
import { BUG_REPORT_STATUS_KEY } from '@/pages/hidden-danger-manage/utils/hidden-danger-list-constants.js';

const SYMPTOM_DISPLAY_MAX = 16;

const { t } = useI18n();
const userStore = userInfoStore();
const statQuery = useStatQuery();
const { dateRange, selectedObject, curSpan, currentDate } = statQuery;

const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

const searchKeyword = ref('');
const activeTabKey = ref('processed');
const recordList = ref([]);
const listReady = ref(false);
const pagingKey = ref(0);
const pagingRef = ref(null);
const pageSize = 15;
/** 虚拟列表内边距（原 hl-list-pad） */
const listPadStyle = {
  padding: '20rpx 24rpx 32rpx',
  boxSizing: 'border-box',
};
const expandedSymptomIds = ref({});
const hazardMajor = ref(null);
const equipmentCode = ref('');
const faultName = ref('');

const tabs = computed(() => [
  { key: 'all', label: t('common.all') },
  { key: 'processed', label: t('common.processed') },
  { key: 'audited', label: t('statAnalysis.taskStatAudited') },
  { key: 'accepted', label: t('statAnalysis.taskStatAccepted') },
]);

function goBack() {
  uni.navigateBack({
    fail: () => uni.switchTab({ url: '/pages/home/home' }),
  });
}

function isSymptomExpanded(id) {
  return !!expandedSymptomIds.value[id];
}

function shouldShowSymptomToggle(item) {
  const text = item?.symptomText;
  if (!text || text === '--') return false;
  return text.length > SYMPTOM_DISPLAY_MAX;
}

function getSymptomToggleIcon(item) {
  return isSymptomExpanded(item.id)
    ? '/static/image/stat-analysis/chevron-collapse.png'
    : '/static/image/stat-analysis/chevron-expand.png';
}

function getSymptomDisplay(item) {
  const text = item?.symptomText;
  if (!text || text === '--') return '--';
  if (isSymptomExpanded(item.id) || text.length <= SYMPTOM_DISPLAY_MAX) {
    return text;
  }
  return `${text.slice(0, SYMPTOM_DISPLAY_MAX)}...`;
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

function toggleSymptomExpand(id, index) {
  expandedSymptomIds.value = {
    ...expandedSymptomIds.value,
    [id]: !expandedSymptomIds.value[id],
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
    completePaging([]);
    return;
  }

  if (pageNo === 1) {
    expandedSymptomIds.value = {};
  }

  try {
    const request = buildHazardSearchRequest(
      {
        orgId: orgId.value,
        keyword: searchKeyword.value,
        statusTab: activeTabKey.value,
        dateRange: dateRange.value,
        selectedObject: selectedObject.value,
        hazardMajor: hazardMajor.value,
        equipmentCode: equipmentCode.value,
        faultName: faultName.value,
      },
      pageNo - 1,
      pageSizeParam || pageSize
    );

    if (!request) {
      completePaging([]);
      return;
    }

    const res = await API.shiftHandover.getBugReports(request);
    const rows = parseHazardRows(res).map(item => normalizeHazardItem(item, t));
    completePaging(rows);
  } catch (error) {
    console.error('[隐患列表] 加载失败:', error);
    showNoticeModal({
      title: t('statAnalysis.hazardLoadListFailed'),
      icon: 'none',
    });
    const paging = pagingRef.value;
    if (paging && typeof paging.complete === 'function') {
      paging.complete(false);
    }
  }
}

function clearHazardDrillContext() {
  hazardMajor.value = null;
  equipmentCode.value = '';
  faultName.value = '';
}

function onTabChange(key) {
  if (activeTabKey.value === key) return;
  clearHazardDrillContext();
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

function onCardClick(item) {
  if (!item?.id) return;
  const statusCode = String(item.status || '').toUpperCase();
  navigateToBugReportDetail(
    {
      id: item.id,
      status: statusCode,
      statusKey: BUG_REPORT_STATUS_KEY[statusCode] || '',
    },
    // 统计分析下钻为只读查看，按「已处理」视角跳转详情
    '2'
  );
}

function applyRouteOptions(options = {}) {
  const tab = options.tab || options.status;
  if (tab && ['all', 'processed', 'audited', 'accepted'].includes(tab)) {
    activeTabKey.value = tab;
  }
  if (options.keyword) {
    searchKeyword.value = decodeURIComponent(options.keyword);
  }
}

function readHazardListContext() {
  const cached = uni.getStorageSync(STAT_HAZARD_LIST_CONTEXT_KEY);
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
  if (cached.statusTab) {
    activeTabKey.value = cached.statusTab;
  }
  if (cached.hazardMajor != null) {
    hazardMajor.value = cached.hazardMajor;
  }
  if (cached.equipmentCode) {
    equipmentCode.value = cached.equipmentCode;
  }
  if (cached.faultName) {
    faultName.value = cached.faultName;
  }
  uni.removeStorageSync(STAT_HAZARD_LIST_CONTEXT_KEY);
}

function initStatHiddenDangerListPage(options) {
  applyRouteOptions(options || {});
  readHazardListContext();
  listReady.value = true;
}

statHiddenDangerListPageApi.initStatHiddenDangerListPage =
  initStatHiddenDangerListPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const statHiddenDangerListPageApi = {};

export default {
  onLoad(options) {
    statHiddenDangerListPageApi.initStatHiddenDangerListPage?.(options);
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
.hl-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.hl-header {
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

.hl-search-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 8rpx 24rpx 16rpx;
  box-sizing: border-box;
  gap: 16rpx;
}

.hl-search-box {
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

.hl-search-icon {
  flex-shrink: 0;
  width: 32rpx;
  height: 32rpx;
  margin-right: 12rpx;
}

.hl-search-input {
  flex: 1;
  min-width: 0;
  height: 50rpx;
  font-size: 28rpx;
  color: $textColor;
}

.hl-search-ph {
  color: $textLighterColor;
}

.hl-search-btn {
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

.hl-search-btn--active {
  opacity: 0.88;
}

.hl-search-btn-txt {
  font-size: 26rpx;
  color: $appLightBgColor;
  font-weight: 500;
}

.hl-scan-wrap {
  width: 72rpx;
  height: 72rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hl-scan-wrap--active {
  opacity: 0.85;
}

.hl-scan-icon {
  width: 48rpx;
  height: 48rpx;
}

.hl-tabs-scroll {
  width: 100%;
  height: 88rpx;
}

.hl-tabs-inner {
  width: 100%;
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  height: 88rpx;
  padding: 0 24rpx;
  box-sizing: border-box;
}

.hl-tab {
  position: relative;
  flex-shrink: 0;
  padding: 0 28rpx;
  height: 88rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 1;
}

.hl-tab-txt {
  font-size: 28rpx;
  color: $textLighterColor;
  white-space: nowrap;
  line-height: 40rpx;
}

.hl-tab--active .hl-tab-txt {
  color: $textColor;
  font-weight: 600;
}

.hl-tab--active::after {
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

.hl-tab--hover {
  opacity: 0.88;
}

.hl-body {
  flex: 1;
  min-height: 0;
  height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.hl-list-paging {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.hl-list-pad {
  padding: 20rpx 24rpx calc(32rpx + constant(safe-area-inset-bottom));
  padding: 20rpx 24rpx calc(32rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.hl-card {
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

.hl-card--hover {
  opacity: 0.96;
}

.hl-card-head {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.hl-card-title {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
  word-break: break-all;
}

.hl-tag {
  flex-shrink: 0;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
}

.hl-tag-txt {
  font-size: 24rpx;
  font-weight: 500;
  line-height: 32rpx;
}

.hl-tag--audited {
  background-color: rgba($mainColor, 0.08);

  .hl-tag-txt {
    color: $mainColor;
  }
}

.hl-tag--processed {
  background-color: $uni-bg-color-grey;

  .hl-tag-txt {
    color: $textLighterColor;
  }
}

.hl-tag--accepted {
  background-color: $uni-bg-color-hover;

  .hl-tag-txt {
    color: #8c8c8c;
  }
}

.hl-card-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 16rpx;
  margin-top: 12rpx;
}

.hl-row-label {
  flex-shrink: 0;
  width: 168rpx;
  font-size: 26rpx;
  color: $selectColor;
  line-height: 38rpx;
}

.hl-row-value-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 4rpx;
}

.hl-row-value {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: $textColor;
  line-height: 38rpx;
  word-break: break-all;
}

.hl-row-expand {
  flex-shrink: 0;
  width: 40rpx;
  height: 38rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hl-row-expand-icon {
  width: 28rpx;
  height: 28rpx;
}

.hl-row-expand--hover {
  opacity: 0.75;
}
</style>

