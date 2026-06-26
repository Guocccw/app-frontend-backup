<template>
  <view class="hdr-page" :class="{ 'hdr-page--footer': showFooter }">
    <!-- :title="$t('ehs.hiddenDanger.infoAuditSection')" -->
    <custom-nav-bar
      :title="$t('ehs.hiddenDanger.infoAuditSection')"
      :show-back="true"
      :bg-color="HIDDEN_DANGER_THEME.navBg"
      :blur="false"
    />

    <hidden-danger-info-tabs
      :tabs="pageTabs"
      :active-tab-key="activeTabKey"
      @change="onTabChange"
    />

    <hidden-danger-review-form-panel v-if="activeTabKey === 'detail'" />

    <scroll-view v-else class="hdr-scroll" scroll-y :show-scrollbar="false">
      <hidden-danger-progress :record-id="recordId" />
    </scroll-view>

    <hidden-danger-review-footer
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

    <maint-leader-picker-popup
      :show="maintLeaderPickerShow"
      :default-selected="leadingAccount"
      @close="maintLeaderPickerShow = false"
      @confirm="onMaintLeaderConfirm"
    />

    <fault-info-picker-popup
      :show="faultPickerShow"
      :org-id="orgId"
      :default-selected="faultList"
      @close="faultPickerShow = false"
      @confirm="onFaultInfoConfirm"
    />

    <hidden-danger-review-popups />
  </view>
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from './utils/hidden-danger-theme.js';
import { provide } from 'vue';
import OrgAccountPickerPopup from '../repair/components/org-account-picker-popup.vue';
import FaultInfoPickerPopup from './components/fault-info-picker-popup.vue';
import MaintLeaderPickerPopup from './components/maint-leader-picker-popup.vue';
import HiddenDangerProgress from './components/hidden-danger-progress.vue';
import HiddenDangerInfoTabs from './components/hidden-danger-info-tabs.vue';
import HiddenDangerInfoRejectPopup from './components/hidden-danger-info-reject-popup.vue';
import HiddenDangerReviewFormPanel from './components/hidden-danger-review-form-panel.vue';
import HiddenDangerReviewFooter from './components/hidden-danger-review-footer.vue';
import HiddenDangerReviewPopups from './components/hidden-danger-review-popups.vue';
import { useHiddenDangerReviewPage } from './composables/use-hidden-danger-review-page.js';

const pageApi = useHiddenDangerReviewPage();
provide('hiddenDangerReview', pageApi.formApi);

const {
  formApi,
  orgId,
  pageTabs,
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
  onTabChange,
  onWithdraw,
  onGoBack,
  onWorkflowAction,
  onCloseRejectPopup,
  onConfirmReject,
  onTransferConfirm,
  initHiddenDangerReviewPage,
} = pageApi;

const {
  maintLeaderPickerShow,
  faultPickerShow,
  leadingAccount,
  faultList,
  onMaintLeaderConfirm,
  onFaultInfoConfirm,
} = formApi;

hiddenDangerReviewPageApi.initHiddenDangerReviewPage =
  initHiddenDangerReviewPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const hiddenDangerReviewPageApi = {};

export default {
  onLoad(options) {
    hiddenDangerReviewPageApi.initHiddenDangerReviewPage?.(options);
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
