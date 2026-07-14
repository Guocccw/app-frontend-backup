<template>
  <view class="it-page">
    <view class="it-header">
      <custom-nav-bar
        :title="pageTitle"
        :show-back="true"
        bg-color="transparent"
        :tint-color="INSPECTION_TASK_THEME.navTint"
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
        @open-filter="openFilterPopup"
      />

      <inspection-task-missed-toolbar
        v-if="activeTabKey === 'missed'"
        :batch-mode="batchMode"
        :check-all="checkAll"
        @cancel-batch="cancelBatchMode"
        @confirm-batch="openBatchLossDialog"
        @toggle-check-all="toggleCheckAll"
        @open-filter="openFilterPopup"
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
        :empty-view-text="$t('inspectionTask.emptyList')"
        :loading-more-default-text="$t('common.noMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryList"
      >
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

    <app-date-range-picker
      v-if="activeTabKey === 'done' || activeTabKey === 'missed'"
      v-model:show="filterPopupShow"
      :model-value="{ start: activeFilterDateRange[0], end: activeFilterDateRange[1] }"
      value-type="timestamp"
      :title="$t('inspectionTask.selectPatrolTime')"
      :shortcuts="inspectionRangeShortcuts"
      :max-date="Date.now()"
      @cancel="closeFilterPopup"
      @confirm="handleRangeConfirm"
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
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { INSPECTION_TASK_THEME } from './utils/inspection-task-theme.js';
import { AppDateRangePicker } from '@/components/common/date-picker';
import ZPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';
import InspectionTaskTabs from './components/inspection-task-tabs.vue';
import InspectionTaskDoneToolbar from './components/inspection-task-done-toolbar.vue';
import InspectionTaskMissedToolbar from './components/inspection-task-missed-toolbar.vue';
import InspectionTaskBatchLossDialog from './components/inspection-task-batch-loss-dialog.vue';
import InspectionTaskGroupList from './components/inspection-task-group-list.vue';
import { useInspectionTaskPage } from './composables/use-inspection-task-page.js';

const { t } = useI18n();

const pageApi = useInspectionTaskPage();

const {
  activeTabKey,
  listReady,
  pagingKey,
  pagingRef,
  groupList,
  tabs,
  pageTitle,
  pageSize,
  filterPopupShow,
  activeFilterDateRange,
  batchMode,
  checkAll,
  batchLossDialogShow,
  batchLossDesc,
  initInspectionTaskPage,
  queryList,
  onTabChange,
  onItemClick,
  openFilterPopup,
  closeFilterPopup,
  confirmFilterPopup,
  cancelBatchMode,
  toggleCheckAll,
  onItemCheckChange,
  openBatchLossDialog,
  closeBatchLossDialog,
  confirmBatchLoss,
} = pageApi;

const inspectionRangeShortcuts = computed(() => [
  { key: 'custom', label: t('inspectionTask.timePresetCustom'), preset: 'custom' },
  { key: 'today', label: t('inspectionTask.timePresetToday'), preset: 'todayToNow' },
  { key: 'yesterday', label: t('inspectionTask.timePresetYesterday'), preset: 'yesterday' },
  { key: 'last3days', label: t('inspectionTask.timePresetLast3Days'), preset: 'rollingDays', days: 3 },
  { key: 'last7days', label: t('inspectionTask.timePresetLast7Days'), preset: 'rollingDays', days: 7 },
  { key: 'last30days', label: t('inspectionTask.timePresetLast30Days'), preset: 'rollingDays', days: 30 },
]);

function handleRangeConfirm(payload) {
  confirmFilterPopup({
    dateRange: [payload.startTimestamp, payload.endTimestamp],
    presetKey: payload.shortcutKey,
  });
}

function goBack() {
  uni.navigateBack();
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
  background-color: $appBgColor;
  box-sizing: border-box;
}

.it-header {
  flex-shrink: 0;
  position: relative;
  z-index: 2;
  padding-bottom: 150rpx;
  background: linear-gradient(
    188deg,
    lighten($mainColor, 8%) -2.12%,
    #a4deff99 43.58%,
    transparent 83.03%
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
