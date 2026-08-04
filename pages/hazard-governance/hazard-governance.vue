<template>
  <view class="hg-page">
    <view class="hg-page-glow" />

    <hazard-governance-list-header
      v-model:search-keyword="searchKeyword"
      :tabs="tabs"
      :active-tab-key="activeTabKey"
      @input="onSearchInput"
      @search="onSearchConfirm"
      @tab-change="onTabChange"
    />

    <view class="hg-body">
      <z-paging
        v-if="listReady"
        :key="pagingKey"
        ref="pagingRef"
        v-model="recordList"
        class="hg-list-paging"
        :fixed="false"
        :auto="true"
        :default-page-size="pageSize"
        :safe-area-inset-bottom="true"
        bg-color="transparent"
        :empty-view-fixed="true"
        :empty-view-text="$t('ehs.hgEmpty')"
        :loading-more-default-text="$t('common.loadingMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryList"
      >
        <hazard-governance-list-panel
          :record-list="recordList"
          @card-click="onCardClick"
          @process="onProcessTap"
        />
      </z-paging>
    </view>

    <hazard-governance-create-fab @create="onCreateTap" />
  </view>
  <custom-global-modal />
</template>

<script setup>
import { computed } from 'vue';
import { userInfoStore } from '@/stores/user';
import HazardGovernanceListHeader from './components/hazard-governance-list-header.vue';
import HazardGovernanceListPanel from './components/hazard-governance-list-panel.vue';
import HazardGovernanceCreateFab from './components/hazard-governance-create-fab.vue';
import { useHazardGovernanceList } from './composables/use-hazard-governance-list.js';

const userStore = userInfoStore();
const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

const list = useHazardGovernanceList(orgId);

const {
  searchKeyword,
  activeTabKey,
  tabs,
  recordList,
  listReady,
  pagingKey,
  pagingRef,
  pageSize,
  queryList,
  onTabChange,
  onSearchConfirm,
  onSearchInput,
  onCardClick,
  onProcessTap,
  onCreateTap,
  initHazardGovListPage,
  refreshHazardGovListIfNeeded,
} = list;

hazardGovPageApi.initHazardGovListPage = initHazardGovListPage;
hazardGovPageApi.refreshHazardGovListIfNeeded = refreshHazardGovListIfNeeded;
</script>

<script>
const hazardGovPageApi = {};

export default {
  onLoad() {
    hazardGovPageApi.initHazardGovListPage?.();
  },
  onShow() {
    hazardGovPageApi.refreshHazardGovListIfNeeded?.();
  },
};
</script>

<style lang="scss" scoped>
.hg-page {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(
    180deg,
    #e8f2ff 0%,
    #eef4fb 38%,
    #f4f7fb 72%,
    #f7f9fc 100%
  );
  box-sizing: border-box;
}

.hg-page-glow {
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

.hg-body {
  flex: 1;
  min-height: 0;
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.hg-list-paging {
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
</style>
