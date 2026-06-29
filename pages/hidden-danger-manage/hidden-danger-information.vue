<template>
  <view
    class="hdi-page"
    :class="{
      'hdi-page--footer': showFooter,
      'hdi-page--audit': pageStatus === 'audit',
    }"
  >
    <custom-nav-bar
      :title="
        $t('ehs.hiddenDanger.infoSectionTitle')
      "
      :show-back="true"
      :bg-color="HIDDEN_DANGER_THEME.navBg"
      :blur="false"
    />

    <hidden-danger-info-tabs
      :tabs="pageTabs"
      :active-tab-key="activeTabKey"
      @change="activeTabKey = $event"
    />

    <hidden-danger-info-detail-panel v-if="activeTabKey === 'detail'" />

    <scroll-view v-else class="hdi-scroll" scroll-y :show-scrollbar="false">
      <hidden-danger-progress :record-id="recordId" />
    </scroll-view>

    <hidden-danger-info-footer
      v-if="showFooter"
      :show-withdraw-btn="showWithdrawBtn"
      :show-go-back-btn="showGoBackBtn"
      :workflow-buttons="workflowButtons"
      @withdraw="onWithdraw"
      @go-back="onGoBack"
      @workflow-action="onWorkflowAction"
    />

    <hidden-danger-info-reject-popup
      :show="rejectPopupShow"
      :title="rejectPopupTitle"
      :placeholder="rejectPopupPlaceholder"
      :comment="rejectComment"
      @update:comment="rejectComment = $event"
      @close="onCloseRejectPopup"
      @confirm="onConfirmReject"
    />

    <org-account-picker-popup
      :show="transferPickerShow"
      :title="$t('ehs.hiddenDanger.infoTransferHandler')"
      :default-user="transferDefaultUser"
      @close="transferPickerShow = false"
      @confirm="onTransferConfirm"
    />
  </view>
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from './utils/hidden-danger-theme.js';
import { provide } from 'vue';
import OrgAccountPickerPopup from '../repair/components/org-account-picker-popup.vue';
import HiddenDangerProgress from './components/hidden-danger-progress.vue';
import HiddenDangerInfoTabs from './components/hidden-danger-info-tabs.vue';
import HiddenDangerInfoDetailPanel from './components/hidden-danger-info-detail-panel.vue';
import HiddenDangerInfoFooter from './components/hidden-danger-info-footer.vue';
import HiddenDangerInfoRejectPopup from './components/hidden-danger-info-reject-popup.vue';
import { useHiddenDangerInfoPage } from './composables/use-hidden-danger-info-page.js';

const pageApi = useHiddenDangerInfoPage();
provide('hiddenDangerInfo', pageApi);

const {
  pageTabs,
  pageStatus,
  activeTabKey,
  recordId,
  showFooter,
  showWithdrawBtn,
  showGoBackBtn,
  workflowButtons,
  rejectPopupShow,
  rejectComment,
  rejectPopupTitle,
  rejectPopupPlaceholder,
  transferPickerShow,
  transferDefaultUser,
  initHiddenDangerInformationPage,
  onWithdraw,
  onGoBack,
  onWorkflowAction,
  onCloseRejectPopup,
  onConfirmReject,
  onTransferConfirm,
} = pageApi;

hiddenDangerInformationPageApi.initHiddenDangerInformationPage =
  initHiddenDangerInformationPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const hiddenDangerInformationPageApi = {};

export default {
  onLoad(options) {
    hiddenDangerInformationPageApi.initHiddenDangerInformationPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
.hdi-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.hdi-page--footer {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

/* 待审核态：子组件字段分隔线需 :deep 穿透 */
.hdi-page--audit {
  :deep(.hdi-field) {
    position: relative;
    border-top: none;
  }

  :deep(.hdi-field + .hdi-field::before) {
    content: '';
    position: absolute;
    top: 0;
    left: 200rpx;
    right: 0;
    height: 1rpx;
    background-color: $borderLightColor;
  }

  :deep(.hdi-section-body) {
    padding-top: 8rpx;
    min-height: 120rpx;
  }

  .hdi-footer {
    padding-left: 24rpx;
    padding-right: 24rpx;
  }

  :deep(.hdi-footer-btn) {
    border-radius: 16rpx;
  }
}

@import './utils/hidden-danger-info-shared.scss';
</style>
