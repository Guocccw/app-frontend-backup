<template>
  <view class="ir-page">
    <!-- 顶部柔光：对齐设计稿淡蓝氛围 -->
    <view class="ir-page-glow" />

    <illegal-registration-list-header
      v-model:search-keyword="searchKeyword"
      @input="onSearchInput"
      @search="onSearchConfirm"
    />

    <view class="ir-body">
      <z-paging
        v-if="listReady"
        :key="pagingKey"
        ref="pagingRef"
        v-model="recordList"
        class="ir-list-paging"
        :fixed="false"
        :auto="true"
        :default-page-size="pageSize"
        :safe-area-inset-bottom="true"
        bg-color="transparent"
        :empty-view-fixed="true"
        :empty-view-text="$t('ehs.illegalEmpty')"
        :loading-more-default-text="$t('common.loadingMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryList"
      >
        <illegal-registration-list-panel
          :record-list="recordList"
          @card-click="onCardClick"
        />
      </z-paging>
    </view>

    <illegal-registration-create-fab @create="onCreateTap" />
  </view>
  <custom-global-modal />
</template>

<script setup>
import { computed } from 'vue';
import { userInfoStore } from '@/stores/user';
import IllegalRegistrationListHeader from './components/illegal-registration-list-header.vue';
import IllegalRegistrationListPanel from './components/illegal-registration-list-panel.vue';
import IllegalRegistrationCreateFab from './components/illegal-registration-create-fab.vue';
import { useIllegalRegistrationList } from './composables/use-illegal-registration-list.js';

const userStore = userInfoStore();
const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

const list = useIllegalRegistrationList(orgId);

const {
  searchKeyword,
  recordList,
  listReady,
  pagingKey,
  pagingRef,
  pageSize,
  queryList,
  onSearchConfirm,
  onSearchInput,
  onCardClick,
  onCreateTap,
  initIllegalListPage,
  refreshIllegalListIfNeeded,
} = list;

illegalRegistrationPageApi.initIllegalListPage = initIllegalListPage;
illegalRegistrationPageApi.refreshIllegalListIfNeeded =
  refreshIllegalListIfNeeded;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const illegalRegistrationPageApi = {};

export default {
  onLoad() {
    illegalRegistrationPageApi.initIllegalListPage?.();
  },
  onShow() {
    illegalRegistrationPageApi.refreshIllegalListIfNeeded?.();
  },
};
</script>

<style lang="scss" scoped>
.ir-page {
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

.ir-page-glow {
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

.ir-body {
  flex: 1;
  min-height: 0;
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: transparent;
}

.ir-list-paging {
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
