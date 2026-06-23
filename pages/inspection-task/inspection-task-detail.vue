<template>
  <view class="id-page" :class="{ 'id-page--pending': isPendingDetail }">
    <view class="id-header">
      <custom-nav-bar
        :title="navTitle"
        :show-back="true"
        bg-color="#ffffff"
        tint-color="#1f1f1f"
        :blur="false"
        @back="goBack"
      />
    </view>

    <view v-if="pageLoading" class="id-loading">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <template v-else>
      <scroll-view scroll-y class="id-scroll" :class="{ 'id-scroll--pending': isPendingDetail }">
        <inspection-detail-warn-banner
          v-if="hasWarning"
          :message="warnMessage"
          :level="warnLevel"
          @click="openWarningPopup"
        />

        <view v-if="isLossDetail" class="id-loss-card">
          <inspection-detail-equipment-panel
            v-if="equipmentView"
            variant="loss"
            embedded
            :equipment="equipmentView"
            :summary="showSummary ? summaryView : null"
          />

          <inspection-detail-scheme-list
            :tasks="taskList"
            :read-only="true"
            simple-list
            embedded
            @preview-photos="previewPhotos"
            @play-audio="playAudio"
            @view-waveform="openWaveform"
          />
        </view>

        <template v-else-if="isPendingDetail">
          <inspection-detail-equipment-panel
            v-if="equipmentView"
            variant="pending"
            :equipment="equipmentView"
          />

          <inspection-detail-scheme-list
            :tasks="taskList"
            :read-only="true"
            simple-list
            @preview-photos="previewPhotos"
            @play-audio="playAudio"
            @view-waveform="openWaveform"
          />
        </template>

        <template v-else>
          <inspection-detail-equipment-panel
            v-if="equipmentView"
            :equipment="equipmentView"
            :summary="showSummary ? summaryView : null"
          />

          <inspection-detail-scheme-list
            :tasks="taskList"
            :read-only="showSummary"
            @preview-photos="previewPhotos"
            @play-audio="playAudio"
            @view-waveform="openWaveform"
          />
        </template>
      </scroll-view>

      <inspection-detail-pending-footer
        v-if="isPendingDetail"
        @scan="onScanPatrol"
      />
    </template>

    <inspection-detail-warn-popup
      :show="warnPopupShow"
      :level="warnLevel"
      :bug-reports="warnPopupData.bugReports"
      :repair-tasks="warnPopupData.repairTasks"
      @close="warnPopupShow = false"
    />
  </view>
</template>

<script setup>
import InspectionDetailWarnBanner from './components/inspection-detail-warn-banner.vue';
import InspectionDetailWarnPopup from './components/inspection-detail-warn-popup.vue';
import InspectionDetailEquipmentPanel from './components/inspection-detail-equipment-panel.vue';
import InspectionDetailSchemeList from './components/inspection-detail-scheme-list.vue';
import InspectionDetailPendingFooter from './components/inspection-detail-pending-footer.vue';
import { useInspectionDetailPage } from './composables/use-inspection-detail-page.js';

const pageApi = useInspectionDetailPage();

const {
  pageLoading,
  equipmentView,
  taskList,
  summaryView,
  showSummary,
  isLossDetail,
  isPendingDetail,
  navTitle,
  hasWarning,
  warnLevel,
  warnMessage,
  warnPopupShow,
  warnPopupData,
  initInspectionDetailPage,
  openWarningPopup,
  previewPhotos,
  playAudio,
  onScanPatrol,
  openWaveform,
} = pageApi;

function goBack() {
  uni.navigateBack({
    fail: () => uni.switchTab({ url: '/pages/home/home' }),
  });
}

inspectionDetailPageApi.initInspectionDetailPage = pageApi.initInspectionDetailPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const inspectionDetailPageApi = {};

export default {
  onLoad(options) {
    inspectionDetailPageApi.initInspectionDetailPage?.(options);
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
  background-color: #ffffff;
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

.id-loss-card {
  margin-bottom: 16rpx;
  background-color: #ffffff;
  overflow: hidden;
  box-sizing: border-box;
}

/* u-popup 默认 flex:1，在页面 flex 列布局中会撑出底部空白 */
:deep(.u-popup) {
  flex: none !important;
  height: 0;
  overflow: visible;
}
</style>
