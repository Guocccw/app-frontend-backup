<template>
  <view class="wsa-page">
    <view v-show="!landscapeMode" class="wsa-header">
      <custom-nav-bar
        :title="''"
        :show-back="true"
        bg-color="transparent"
        :tint-color="INSPECTION_TASK_THEME.navTintDark"
        :blur="false"
        title-align="left"
        body-padding-left="16rpx"
        body-padding-right="16rpx"
        @back="goBack"
      >
        <template #center>
          <scroll-view
            scroll-x
            class="wsa-breadcrumb-scroll"
            :show-scrollbar="false"
          >
            <view class="wsa-breadcrumb">
              <template
                v-for="(segment, index) in breadcrumbSegments"
                :key="`${segment}-${index}`"
              >
                <text v-if="index > 0" class="wsa-breadcrumb-sep">&gt;</text>
                <text class="wsa-breadcrumb-item">{{ segment }}</text>
              </template>
            </view>
          </scroll-view>
        </template>
      </custom-nav-bar>
    </view>

    <view v-if="pageLoading && !landscapeMode" class="wsa-loading">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <scroll-view v-else-if="!landscapeMode" scroll-y class="wsa-scroll">
      <view class="wsa-card">
        <text class="wsa-card-title">
          {{ $t('inspectionTask.waveformTitle') }} ({{ unitLabel }})
        </text>
        <view
          :key="`wave-${portraitChartKey}`"
          class="wsa-chart-wrap wsa-chart-wrap--tap"
          @tap="handleWaveformTap"
        >
          <app-echart :option="waveChartOption" />
        </view>
        <text v-if="canLandscape" class="wsa-chart-hint">{{
          $t('inspectionTask.waveformTapHint')
        }}</text>
      </view>

      <view class="wsa-card">
        <text class="wsa-card-title">
          {{ $t('inspectionTask.waveformSpectrumTitle') }} ({{ unitLabel }})
        </text>
        <view
          :key="`spectrum-${portraitChartKey}`"
          class="wsa-chart-wrap wsa-chart-wrap--tap"
        >
          <spectrum-chart-panel
            :option="spectrumChartOption"
            :enable-double-tap="canLandscape"
            @double-tap="openLandscape('spectrum')"
          />
        </view>
        <text v-if="canLandscape" class="wsa-chart-hint">{{
          $t('inspectionTask.waveformSpectrumTapHint')
        }}</text>
      </view>
    </scroll-view>

    <chart-landscape-overlay
      v-if="canLandscape"
      :show="!!landscapeMode"
      :title-text="landscapeTitleText"
      :breadcrumb-segments="breadcrumbSegments"
      :chart-option="landscapeChartOption"
      :chart-mode="landscapeMode"
      :enable-chart-tap="!!landscapeMode"
      @close="closeLandscape"
    />
  </view>
  <custom-global-modal />
</template>

<script setup>

