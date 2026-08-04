<template>
  <view class="hd-page">
    <!-- 右上角柔光：与设备维修列表同款淡蓝氛围，不拦截交互 -->
    <view class="hd-page-glow" />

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
        :empty-view-text="$t('ehs.listEmpty')"
        :loading-more-default-text="
          $t('common.loadingMore')
        "
        :loading-more-no-more-text="
          $t('common.noMore')
        "
        @query="queryList"
      >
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
  <custom-global-modal />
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
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  /* 整页淡蓝竖直渐变，与设备维修列表一致 */
  background: linear-gradient(
    180deg,
    #e8f2ff 0%,
    #eef4fb 38%,
    #f4f7fb 72%,
    #f7f9fc 100%
  );
  box-sizing: border-box;
}

/* 顶部右侧柔光晕 */
.hd-page-glow {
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

.hd-body {
  flex: 1;
  min-height: 0;
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: transparent;
}

.hd-list-paging {
  flex: 1;
  width: 100%;
  height: 0;
  min-height: 0;
}

.hd-filter-mask {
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
</style>
