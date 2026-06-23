<template>
  <view class="rp-page">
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
        :loading-more-default-text="$t('device.loading')"
        :loading-more-no-more-text="$t('device.repairNoMore')"
        @query="queryList"
      >
        <template #empty>
          <view class="rp-empty">
            <u-empty
              mode="list"
              :text="$t('device.repairEmptyList')"
              margin-top="80"
            />
          </view>
        </template>

        <repair-list-panel
          :record-list="recordList"
          :batch-flag="batchFlag"
          :is-item-selected="isItemSelected"
          @card-click="onCardClick"
          @toggle-select="toggleItemSelect"
        />
      </z-paging>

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
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.rp-body {
  // flex: 1;
  // min-height: 0;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  margin-top: -150rpx;
  overflow: hidden;
}

.rp-list-paging {
  flex: 1;
  width: 100%;
  height: 0;
  min-height: 0;
}

.rp-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
}

.rp-filter-mask {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 80;
  background-color: rgba(0, 0, 0, 0.45);
}

:deep(.z-paging-content),
:deep(.zp-scroll-view-super),
:deep(.zp-scroll-view) {
  background: transparent !important;
}
</style>
