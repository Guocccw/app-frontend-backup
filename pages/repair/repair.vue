<template>
  <view class="rp-page">
    <!-- 右上角柔光：对齐设计稿淡蓝氛围，不拦截交互 -->
    <view class="rp-page-glow" />

    <repair-list-header
      v-model:search-keyword="searchKeyword"
      :tabs="tabs"
      :active-tab-index="activeTabIndex"
      :filter-visible="filterVisible"
      :status-options="statusFilterOptions"
      :is-status-active="isDraftStatusActive"
      @search="onSearchConfirm"
      @scan="onScanTap"
      @tab-change="onTabChange"
      @filter-open="onFilterTap"
      @select-status="onSelectStatus"
      @filter-reset="onFilterReset"
      @filter-confirm="onFilterConfirm"
    />

    <repair-batch-toolbar
      v-if="showBatchToolbar"
      :batch-flag="batchFlag"
      :check-all="checkAll"
      :selected-count="selectedCount"
      @check-all="onBatchCheckAll"
      @enter="onBatchEnter"
      @confirm="onBatchOpenDialog"
      @cancel="onBatchCancel"
    />

    <view class="rp-body">
      <z-paging
        v-if="listReady"
        :key="pagingKey"
        ref="pagingRef"
        v-model="recordList"
        class="rp-list-paging"
        :fixed="false"
        :auto="true"
        :default-page-size="pageSize"
        :safe-area-inset-bottom="true"
        bg-color="transparent"
        :empty-view-fixed="true"
        :empty-view-text="$t('repair.repairEmptyList')"
        :loading-more-default-text="$t('common.loadingMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryList"
      >
        <repair-list-panel
          :record-list="recordList"
          :batch-flag="batchFlag"
          :is-item-selected="isItemSelected"
          @card-click="onCardClick"
          @toggle-select="toggleItemSelect"
        />
      </z-paging>

      <!-- 首屏/Tab/搜索/筛选 reload 时列表区加载动画 -->
      <view v-if="listLoading" class="rp-list-loading">
        <u-loading-icon mode="circle" size="40" :color="REPAIR_THEME.iconPrimary" />
        <text class="rp-list-loading-txt">{{ $t('common.loading') }}</text>
      </view>

      <view v-if="filterVisible" class="rp-filter-mask" @click="closeFilter" />
    </view>

    <repair-batch-dialog
      :show="batchDialogShow"
      :title="batchDialogTitle"
      :batch-type="batchType"
      :form-data="batchData"
      :maintainer-label="batchMaintainerLabel"
      :safety-leader-label="batchSafetyLeaderLabel"
      :actual-start-text="batchActualStartText"
      :actual-end-text="batchActualEndText"
      @close="onBatchDialogClose"
      @confirm="onBatchDialogConfirm"
      @select-maintainer="onBatchSelectMaintainer"
      @select-safety-leader="onBatchSelectSafetyLeader"
      @open-datetime="openBatchDatetimePicker"
      @update-field="onBatchFieldUpdate"
    />

    <!-- 对齐旧版 datetimepicker：不限制 maxDate 为当前时刻，避免可选范围过窄 -->
    <app-date-time-picker
      v-model:show="batchDatetimePickerShow"
      v-model="batchDatetimePickerValue"
      mode="datetime"
      value-type="timestamp"
      @confirm="onBatchDatetimeConfirm"
    />

    <org-account-picker-popup
      :show="batchMaintainerPickerShow"
      :title="$t('repair.repairTaskMaintainer')"
      multiple
      :default-user="batchData.accountList || []"
      @close="batchMaintainerPickerShow = false"
      @confirm="onBatchMaintainerConfirm"
    />
    <org-account-picker-popup
      :show="batchSafetyLeaderPickerShow"
      :title="$t('repair.repairTaskSafetyLeader')"
      :default-user="batchSafetyLeaderDefaultUser"
      @close="batchSafetyLeaderPickerShow = false"
      @confirm="onBatchSafetyLeaderConfirm"
    />

    <repair-create-bar v-if="showCreateBar" @create="onCreateTap" />
  </view>
  <custom-global-modal />
</template>

<script setup>
import { AppDateTimePicker } from '@/components/common/date-picker';
import { computed } from 'vue';
import { userInfoStore } from '@/stores/user';
import OrgAccountPickerPopup from './components/org-account-picker-popup.vue';
import RepairListHeader from './components/repair-list-header.vue';
import RepairBatchToolbar from './components/repair-batch-toolbar.vue';
import RepairListPanel from './components/repair-list-panel.vue';
import RepairBatchDialog from './components/repair-batch-dialog.vue';
import RepairCreateBar from './components/repair-create-bar.vue';
import { useRepairBatch } from './composables/use-repair-batch.js';
import { useRepairList } from './composables/use-repair-list.js';
import { REPAIR_THEME } from './utils/repair-theme.js';