import { INSPECTION_TASK_THEME } from '../utils/inspection-task-theme.js';
import { computed, onUnmounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import AppEchart from '@/components/app-echart/app-echart.vue';
import ChartLandscapeOverlay from '../components/chart-landscape-overlay.vue';
import SpectrumChartPanel from '../components/spectrum-chart-panel.vue';
import {
  applyLandscapeSpectrumChartData,
  applyLandscapeWaveformChartData,
  applySpectrumChartData,
  applyWaveformChartData,
  cloneChartOption,
  createLandscapeSpectrumChartOption,
  createLandscapeWaveformChartOption,
  createSpectrumChartOption,
  createWaveformChartOption,
} from '../composables/use-waveform-spectrum-charts.js';
import {
  canUseLandscapeView,
  lockLandscapeOrientation,
  unlockPortraitOrientation,
} from '../utils/waveform-spectrum-orientation.js';
import {
  hasChartData,
  normalizeVibraChartPayload,
  parseBreadcrumbSegments,
  readWaveformPayloadFromStorage,
  unwrapApiData,
  WAVE_STORAGE_KEY,
} from '../utils/waveform-spectrum.js';

const { t } = useI18n();

const canLandscape = canUseLandscapeView();
const DOUBLE_TAP_INTERVAL = 350;

const pageLoading = ref(true);
const landscapeMode = ref('');
const portraitChartKey = ref(0);
const breadcrumbSegments = ref([]);
const unitLabel = ref('m/s²');
const waveformChartData = ref({ categories: [], values: [] });
const spectrumChartData = ref({ categories: [], values: [] });

const waveTemplate = createWaveformChartOption();
const spectrumTemplate = createSpectrumChartOption();
const landscapeWaveformTemplate = createLandscapeWaveformChartOption();
const landscapeSpectrumTemplate = createLandscapeSpectrumChartOption();
const waveChartOption = ref(cloneChartOption(waveTemplate));
const spectrumChartOption = ref(cloneChartOption(spectrumTemplate));
const landscapeWaveformChartOption = ref(
  cloneChartOption(landscapeWaveformTemplate)
);
const landscapeSpectrumChartOption = ref(
  cloneChartOption(landscapeSpectrumTemplate)
);

let lastWaveformTapAt = 0;

const landscapeTitleText = computed(() => {
  if (landscapeMode.value === 'waveform') {
    return `${t('inspectionTask.waveformTitle')} (${unitLabel.value})`;
  }
  if (landscapeMode.value === 'spectrum') {
    return `${t('inspectionTask.waveformSpectrumTitle')} (${unitLabel.value})`;
  }
  return '';
});

const landscapeChartOption = computed(() => {
  if (landscapeMode.value === 'waveform') {
    return landscapeWaveformChartOption.value;
  }
  if (landscapeMode.value === 'spectrum') {
    return landscapeSpectrumChartOption.value;
  }
  return {};
});

function refreshLandscapeCharts() {
  applyLandscapeWaveformChartData(
    landscapeWaveformTemplate,
    waveformChartData.value,
    unitLabel.value
  );
  landscapeWaveformChartOption.value = cloneChartOption(
    landscapeWaveformTemplate
  );

  applyLandscapeSpectrumChartData(
    landscapeSpectrumTemplate,
    spectrumChartData.value,
    unitLabel.value
  );
  landscapeSpectrumChartOption.value = cloneChartOption(
    landscapeSpectrumTemplate
  );
}

function refreshCharts(payload) {
  const chartData = normalizeVibraChartPayload(payload);
  waveformChartData.value = chartData.waveform;
  spectrumChartData.value = chartData.spectrum;
  applyWaveformChartData(waveTemplate, chartData.waveform, unitLabel.value);
  applySpectrumChartData(spectrumTemplate, chartData.spectrum, unitLabel.value);
  waveChartOption.value = cloneChartOption(waveTemplate);
  spectrumChartOption.value = cloneChartOption(spectrumTemplate);
  refreshLandscapeCharts();
}

function notifyLandscapeUnavailable() {
  showNoticeModal({
    title: t('inspectionTask.waveformLandscapeAppOnly'),
    icon: 'none',
  });
}

function openLandscape(mode) {
  if (!canLandscape) {
    notifyLandscapeUnavailable();
    return;
  }
  if (mode === 'waveform' && !waveformChartData.value.values.length) {
    showNoticeModal({
      title: t('inspectionTask.waveformEmptyData'),
      icon: 'none',
    });
    return;
  }
  if (mode === 'spectrum' && !spectrumChartData.value.values.length) {
    showNoticeModal({
      title: t('inspectionTask.waveformEmptyData'),
      icon: 'none',
    });
    return;
  }
  refreshLandscapeCharts();
  lockLandscapeOrientation();
  landscapeMode.value = mode;
  // 横屏锁定向后延迟刷新，确保 overlay 内图表拿到正确尺寸
  setTimeout(() => {
    refreshLandscapeCharts();
  }, 380);
}

function refreshPortraitCharts() {
  applyWaveformChartData(
    waveTemplate,
    waveformChartData.value,
    unitLabel.value
  );
  applySpectrumChartData(
    spectrumTemplate,
    spectrumChartData.value,
    unitLabel.value
  );
  waveChartOption.value = cloneChartOption(waveTemplate);
  spectrumChartOption.value = cloneChartOption(spectrumTemplate);
}

function closeLandscape() {
  landscapeMode.value = '';
  unlockPortraitOrientation();
  // 竖屏恢复后延迟重建图表，避免 canvas 仍沿用横屏尺寸导致溢出变形
  setTimeout(() => {
    portraitChartKey.value += 1;
    refreshPortraitCharts();
  }, 380);
}

function handlePortraitDoubleTap(lastTapAt, mode) {
  const now = Date.now();
  if (now - lastTapAt <= DOUBLE_TAP_INTERVAL) {
    openLandscape(mode);
    return 0;
  }
  return now;
}

function handleWaveformTap() {
  lastWaveformTapAt = handlePortraitDoubleTap(lastWaveformTapAt, 'waveform');
}

async function loadWaveformData(options = {}) {
  pageLoading.value = true;
  try {
    breadcrumbSegments.value = parseBreadcrumbSegments(options);
    if (options.unit) {
      unitLabel.value = decodeURIComponent(options.unit);
    }

    const storageKey = decodeURIComponent(
      options.storageKey || WAVE_STORAGE_KEY
    );
    const cachedPayload = readWaveformPayloadFromStorage(storageKey);
    if (cachedPayload && hasChartData(cachedPayload)) {
      refreshCharts(cachedPayload);
      return;
    }

    const taskItemId = decodeURIComponent(
      options.id || options.taskItemId || ''
    );
    if (!taskItemId) {
      showNoticeModal({
        title: t('inspectionTask.waveformMissingId'),
        icon: 'none',
      });
      setTimeout(() => goBack(), 1200);
      return;
    }

    const res = await API.inspectionTask.getPatrolTaskVibra(taskItemId);
    const payload = unwrapApiData(res);
    if (!hasChartData(payload)) {
      showNoticeModal({
        title: t('inspectionTask.waveformEmptyData'),
        icon: 'none',
      });
    }
    refreshCharts(payload);
  } catch (error) {
    console.error('[波形频谱] 加载失败:', error);
    showNoticeModal({
      title: t('inspectionTask.waveformLoadFailed'),
      icon: 'none',
    });
    setTimeout(() => goBack(), 1200);
  } finally {
    pageLoading.value = false;
  }
}

function goBack() {
  if (landscapeMode.value) {
    closeLandscape();
    return;
  }
  uni.navigateBack({
    fail: () => uni.switchTab({ url: '/pages/home/home' }),
  });
}

onUnmounted(() => {
  if (landscapeMode.value) {
    unlockPortraitOrientation();
  }
});

waveformPageApi.initWaveformPage = loadWaveformData;
</script>

<script>
import { unlockPortraitOrientation } from '../utils/waveform-spectrum-orientation.js';

/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const waveformPageApi = {};

export default {
  onLoad(options) {
    waveformPageApi.initWaveformPage?.(options);
  },
  onUnload() {
    unlockPortraitOrientation();
  },
};
</script>

<style lang="scss" scoped>
.wsa-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(
    180deg,
    rgba($mainColor, 0.06) 0%,
    $uni-bg-color-grey 42%,
    $uni-bg-color-grey 100%
  );
  box-sizing: border-box;
}

