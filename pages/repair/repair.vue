<template>
  <view class="rp-page" :class="{ 'rp-page--create': showCreateBar }">
    <repair-list-header
      v-model:search-keyword="searchKeyword"
      :tabs="tabs"
      :active-tab-index="activeTabIndex"
      :filter-visible="filterVisible"
      @search="onSearchConfirm"
      @scan="onScanTap"
      @tab-change="onTabChange"
      @filter-open="onFilterTap"
    />

    <repair-batch-toolbar
      v-if="showBatchToolbar"
      :batch-flag="batchFlag"
      :check-all="checkAll"
      @check-all="onBatchCheckAll"
      @enter="onBatchEnter"
      @confirm="onBatchOpenDialog"
      @cancel="onBatchCancel"
    />

    <repair-list-panel
      :record-list="recordList"
      :loading="loading"
      :load-more-loading="loadMoreLoading"
      :no-more="noMore"
      :refresher-triggered="refresherTriggered"
      :batch-flag="batchFlag"
      :is-item-selected="isItemSelected"
      @load-more="loadMore"
      @refresh="onPullRefresh"
      @refresh-restore="onRefreshRestore"
      @card-click="onCardClick"
      @toggle-select="toggleItemSelect"
    />

    <repair-filter-popup
      :show="filterVisible"
      :status-options="statusFilterOptions"
      :is-status-active="isDraftStatusActive"
      @cancel="onFilterCancel"
      @confirm="onFilterConfirm"
      @select-status="onSelectStatus"
    />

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

    <u-datetime-picker
      :show="batchDatetimePickerShow"
      v-model="batchDatetimePickerValue"
      mode="datetime"
      @confirm="onBatchDatetimeConfirm"
      @cancel="batchDatetimePickerShow = false"
      @close="batchDatetimePickerShow = false"
    />

    <org-account-picker-popup
      :show="batchMaintainerPickerShow"
      :title="$t('device.repairTaskMaintainer')"
      multiple
      :default-user="batchData.accountList || []"
      @close="batchMaintainerPickerShow = false"
      @confirm="onBatchMaintainerConfirm"
    />
    <org-account-picker-popup
      :show="batchSafetyLeaderPickerShow"
      :title="$t('device.repairTaskSafetyLeader')"
      :default-user="batchSafetyLeaderDefaultUser"
      @close="batchSafetyLeaderPickerShow = false"
      @confirm="onBatchSafetyLeaderConfirm"
    />

    <repair-create-bar v-if="showCreateBar" @create="onCreateTap" />
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { userInfoStore } from '@/stores/user';
import OrgAccountPickerPopup from './components/org-account-picker-popup.vue';
import RepairListHeader from './components/repair-list-header.vue';
import RepairBatchToolbar from './components/repair-batch-toolbar.vue';
import RepairListPanel from './components/repair-list-panel.vue';
import RepairFilterPopup from './components/repair-filter-popup.vue';
import RepairBatchDialog from './components/repair-batch-dialog.vue';
import RepairCreateBar from './components/repair-create-bar.vue';
import { useRepairBatch } from './composables/use-repair-batch.js';
import { useRepairList } from './composables/use-repair-list.js';

const userStore = userInfoStore();
const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

const batch = useRepairBatch(orgId);
const list = useRepairList(orgId, batch.batchCtx);

batch.bindList({
  recordList: list.recordList,
  getRepairList: list.getRepairList,
  fetchRepairTaskCount: list.fetchRepairTaskCount,
});

const {
  searchKeyword,
  refresherTriggered,
  filterVisible,
  tabs,
  activeTabIndex,
  recordList,
  loading,
  loadMoreLoading,
  noMore,
  showBatchToolbar,
  showCreateBar,
  statusFilterOptions,
  isDraftStatusActive,
  onTabChange,
  onSearchConfirm,
  onScanTap,
  onFilterTap,
  onFilterCancel,
  onSelectStatus,
  onFilterConfirm,
  onCardClick,
  onCreateTap,
  onPullRefresh,
  onRefreshRestore,
  loadMore,
  initRepairPage,
  refreshRepairPage,
} = list;

const {
  batchFlag,
  batchType,
  checkAll,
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
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: $appBgColor;
  box-sizing: border-box;
}

.rp-page--create {
  --rp-bottom-bar-height: calc(120rpx + env(safe-area-inset-bottom));

  :deep(.rp-body) {
    padding-bottom: var(--rp-bottom-bar-height);
  }
}
</style>
