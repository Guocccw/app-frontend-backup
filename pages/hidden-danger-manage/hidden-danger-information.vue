<template>
  <view
    class="hdi-page"
    :class="{
      'hdi-page--footer': showFooter,
      'hdi-page--detail-left':
        pageStatus === 'audit' || pageStatus === 'accepted',
    }"
  >
    <custom-nav-bar
      :title="$t('ehs.infoSectionTitle')"
      :show-back="true"
      :bg-color="HIDDEN_DANGER_THEME.navBg"
      :blur="false"
    />

    <hidden-danger-info-tabs
      :tabs="pageTabs"
      :active-tab-key="activeTabKey"
      @change="activeTabKey = $event"
    />

    <view class="hdi-main">
      <hidden-danger-info-detail-panel
        v-if="activeTabKey === 'detail'"
        class="hdi-main-panel"
      />

      <scroll-view v-else class="hdi-scroll" scroll-y :show-scrollbar="false">
        <hidden-danger-progress :record-id="recordId" />
      </scroll-view>
    </view>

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

    <hidden-danger-process-method-tip-popup
      :show="processMethodTipShow"
      :tips="processMethodTips"
      @close="onCloseProcessMethodTip"
    />

    <org-account-picker-popup
      :show="transferPickerShow"
      :title="$t('ehs.infoTransferHandler')"
      :default-user="transferDefaultUser"
      @close="transferPickerShow = false"
      @confirm="onTransferConfirm"
    />
  </view>
  <custom-global-modal />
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
import HiddenDangerProcessMethodTipPopup from './components/hidden-danger-process-method-tip-popup.vue';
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
  processMethodTipShow,
  processMethodTips,
  transferPickerShow,
  transferDefaultUser,
  initHiddenDangerInformationPage,
  onWithdraw,
  onGoBack,
  onWorkflowAction,
  onCloseRejectPopup,
  onConfirmReject,
  onCloseProcessMethodTip,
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
  height: 100vh;
  min-height: 100vh;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
  overflow: hidden;
}

.hdi-page--footer {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.hdi-main {
  flex: 1;
  height: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.hdi-main-panel {
  flex: 1;
  height: 0;
  min-height: 0;
  width: 100%;
}

/* 待审核/已验收：右侧内容左对齐，与设计稿一致 */
.hdi-page--detail-left {
  :deep(.hdi-section-body) {
    padding-top: 8rpx;
    min-height: 120rpx;
  }

  :deep(.hdi-field) {
    justify-content: flex-start;
  }

  :deep(.hdi-field:not(.hdi-field--symptom):not(.hdi-field--block)) {
    align-items: center;
  }

  :deep(.hdi-field-value) {
    text-align: left;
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

/* 仅折叠页面流式占位；勿命中弹层内 .u-picker，否则选择器高度为 0 */
:deep(.u-popup),
:deep(.u-datetime-picker),
:deep(.u-picker-wraper) {
  flex: none !important;
  height: 0;
  overflow: visible;
}
</style>