.wsa-header {
  flex-shrink: 0;
}

.wsa-breadcrumb-scroll {
  width: 100%;
  white-space: nowrap;
}

.wsa-breadcrumb {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  max-width: 100%;
  padding: 0 8rpx;
  box-sizing: border-box;
}

.wsa-breadcrumb-item {
  font-size: 28rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 40rpx;
  white-space: nowrap;
}

.wsa-breadcrumb-sep {
  margin: 0 8rpx;
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.wsa-loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.wsa-scroll {
  flex: 1;
  min-height: 0;
  height: 0;
  padding: 8rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.wsa-card {
  margin-bottom: 24rpx;
  padding: 28rpx 24rpx 20rpx;
  background-color: $appLightBgColor;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba($mainColor, 0.08);
  box-sizing: border-box;
}

.wsa-card-title {
  display: block;
  margin-bottom: 12rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.wsa-chart-wrap {
  width: 100%;
  height: 440rpx;
  overflow: hidden;
  position: relative;
  box-sizing: border-box;
}

/* 保证 ECharts 画布能接收鼠标移动事件以触发 tooltip */
.wsa-chart-wrap :deep(.app-echart) {
  pointer-events: auto;
}

.wsa-chart-hint {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: $textLighterColor;
  line-height: 32rpx;
  text-align: center;
}
</style>

