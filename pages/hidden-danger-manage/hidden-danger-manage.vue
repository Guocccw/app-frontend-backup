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

    <hidden-danger-list-panel
      :record-list="recordList"
      :loading="loading"
      :load-more-loading="loadMoreLoading"
      :no-more="noMore"
      :refresher-triggered="refresherTriggered"
      :filter-visible="filterVisible"
      :get-status-label="getStatusLabel"
      @load-more="loadMore"
      @refresh="onPullRefresh"
      @refresh-restore="onRefreshRestore"
      @card-click="onCardClick"
      @close-filter="closeFilter"
    />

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
  refresherTriggered,
  filterVisible,
  tabs,
  recordList,
  loading,
  loadMoreLoading,
  noMore,
  statusOptions,
  showCreateFab,
  isDraftStatusActive,
  getStatusLabel,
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
  onPullRefresh,
  onRefreshRestore,
  loadMore,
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
</style>
