<template>
  <view class="shift-handover-page">
    <view class="page-bg"></view>

    <view class="page-header">
      <custom-nav-bar
        bg-color="transparent"
        tint-color="#111111"
        :blur="false"
        title-align="left"
        body-padding-left="18rpx"
        body-padding-right="24rpx"
      >
        <template #center>
          <custom-scope-trigger
            :text="currentLineLabel"
            :placeholder="t('system.shiftHandoverChooseLine')"
            @click="openLineSelector"
          />
        </template>
      </custom-nav-bar>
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

    <custom-scope-picker
      v-model:show="showLinePicker"
      :title="t('common.selectProductionScope')"
      :options="scopeOptions"
      :selected-id="selectedNodeId"
      :loading="treeLoading"
      :error-text="treeErrorText"
      search-mode="always"
      @retry="retryLineTree"
      @confirm="onScopeConfirm"
    />

    <view v-if="recordsLoading" class="loading-mask">
      <view class="loading-panel">
        <uni-icons type="spinner-cycle" size="24" color="#1778FD"></uni-icons>
        <text>{{ t('system.shiftHandoverLoadingRecords') }}</text>
      </view>
    </view>

    <custom-global-modal />
  </view>
</template>

<script setup>
import { nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import CustomGlobalModal from '@/components/custom-global-modal/custom-global-modal.vue';
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';
import ShiftHandoverOverviewCard from './components/ShiftHandoverOverviewCard.vue';
import ShiftHandoverActivityCard from './components/ShiftHandoverActivityCard.vue';
import ShiftHandoverBottomBar from './components/ShiftHandoverBottomBar.vue';
import { useShiftHandoverData } from './composables/useShiftHandoverData.js';

const { t } = useI18n();
const pagingRef = ref(null);

const {
  // 状态
  showLinePicker,
  selectedNodeId,
  activeTab,
  treeLoading,
  treeErrorText,
  recordsLoading,
  displayActivities,
  recordPageSize,
  hasShownOnce,
  // 计算属性
  hasSelectedLine,
  currentLineLabel,
  summaryCards,
  scopeOptions,
  emptyActivityText,
  activityTabs,
  // 方法
  loadShiftTree,
  handlePagingQuery,
  isRecordDeleting,
  openLineSelector,
  confirmScope,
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

const onScopeConfirm = payload => confirmScope(payload, reloadActivityList);

const retryLineTree = async () => {
  await loadShiftTree(reloadActivityList);
  showLinePicker.value = true;
};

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
  --shift-content-top: calc(var(--status-bar-height, 44px) + 78rpx);
  --shift-header-height: calc(var(--status-bar-height, 44px) + 88rpx);
  --shift-page-gap: 24rpx;
  --shift-bottom-height: calc(112rpx + env(safe-area-inset-bottom));
  position: relative;
  min-height: 100vh;
  background: #f4f6fa;
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
  overflow: hidden;
}

.page-bg {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 0;
  width: 100vw;
  height: 808rpx;
  pointer-events: none;
  background: linear-gradient(188deg, #1da2ff -2.12%, rgba(164, 222, 255, 0.6) 43.58%, rgba(255, 255, 255, 0) 83.03%);
}

.page-header {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  z-index: 20;
  height: var(--shift-header-height);
  background: transparent;
}

// 当班工作台顶部只有一个生产区域选择器，尽量使用导航栏的剩余宽度展示完整名称。
.page-header :deep(.nav-center) {
  min-width: 0;
}

.page-header :deep(.scope-trigger) {
  width: 100%;
  min-width: 0;
  justify-content: flex-start;
}

.page-header :deep(.scope-trigger__text) {
  flex: 1 1 auto;
  max-width: none;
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
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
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
