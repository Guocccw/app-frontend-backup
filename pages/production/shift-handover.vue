<template>
  <view class="shift-handover-page">
    <view class="page-header app-gradient-header">
      <custom-nav-bar :title="pageTitle" tint-color="#ffffff" :blur="false" />

      <view class="line-selector" @tap="openLineSelector">
        <text v-if="selectedPath.length" class="line-path">
          <text v-if="selectedPathPrefix" class="line-path-prefix">{{ selectedPathPrefix }} › </text>
          <text class="line-path-current">{{ selectedPathCurrent }}</text>
        </text>
        <text v-else class="line-placeholder">{{ t('system.shiftHandoverChooseLine') }}</text>
        <uni-icons type="bottom" size="12" color="#ffffff"></uni-icons>
      </view>
    </view>

    <z-paging
      ref="pagingRef"
      v-model="displayActivities"
      class="page-scroll"
      :fixed="false"
      :auto="false"
      :hide-empty-view="true"
      :default-page-size="recordPageSize"
      @query="onPagingQuery"
    >
      <view class="content">
        <shift-handover-overview-card
          :has-selected-line="hasSelectedLine"
          :current-line-label="currentLineLabel"
          :summary-cards="summaryCards"
          @go-indicator="goIndicator"
        />

        <shift-handover-activity-card
          :active-tab="activeTab"
          :activity-tabs="activityTabs"
          :display-activities="displayActivities"
          :records-loading="recordsLoading"
          :has-selected-line="hasSelectedLine"
          :empty-activity-text="emptyActivityText"
          :is-deleting="isRecordDeleting"
          @update:active-tab="activeTab = $event"
          @record-action="onRecordAction"
        />
      </view>
    </z-paging>

    <shift-handover-bottom-bar
      @create="createRecord"
      @go-history="goHistory"
    />

    <shift-handover-line-picker
      v-model:show="showLinePicker"
      :picker-path="pickerPath"
      :current-picker-nodes="currentPickerNodes"
      @reset="resetPicker"
      @back-to-level="backToLevel"
      @select-node="onSelectNode"
    />

    <view v-if="treeLoading || recordsLoading" class="loading-mask">
      <view class="loading-panel">
        <uni-icons type="spinner-cycle" size="24" color="#1778FD"></uni-icons>
        <text>{{ treeLoading ? t('system.shiftHandoverLoadingTree') : t('system.shiftHandoverLoadingRecords') }}</text>
      </view>
    </view>

    <custom-global-modal />
  </view>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import CustomGlobalModal from '@/components/custom-global-modal/custom-global-modal.vue';
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';
import ShiftHandoverOverviewCard from './components/ShiftHandoverOverviewCard.vue';
import ShiftHandoverActivityCard from './components/ShiftHandoverActivityCard.vue';
import ShiftHandoverBottomBar from './components/ShiftHandoverBottomBar.vue';
import ShiftHandoverLinePicker from './components/ShiftHandoverLinePicker.vue';
import { useShiftHandoverData } from './composables/useShiftHandoverData.js';

const { t } = useI18n();
const pagingRef = ref(null);
const pageTitle = computed(() => t('system.shiftHandoverTitle'));

const {
  // 状态
  showLinePicker,
  pickerPath,
  selectedPath,
  selectedNodeId,
  activeTab,
  treeLoading,
  recordsLoading,
  displayActivities,
  recordPageSize,
  hasShownOnce,
  // 计算属性
  hasSelectedLine,
  selectedPathPrefix,
  selectedPathCurrent,
  currentLineLabel,
  summaryCards,
  currentPickerNodes,
  emptyActivityText,
  activityTabs,
  // 方法
  loadShiftTree,
  handlePagingQuery,
  isRecordDeleting,
  openLineSelector,
  resetPicker,
  backToLevel,
  selectPickerNode,
  goIndicator,
  createRecord,
  goHistory,
  handleRecordAction,
} = useShiftHandoverData(t);

// ─── z-paging 刷新入口 ───
const reloadActivityList = () => {
  pagingRef.value?.reload();
};

const onPagingQuery = pageNo => handlePagingQuery(pageNo, pagingRef);

const onRecordAction = (record, actionKey) => handleRecordAction(record, actionKey, reloadActivityList);

const onSelectNode = node => selectPickerNode(node, reloadActivityList);

// 首屏交接班树依赖页面上下文，放在 onLoad 中初始化。
onLoad(async () => {
  await loadShiftTree(reloadActivityList);
  await nextTick();
  pagingRef.value?.reload();
});

onShow(() => {
  if (!hasShownOnce.value) {
    hasShownOnce.value = true;
    return;
  }

  const shouldRefresh = uni.getStorageSync('manufacturingLogCreated');
  if (shouldRefresh) {
    uni.removeStorageSync('manufacturingLogCreated');
  }
  if (selectedNodeId.value && !recordsLoading.value) {
    reloadActivityList();
  }
});
</script>

<style lang="scss" scoped>
.shift-handover-page {
  --shift-content-top: calc(var(--status-bar-height, 44px) + 166rpx);
  --shift-header-height: calc(var(--status-bar-height, 44px) + 322rpx);
  --shift-page-gap: 24rpx;
  --shift-bottom-height: calc(112rpx + env(safe-area-inset-bottom));
  position: relative;
  min-height: 100vh;
  background: #f5f5f5;
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
  overflow: hidden;
}

.page-header {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  z-index: 20;
  height: var(--shift-header-height);
}

.line-selector {
  display: flex;
  align-items: center;
  gap: 10rpx;
  min-width: 0;
  margin: 8rpx var(--shift-page-gap) 0;
  color: #ffffff;
}

.line-path,
.line-placeholder {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 400;
  line-height: 36rpx;
}

.line-path-prefix {
  opacity: 0.9;
}

.line-path-current {
  color: #ffffff;
}

.line-placeholder {
  opacity: 0.78;
}

.page-scroll {
  position: fixed;
  top: var(--shift-content-top);
  right: 0;
  bottom: var(--shift-bottom-height);
  left: 0;
  z-index: 21;
  height: auto;
  box-sizing: border-box;
}

.content {
  box-sizing: border-box;
  min-height: 100%;
  padding: 0 var(--shift-page-gap) 32rpx;
}

.loading-mask {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.2);
  pointer-events: none;
}

.loading-panel {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 20rpx 28rpx;
  border-radius: 16rpx;
  background: rgba(255, 255, 255, 0.95);
  color: #3d4757;
  font-size: 26rpx;
  box-shadow: 0 8rpx 24rpx rgba(16, 24, 40, 0.12);
}
</style>
