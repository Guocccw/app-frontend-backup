<template>
  <view class="id-page" :class="{ 'id-page--pending': isPendingDetail }">
    <view class="id-header">
      <custom-nav-bar
        :title="navTitle"
        :show-back="true"
        :bg-color="INSPECTION_TASK_THEME.navBg"
        :tint-color="INSPECTION_TASK_THEME.navTint"
        :blur="false"
        @back="goBack"
      />
    </view>

    <view v-if="pageLoading" class="id-loading">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <template v-else>
      <scroll-view
        scroll-y
        class="id-scroll"
        :class="{
          'id-scroll--pending': isPendingDetail,
          'id-scroll--footer': showSubmitFooter || showScanFooter,
        }"
      >
        <inspection-detail-warn-banner
          v-if="hasWarning"
          :message="warnMessage"
          :level="warnLevel"
          @click="openWarningPopup"
        />

        <!-- 统计分析 taskId 入口：单任务只读结果，对齐归档 eqtAnalysisPatrolDetail -->
        <template v-if="isTaskIdEntry">
          <inspection-detail-equipment-panel
            v-if="equipmentView"
            :equipment="equipmentView"
            :summary="showSummary ? summaryView : null"
          />

          <inspection-detail-scheme-list
            :tasks="rawTaskList"
            :normalized-tasks="taskList"
            :read-only="true"
            @preview-photos="previewPhotos"
            @play-audio="playAudio"
            @view-waveform="openWaveform"
          />
        </template>

        <view v-else-if="isLossDetail" class="id-loss-card">
          <inspection-detail-equipment-panel
            v-if="equipmentView"
            variant="loss"
            embedded
            :equipment="equipmentView"
            :summary="showSummary ? summaryView : null"
            :hide-loss-desc="showLossEditor"
          />

          <inspection-detail-scheme-list
            :tasks="rawTaskList"
            :normalized-tasks="taskList"
            :read-only="!showLossEditor"
            :editable="false"
            :show-loss-editor="showLossEditor"
            simple-list
            embedded
            @preview-photos="previewPhotos"
            @play-audio="playAudio"
            @view-waveform="openWaveform"
            @loss-desc-change="persistDraft"
          />
        </view>

        <template v-else-if="isPendingDetail">
          <inspection-detail-equipment-panel
            v-if="equipmentView"
            variant="pending"
            :equipment="equipmentView"
          />

          <inspection-detail-scheme-list
            :tasks="rawTaskList"
            :normalized-tasks="taskList"
            :read-only="!canEditItems"
            :editable="canEditItems"
            :simple-list="showSimpleList"
            :is-s60="isS60"
            @preview-photos="previewPhotos"
            @play-audio="playAudio"
            @view-waveform="openWaveform"
            @open-select="openSelectItem"
            @fetch-opc="onFetchOpc"
            @measure-main="onMeasureMain"
            @measure-action="onMeasureAction"
            @input-change="onItemInputChange"
            @input-blur="onItemInputBlur"
            @toggle-treated="onToggleTreated"
            @choose-photo="chooseItemPhoto"
            @remove-photo="removeItemPhoto"
            @remove-audio="removeItemAudio"
            @open-voice="openVoicePopup"
            @switch-select="onSwitchSelect"
            @treat-desc-change="persistDraft"
          />
        </template>

        <template v-else>
          <inspection-detail-equipment-panel
            v-if="equipmentView"
            :equipment="equipmentView"
            :summary="showSummary ? summaryView : null"
          />

          <inspection-detail-scheme-list
            :tasks="rawTaskList"
            :normalized-tasks="taskList"
            :read-only="showSummary"
            @preview-photos="previewPhotos"
            @play-audio="playAudio"
            @view-waveform="openWaveform"
          />
        </template>
      </scroll-view>

      <inspection-detail-pending-footer
        v-if="showScanFooter"
        @scan="onScanPatrol"
      />

      <inspection-detail-submit-footer
        v-if="showSubmitFooter"
        :text="submitButtonText"
        :disabled="submitting"
        @submit="onSubmit"
      />
    </template>

    <inspection-detail-warn-popup
      :show="warnPopupShow"
      :level="warnLevel"
      :bug-reports="warnPopupData.bugReports"
      :repair-tasks="warnPopupData.repairTasks"
      @close="warnPopupShow = false"
    />

    <!-- 与隐患登记一致：公共语音录入弹窗（文字描述 + 点击录音） -->
    <!-- 巡检隐患语音：最多 1 条，时长不超过 1 分钟 -->
    <custom-voice-input-popup
      :show="voicePopupShow"
      :title="$t('inspectionTask.voicePopupTitle')"
      :initial-text="voicePopupInitialText"
      :max-record-sec="60"
      @close="closeVoicePopup"
      @confirm="onVoicePopupConfirm"
    />

    <!-- App.vue 全局弹窗在真机基座常挂不上，页内显式挂载才能显示提交校验提示 -->
    <custom-global-modal />
  </view>
  <custom-global-modal />
