<template>
  <view class="hda-page hda-page--footer">
    <custom-nav-bar
      :title="$t('ehs.addPageTitle')"
      :show-back="true"
      :bg-color="HIDDEN_DANGER_THEME.navBg"
      :blur="false"
    />

    <add-hidden-danger-form-panel />

    <add-hidden-danger-footer
      :show-save-btn="showSaveBtn"
      :show-submit-delete="showSubmitDelete"
      :has-equipment-selected="hasEquipmentSelected"
      :is-submitting="isSubmitting"
      :submit-button-label="submitReportButtonLabel"
      @save="onSave"
      @delete="onDelete"
      @submit="onSubmitReport"
    />

    <add-hidden-danger-popups />
  </view>
  <custom-global-modal />
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from './utils/hidden-danger-theme.js';
import { provide } from 'vue';
import AddHiddenDangerFormPanel from './components/add-hidden-danger-form-panel.vue';
import AddHiddenDangerFooter from './components/add-hidden-danger-footer.vue';
import AddHiddenDangerPopups from './components/add-hidden-danger-popups.vue';
import { useAddHiddenDangerPage } from './composables/use-add-hidden-danger-page.js';

const pageApi = useAddHiddenDangerPage();
provide('addHiddenDangerForm', pageApi.formApi);

const {
  isSubmitting,
  showSaveBtn,
  showSubmitDelete,
  submitReportButtonLabel,
  hasEquipmentSelected,
  initAddHiddenDangerPage,
  refreshAddHiddenDangerPage,
  destroyAddHiddenDangerPage,
  onSave,
  onSubmitReport,
  onDelete,
} = pageApi;

addHiddenDangerPageApi.initAddHiddenDangerPage = initAddHiddenDangerPage;
addHiddenDangerPageApi.refreshAddHiddenDangerPage = refreshAddHiddenDangerPage;
addHiddenDangerPageApi.destroyAddHiddenDangerPage = destroyAddHiddenDangerPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const addHiddenDangerPageApi = {};

export default {
  onLoad(options) {
    addHiddenDangerPageApi.initAddHiddenDangerPage?.(options);
  },
  onShow() {
    addHiddenDangerPageApi.refreshAddHiddenDangerPage?.();
  },
  onUnload() {
    addHiddenDangerPageApi.destroyAddHiddenDangerPage?.();
  },
};
</script>

<style lang="scss" scoped>
.hda-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f5f6f8;
  box-sizing: border-box;
}

.hda-page--footer {
  padding-bottom: calc(140rpx + env(safe-area-inset-bottom));
}
</style>
