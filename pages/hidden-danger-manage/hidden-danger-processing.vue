<template>
  <view class="hdr-page" :class="{ 'hdr-page--footer': showFooter }">
    <custom-nav-bar
      :title="
        $t('ehs.infoAuditSection')
      "
      :show-back="true"
      :bg-color="HIDDEN_DANGER_THEME.navBg"
      :blur="false"
    />

    <hidden-danger-info-tabs
      :tabs="pageTabs"
      :active-tab-key="activeTabKey"
      @change="onTabChange"
    />

    <view class="hdr-main">
      <hidden-danger-processing-form-panel
        v-if="activeTabKey === 'detail'"
        class="hdr-main-panel"
      />

      <scroll-view v-else class="hdr-scroll" scroll-y :show-scrollbar="false">
        <hidden-danger-progress :record-id="recordId" />
      </scroll-view>
    </view>

    <hidden-danger-processing-footer
      v-if="showFooter"
      :workflow-buttons="workflowButtons"
      @workflow-action="onWorkflowAction"
    />

    <hidden-danger-info-reject-popup
      :show="rejectPopupShow"
      :title="rejectPopupTitle"
      :placeholder="$t('ehs.processingOpinionPlaceholder')"
      :comment="rejectComment"
      @update:comment="rejectComment = $event"
      @close="onCloseRejectPopup"
      @confirm="onConfirmReject"
    />

    <org-account-picker-popup
      :show="transferPickerShow"
      :title="$t('ehs.infoTransferHandler')"
      :default-user="transferDefaultUser"
      @close="transferPickerShow = false"
      @confirm="onTransferConfirm"
    />

    <hidden-danger-processing-popups />
  </view>
  <custom-global-modal />
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from './utils/hidden-danger-theme.js';
import { provide } from 'vue';
import OrgAccountPickerPopup from '../repair/components/org-account-picker-popup.vue';
import HiddenDangerProgress from './components/hidden-danger-progress.vue';
import HiddenDangerInfoTabs from './components/hidden-danger-info-tabs.vue';
import HiddenDangerInfoRejectPopup from './components/hidden-danger-info-reject-popup.vue';
import HiddenDangerProcessingFormPanel from './components/hidden-danger-processing-form-panel.vue';
import HiddenDangerProcessingFooter from './components/hidden-danger-processing-footer.vue';
import HiddenDangerProcessingPopups from './components/hidden-danger-processing-popups.vue';
import { useHiddenDangerProcessingPage } from './composables/use-hidden-danger-processing-page.js';

const pageApi = useHiddenDangerProcessingPage();
provide('hiddenDangerProcessing', pageApi.formApi);

const {
  pageTabs,
  activeTabKey,
  recordId,
  showFooter,
  workflowButtons,
  rejectPopupShow,
  rejectComment,
  rejectPopupTitle,
  transferPickerShow,
  transferDefaultUser,
  onTabChange,
  onWorkflowAction,
  onCloseRejectPopup,
  onConfirmReject,
  onTransferConfirm,
  initHiddenDangerProcessingPage,
} = pageApi;

hiddenDangerProcessingPageApi.initHiddenDangerProcessingPage =
  initHiddenDangerProcessingPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const hiddenDangerProcessingPageApi = {};

export default {
  onLoad(options) {
    hiddenDangerProcessingPageApi.initHiddenDangerProcessingPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
.hdr-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  min-height: 100vh;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
  overflow: hidden;
}

.hdr-page--footer {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.hdr-main {
  flex: 1;
  height: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.hdr-main-panel {
  flex: 1;
  height: 0;
  min-height: 0;
  width: 100%;
}

@import './utils/hidden-danger-processing-shared.scss';

/* 仅折叠页面流式占位；勿命中弹层内 .u-picker，否则选择器高度为 0 */
:deep(.u-popup),
:deep(.u-datetime-picker),
:deep(.u-picker-wraper) {
  flex: none !important;
  height: 0;
  overflow: visible;
}
</style>
