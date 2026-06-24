<template>
  <view class="it-page">
    <view class="it-header">
      <custom-nav-bar
        :title="$t('inspectionTask.pageTitle')"
        :show-back="true"
        bg-color="transparent"
        tint-color="#1f1f1f"
        :blur="false"
        @back="goBack"
      />

      <inspection-task-tabs
        :tabs="tabs"
        :active-tab-key="activeTabKey"
        @change="onTabChange"
      />

      <inspection-task-done-toolbar
        v-if="activeTabKey === 'done'"
        :checked="myPatroled"
        @toggle-my-done="toggleMyPatroled"
        @open-filter="openTimeRangePopup"
      />

      <inspection-task-missed-toolbar
        v-if="activeTabKey === 'missed'"
        :batch-mode="batchMode"
        :check-all="checkAll"
        :checked="myLoss"
        @start-batch="startBatchMode"
        @cancel-batch="cancelBatchMode"
        @confirm-batch="openBatchLossDialog"
        @toggle-check-all="toggleCheckAll"
        @toggle-my-loss="toggleMyLoss"
        @open-filter="openTimeRangePopup"
      />
    </view>

    <view class="it-body">
      <z-paging
        v-if="listReady"
        :key="pagingKey"
        ref="pagingRef"
        v-model="groupList"
        class="it-list-paging"
        :fixed="false"
        :auto="true"
        :default-page-size="pageSize"
        :safe-area-inset-bottom="true"
        bg-color="transparent"
        :empty-view-fixed="true"
        :loading-more-default-text="$t('common.noMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryList"
      >
        <template #empty>
          <view class="it-empty">
            <u-empty
              mode="list"
              :text="$t('inspectionTask.emptyList')"
              margin-top="80"
            />
          </view>
        </template>

        <inspection-task-group-list
          :groups="groupList"
          :selectable="activeTabKey === 'missed' && batchMode"
          :scheme-label="$t('inspectionTask.schemeCount')"
          :start-label="$t('inspectionTask.estimatedStart')"
          :end-label="$t('inspectionTask.estimatedEnd')"
          :actual-end-label="$t('inspectionTask.actualEnd')"
          @item-click="onItemClick"
          @item-check-change="onItemCheckChange"
        />
      </z-paging>
    </view>

    <inspection-task-time-range-popup
      v-if="activeTabKey === 'done' || activeTabKey === 'missed'"
      :show="timeRangePopupShow"
      :date-range="activeFilterDateRange"
      @close="closeTimeRangePopup"
      @confirm="confirmTimeRangeFilter"
    />

    <inspection-task-batch-loss-dialog
      :show="batchLossDialogShow"
      v-model="batchLossDesc"
      @close="closeBatchLossDialog"
      @confirm="confirmBatchLoss"
    />
  </view>
</template>

<script setup>
import ZPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';
import InspectionTaskTabs from './components/inspection-task-tabs.vue';
import InspectionTaskDoneToolbar from './components/inspection-task-done-toolbar.vue';
import InspectionTaskMissedToolbar from './components/inspection-task-missed-toolbar.vue';
import InspectionTaskTimeRangePopup from './components/inspection-task-time-range-popup.vue';
import InspectionTaskBatchLossDialog from './components/inspection-task-batch-loss-dialog.vue';
import InspectionTaskGroupList from './components/inspection-task-group-list.vue';
import { useInspectionTaskPage } from './composables/use-inspection-task-page.js';

const pageApi = useInspectionTaskPage();

const {
  activeTabKey,
  listReady,
  pagingKey,
  pagingRef,
  groupList,
  tabs,
  pageSize,
  myPatroled,
  doneFilter,
  timeRangePopupShow,
  activeFilterDateRange,
  myLoss,
  missedFilter,
  batchMode,
  checkAll,
  batchLossDialogShow,
  batchLossDesc,
  initInspectionTaskPage,
  queryList,
  onTabChange,
  onItemClick,
  toggleMyPatroled,
  openTimeRangePopup,
  closeTimeRangePopup,
  confirmTimeRangeFilter,
  toggleMyLoss,
  startBatchMode,
  cancelBatchMode,
  toggleCheckAll,
  onItemCheckChange,
  openBatchLossDialog,
  closeBatchLossDialog,
  confirmBatchLoss,
} = pageApi;

function goBack() {
  uni.navigateBack({
    fail: () => uni.switchTab({ url: '/pages/home/home' }),
  });
}

inspectionTaskPageApi.initInspectionTaskPage = pageApi.initInspectionTaskPage;
inspectionTaskPageApi.refreshTabCounts = pageApi.refreshTabCounts;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const inspectionTaskPageApi = {};

export default {
  onLoad(options) {
    inspectionTaskPageApi.initInspectionTaskPage?.(options);
  },
  onShow() {
    inspectionTaskPageApi.refreshTabCounts?.();
  },
};
</script>

<style lang="scss" scoped>
.it-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f8fc;
  box-sizing: border-box;
}

.it-header {
  flex-shrink: 0;
  position: relative;
  z-index: 2;
  padding-bottom: 150rpx;
  background: linear-gradient(
    188deg,
    #1da2ff -2.12%,
    #a4deff99 43.58%,
    #ffffff00 83.03%
  );
  /* 渐变延伸区仅作视觉层，不拦截下方列表点击 */
  pointer-events: none;

  > * {
    pointer-events: auto;
  }
}

.it-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  margin-top: -150rpx;
  position: relative;
  z-index: 1;
  overflow: hidden;
  background: transparent;
}

.it-list-paging {
  flex: 1;
  width: 100%;
  height: 0;
  min-height: 0;
}

.it-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  padding-top: 80rpx;
  box-sizing: border-box;
  background: transparent;
}

:deep(.z-paging-content),
:deep(.zp-scroll-view-super),
:deep(.zp-scroll-view),
:deep(.zp-paging-container-content) {
  background: transparent !important;
}

:deep(.zp-paging-container-content) {
  padding-left: 0 !important;
  padding-right: 0 !important;
}

/* u-popup 默认 flex:1，在页面 flex 列布局中会撑出底部空白 */
:deep(.u-popup) {
  flex: none !important;
  height: 0;
  overflow: visible;
}
</style>

