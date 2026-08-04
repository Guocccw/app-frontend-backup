<template>
  <view class="hdr-page" :class="{ 'hdr-page--footer': showFooter }">
    <!-- :title="$t('ehs.infoAuditSection')" -->
    <custom-nav-bar
      :title="$t('ehs.infoAuditSection')"
      :show-back="true"
      :bg-color="HIDDEN_DANGER_THEME.navBg"
      :blur="false"
    />

    <hidden-danger-info-tabs
      :tabs="pageTabs"
      :active-tab-key="activeTabKey"
      @change="onTabChange"
    />

    <!-- 主滚动区外包一层，避免低版本安卓上自定义组件/flex 子项高度坍缩导致大片空白 -->
    <view class="hdr-main">
      <hidden-danger-review-form-panel
        v-if="activeTabKey === 'detail'"
        class="hdr-main-panel"
      />

      <scroll-view v-else class="hdr-scroll" scroll-y :show-scrollbar="false">
        <hidden-danger-progress :record-id="recordId" />
      </scroll-view>
    </view>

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
      :title="$t('ehs.infoTransferHandler')"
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

    <inspect-plan-picker-popup
      :show="inspectPlanPickerShow"
      :area-id="equipmentAreaId"
      :default-selected="inspectPlan"
      @close="inspectPlanPickerShow = false"
      @confirm="onRelatedPlanConfirm"
    />

    <hidden-danger-review-popups />
  </view>
  <custom-global-modal />
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from './utils/hidden-danger-theme.js';
import { provide } from 'vue';
import OrgAccountPickerPopup from '../repair/components/org-account-picker-popup.vue';
import FaultInfoPickerPopup from './components/fault-info-picker-popup.vue';
import InspectPlanPickerPopup from './components/inspect-plan-picker-popup.vue';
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
  inspectPlanPickerShow,
  leadingAccount,
  faultList,
  inspectPlan,
  equipmentAreaId,
  onMaintLeaderConfirm,
  onFaultInfoConfirm,
  onRelatedPlanConfirm,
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
  /* 定高才能让子项 flex:1 + height:0 正确占满剩余区；仅 min-height 在低版本安卓易算错 */
  height: 100vh;
  min-height: 100vh;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
  overflow: hidden;
}

.hdr-page--footer {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

/* 主内容区：包住表单/进度，避免自定义组件根节点在旧 WebView 上不吃 flex */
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

/* 与 repair.vue 同因：仅折叠弹层在页面流中的占位；
 * 勿命中弹层内部 .u-picker 内容区，否则选择器高度为 0、点击「处理方式」看似无效 */
:deep(.u-popup),
:deep(.u-datetime-picker),
:deep(.u-picker-wraper) {
  flex: none !important;
  height: 0;
  overflow: visible;
}
</style>