</template>

<script setup>
import { INSPECTION_TASK_THEME } from './utils/inspection-task-theme.js';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import CustomGlobalModal from '@/components/custom-global-modal/custom-global-modal.vue';
import InspectionDetailWarnBanner from './components/inspection-detail-warn-banner.vue';
import InspectionDetailWarnPopup from './components/inspection-detail-warn-popup.vue';
import InspectionDetailEquipmentPanel from './components/inspection-detail-equipment-panel.vue';
import InspectionDetailSchemeList from './components/inspection-detail-scheme-list.vue';
import InspectionDetailPendingFooter from './components/inspection-detail-pending-footer.vue';
import InspectionDetailSubmitFooter from './components/inspection-detail-submit-footer.vue';
import { useInspectionDetailPage } from './composables/use-inspection-detail-page.js';

const { t } = useI18n();
const pageApi = useInspectionDetailPage();

const {
  pageLoading,
  submitting,
  equipmentView,
  rawTaskList,
  taskList,
  summaryView,
  showSummary,
  isLossDetail,
  isPendingDetail,
  isTaskIdEntry,
  canEditItems,
  showSimpleList,
  showLossEditor,
  showSubmitFooter,
  showScanFooter,
  navTitle,
  hasWarning,
  warnLevel,
  warnMessage,
  warnPopupShow,
  warnPopupData,
  isS60,
  voicePopupShow,
  voicePopupInitialText,
  initInspectionDetailPage,
  destroyInspectionDetailPage,
  openWarningPopup,
  previewPhotos,
  playAudio,
  onScanPatrol,
  openWaveform,
  openSelectItem,
  onItemInputChange,
  onItemInputBlur,
  onFetchOpc,
  onToggleTreated,
  onSwitchSelect,
  chooseItemPhoto,
  removeItemPhoto,
  removeItemAudio,
  openVoicePopup,
  closeVoicePopup,
  onVoicePopupConfirm,
  onMeasureMain,
  onMeasureAction,
  onSubmit,
  persistDraft,
} = pageApi;

const submitButtonText = computed(() => {
  if (submitting.value) {
    return t('common.submitting');
  }
  // 漏检详情：按钮文案区分于普通巡检提交
  if (isLossDetail.value) {
    return t('inspectionTask.lossDescSubmit');
  }
  return t('common.submit');
});

function goBack() {
  uni.navigateBack();
}

inspectionDetailPageApi.initInspectionDetailPage =
  pageApi.initInspectionDetailPage;
inspectionDetailPageApi.destroyInspectionDetailPage =
  pageApi.destroyInspectionDetailPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const inspectionDetailPageApi = {};

export default {
  onLoad(options) {
    inspectionDetailPageApi.initInspectionDetailPage?.(options);
  },
  onUnload() {
    inspectionDetailPageApi.destroyInspectionDetailPage?.();
  },
};
</script>

<style lang="scss" scoped>
.id-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.id-page--pending {
  background-color: #f5f5f5;
}

.id-header {
  flex-shrink: 0;
  background-color: $appLightBgColor;
}

.id-loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.id-scroll {
  flex: 1;
  min-height: 0;
  height: 0;
}

.id-scroll--pending {
  background-color: #f5f5f5;
}

.id-scroll--footer {
  padding-bottom: 8rpx;
}

.id-loss-card {
  margin-bottom: 16rpx;
  background-color: $appLightBgColor;
  overflow: hidden;
  box-sizing: border-box;
}

.id-loss-card :deep(.id-scheme-list) {
  margin-top: 0;
}

/* 仅折叠页面流式占位；勿设 overflow:visible，否则警告弹窗列表会透到 Confirm 上 */
:deep(.u-popup) {
  flex: none !important;
  height: 0;
}
</style>

