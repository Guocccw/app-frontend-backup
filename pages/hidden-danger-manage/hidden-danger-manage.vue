<template>
  <view class="hd-page">
    <hidden-danger-list-header
      v-model:search-keyword="searchKeyword"
      :tabs="tabs"
      :active-tab-index="activeTabIndex"
      :filter-visible="filterVisible"
      :status-options="statusOptions"
      :is-status-active="isDraftStatusActive"
      @search="onSearchConfirm"
      @scan="onScanTap"
      @tab-change="onTabChange"
      @filter-open="onFilterTap"
      @select-status="onSelectStatus"
      @filter-reset="onFilterReset"
      @filter-confirm="onFilterConfirm"
    />

    <view class="hd-body">
      <z-paging
        v-if="listReady"
        :key="pagingKey"
        ref="pagingRef"
        v-model="recordList"
        class="hd-list-paging"
        :fixed="false"
        :auto="true"
        :default-page-size="pageSize"
        :safe-area-inset-bottom="true"
        bg-color="transparent"
        :empty-view-fixed="true"
        :loading-more-default-text="
          $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.469f76')
        "
        :loading-more-no-more-text="
          $t('ehs.hiddenDanger.hiddenDangerManageComponentsFaultInfoPickerPopup.dd5147')
        "
        @query="queryList"
      >
        <template #empty>
          <view class="hd-empty">
            <u-empty
              mode="list"
              :text="$t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerManage.166114')"
              margin-top="80"
            />
          </view>
        </template>

        <hidden-danger-list-panel
          :record-list="recordList"
          :get-status-label="getStatusLabel"
          @card-click="onCardClick"
        />
      </z-paging>

      <view
        v-if="filterVisible"
        class="hd-filter-mask"
        @click="closeFilter"
      />
    </view>

    <hidden-danger-create-fab v-if="showCreateFab" @create="onCreateTap" />
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { userInfoStore } from '@/stores/user';
import HiddenDangerListHeader from './components/hidden-danger-list-header.vue';
import HiddenDangerListPanel from './components/hidden-danger-list-panel.vue';
import HiddenDangerCreateFab from './components/hidden-danger-create-fab.vue';
import { useHiddenDangerList } from './composables/use-hidden-danger-list.js';

const userStore = userInfoStore();
const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

const list = useHiddenDangerList(orgId);

const {
  searchKeyword,
  activeTabIndex,
  filterVisible,
  tabs,
  recordList,
  listReady,
  pagingKey,
  pagingRef,
  pageSize,
  statusOptions,
  showCreateFab,
  isDraftStatusActive,
  getStatusLabel,
  queryList,
  onTabChange,
  onSearchConfirm,
  onScanTap,
  onFilterTap,
  closeFilter,
  onSelectStatus,
  onFilterReset,
  onFilterConfirm,
  onCardClick,
  onCreateTap,
  initHiddenDangerListPage,
  refreshHiddenDangerListIfNeeded,
} = list;

hiddenDangerManagePageApi.initHiddenDangerListPage = initHiddenDangerListPage;
hiddenDangerManagePageApi.refreshHiddenDangerListIfNeeded =
  refreshHiddenDangerListIfNeeded;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const hiddenDangerManagePageApi = {};

export default {
  onLoad() {
    hiddenDangerManagePageApi.initHiddenDangerListPage?.();
  },
  onShow() {
    hiddenDangerManagePageApi.refreshHiddenDangerListIfNeeded?.();
  },
};
</script>

<style lang="scss" scoped>
.hd-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.hd-body {
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
  flex-direction: column;
  margin-top: -150rpx;
  overflow: hidden;
}

.hd-list-paging {
  flex: 1;
  width: 100%;
  height: 0;
  min-height: 0;
}

.hd-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
}

.hd-filter-mask {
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
