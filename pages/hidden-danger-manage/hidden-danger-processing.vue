<template>
  <view class="hdr-page" :class="{ 'hdr-page--footer': showFooter }">
    <custom-nav-bar
      :title="
        $t('ehs.hiddenDanger.infoAuditSection')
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

    <hidden-danger-processing-form-panel v-if="activeTabKey === 'detail'" />

    <scroll-view v-else class="hdr-scroll" scroll-y :show-scrollbar="false">
      <hidden-danger-progress :record-id="recordId" />
    </scroll-view>

    <hidden-danger-processing-footer
      v-if="showFooter"
      :workflow-buttons="workflowButtons"
      @workflow-action="onWorkflowAction"
    />

    <hidden-danger-info-reject-popup
      :show="rejectPopupShow"
      :title="rejectPopupTitle"
      :placeholder="$t('ehs.hiddenDanger.processingOpinionPlaceholder')"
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

    <hidden-danger-processing-popups />
  </view>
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
  min-height: 100vh;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.hdr-page--footer {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

@import './utils/hidden-danger-processing-shared.scss';
</style>