const userStore = userInfoStore();
const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

const batch = useRepairBatch(orgId);
const list = useRepairList(orgId, batch.batchCtx);

batch.bindList({
  recordList: list.recordList,
  reloadPaging: list.reloadPaging,
  fetchRepairTaskCount: list.fetchRepairTaskCount,
});

const {
  searchKeyword,
  filterVisible,
  tabs,
  activeTabIndex,
  recordList,
  listReady,
  listLoading,
  pagingKey,
  pagingRef,
  pageSize,
  showBatchToolbar,
  showCreateBar,
  statusFilterOptions,
  isDraftStatusActive,
  queryList,
  onTabChange,
  onSearchConfirm,
  onScanTap,
  onFilterTap,
  onSelectStatus,
  onFilterReset,
  onFilterConfirm,
  closeFilter,
  onCardClick,
  onCreateTap,
  initRepairPage,
  refreshRepairPage,
} = list;

const {
  batchFlag,
  batchType,
  checkAll,
  selectedCount,
  batchDialogShow,
  batchData,
  batchMaintainerPickerShow,
  batchSafetyLeaderPickerShow,
  batchDatetimePickerShow,
  batchDatetimePickerValue,
  batchDialogTitle,
  batchMaintainerLabel,
  batchSafetyLeaderLabel,
  batchSafetyLeaderDefaultUser,
  batchActualStartText,
  batchActualEndText,
  isItemSelected,
  toggleItemSelect,
  onBatchCheckAll,
  onBatchEnter,
  onBatchCancel,
  onBatchOpenDialog,
  onBatchDialogClose,
  onBatchSelectMaintainer,
  onBatchMaintainerConfirm,
  onBatchSelectSafetyLeader,
  onBatchSafetyLeaderConfirm,
  openBatchDatetimePicker,
  onBatchDatetimeConfirm,
  onBatchDialogConfirm,
} = batch;

const onBatchFieldUpdate = (field, value) => {
  batchData.value = {
    ...batchData.value,
    [field]: value,
  };
};

repairPageApi.initRepairPage = initRepairPage;
repairPageApi.refreshRepairPage = refreshRepairPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const repairPageApi = {};

export default {
  onLoad() {
    repairPageApi.initRepairPage?.();
  },
  onShow() {
    repairPageApi.refreshRepairPage?.();
  },
};
</script>

<style lang="scss" scoped>
.rp-page {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  /* 整页淡蓝竖直渐变，对齐设计稿（非灰底 + 顶部深色蓝条） */
  background: linear-gradient(
    180deg,
    #e8f2ff 0%,
    #eef4fb 38%,
    #f4f7fb 72%,
    #f7f9fc 100%
  );
  box-sizing: border-box;
}

/* 顶部右侧柔光晕，增强设计稿玻璃氛围 */
.rp-page-glow {
  position: absolute;
  top: -120rpx;
  right: -100rpx;
  width: 480rpx;
  height: 480rpx;
  border-radius: 50%;
  pointer-events: none;
  z-index: 0;
  background: radial-gradient(
    circle,
    rgba(120, 168, 255, 0.32) 0%,
    rgba(168, 148, 255, 0.14) 42%,
    rgba(232, 242, 255, 0) 72%
  );
}

.rp-body {
  flex: 1;
  min-height: 0;
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: transparent;
}

.rp-list-paging {
  flex: 1;
  width: 100%;
  height: 0;
  min-height: 0;
}

.rp-list-loading {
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
  background-color: rgba(247, 249, 252, 0.55);
}

.rp-list-loading-txt {
  margin-top: 16rpx;
  font-size: 26rpx;
  color: $textLighterColor;
  line-height: 36rpx;
}

.rp-filter-mask {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 80;
  background-color: $uni-bg-color-mask;
}

:deep(.z-paging-content),
:deep(.zp-scroll-view-super),
:deep(.zp-scroll-view),
:deep(.zp-paging-container-content) {
  background: transparent !important;
}

/* 仅折叠页面流式占位，避免 u-popup 默认 flex:1 挤占列表；
 * 勿命中弹层内部 .u-picker 内容区，否则时间滚轮高度为 0、遮罩挡死整页 */
:deep(.u-popup),
:deep(.u-datetime-picker),
:deep(.u-picker-wraper) {
  flex: none !important;
  height: 0;
  overflow: visible;
}
</style>
