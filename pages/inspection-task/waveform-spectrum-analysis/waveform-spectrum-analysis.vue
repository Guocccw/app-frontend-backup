<template>
  <view class="wsa-page">
    <view class="wsa-header">
      <custom-nav-bar
        :title="''"
        :show-back="true"
        bg-color="transparent"
        tint-color="#333333"
        :blur="false"
        title-align="left"
        body-padding-left="16rpx"
        body-padding-right="16rpx"
        @back="goBack"
      >
        <template #center>
          <scroll-view scroll-x class="wsa-breadcrumb-scroll" :show-scrollbar="false">
            <view class="wsa-breadcrumb">
              <template v-for="(segment, index) in breadcrumbSegments" :key="`${segment}-${index}`">
                <text v-if="index > 0" class="wsa-breadcrumb-sep">&gt;</text>
                <text class="wsa-breadcrumb-item">{{ segment }}</text>
              </template>
            </view>
          </scroll-view>
        </template>
      </custom-nav-bar>
    </view>

    <view v-if="pageLoading" class="wsa-loading">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <scroll-view v-else scroll-y class="wsa-scroll">
      <view class="wsa-card">
        <text class="wsa-card-title">
          {{ $t('inspectionTask.waveform.title') }} ({{ unitLabel }})
        </text>
        <view
          class="wsa-chart-wrap wsa-chart-wrap--tap"
          @tap="handleWaveformTap"
        >
          <app-echart :option="waveChartOption" />
        </view>
        <text class="wsa-chart-hint">{{ $t('inspectionTask.waveform.tapHint') }}</text>
      </view>

      <view class="wsa-card">
        <text class="wsa-card-title">
          {{ $t('inspectionTask.waveform.spectrumTitle') }} ({{ unitLabel }})
        </text>
        <view
          class="wsa-chart-wrap wsa-chart-wrap--tap"
          @tap="handleSpectrumTap"
        >
          <app-echart :option="spectrumChartOption" />
        </view>
        <text class="wsa-chart-hint">{{ $t('inspectionTask.waveform.doubleTapHint') }}</text>
      </view>
    </scroll-view>

    <chart-landscape-overlay
      :show="!!landscapeMode"
      :title-text="landscapeTitleText"
      :breadcrumb-segments="breadcrumbSegments"
      :chart-option="landscapeChartOption"
      :toggle-on-chart-tap="landscapeMode === 'waveform'"
      @close="closeLandscape"
    />
  </view>
</template>

<script setup>
import { computed, onUnmounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import AppEchart from '@/components/app-echart/app-echart.vue';
import ChartLandscapeOverlay from '../components/chart-landscape-overlay.vue';
import {
  applyLandscapeSpectrumChartData,
  applyLandscapeWaveformChartData,
  applySpectrumChartData,
  applyWaveformChartData,
  createLandscapeSpectrumChartOption,
  createLandscapeWaveformChartOption,
  createSpectrumChartOption,
  createWaveformChartOption,
} from '../composables/use-waveform-spectrum-charts.js';
import {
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

const DOUBLE_TAP_INTERVAL = 350;

const { t } = useI18n();

const pageLoading = ref(true);
const landscapeMode = ref('');
const breadcrumbSegments = ref([]);
const unitLabel = ref('m/s²');
const waveformChartData = ref({ categories: [], values: [] });
const spectrumChartData = ref({ categories: [], values: [] });

const waveTemplate = createWaveformChartOption();
const spectrumTemplate = createSpectrumChartOption();
const landscapeWaveformTemplate = createLandscapeWaveformChartOption();
const landscapeSpectrumTemplate = createLandscapeSpectrumChartOption();
const waveChartOption = ref(JSON.parse(JSON.stringify(waveTemplate)));
const spectrumChartOption = ref(JSON.parse(JSON.stringify(spectrumTemplate)));
const landscapeWaveformChartOption = ref(JSON.parse(JSON.stringify(landscapeWaveformTemplate)));
const landscapeSpectrumChartOption = ref(JSON.parse(JSON.stringify(landscapeSpectrumTemplate)));

let lastSpectrumTapAt = 0;

const landscapeTitleText = computed(() => {
  if (landscapeMode.value === 'waveform') {
    return `${t('inspectionTask.waveform.title')} (${unitLabel.value})`;
  }
  if (landscapeMode.value === 'spectrum') {
    return `${t('inspectionTask.waveform.spectrumTitle')} (${unitLabel.value})`;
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
  landscapeWaveformChartOption.value = JSON.parse(JSON.stringify(landscapeWaveformTemplate));

  applyLandscapeSpectrumChartData(
    landscapeSpectrumTemplate,
    spectrumChartData.value,
    unitLabel.value
  );
  landscapeSpectrumChartOption.value = JSON.parse(JSON.stringify(landscapeSpectrumTemplate));
}

function refreshCharts(payload) {
  const chartData = normalizeVibraChartPayload(payload);
  waveformChartData.value = chartData.waveform;
  spectrumChartData.value = chartData.spectrum;
  applyWaveformChartData(waveTemplate, chartData.waveform, unitLabel.value);
  applySpectrumChartData(spectrumTemplate, chartData.spectrum, unitLabel.value);
  waveChartOption.value = JSON.parse(JSON.stringify(waveTemplate));
  spectrumChartOption.value = JSON.parse(JSON.stringify(spectrumTemplate));
  refreshLandscapeCharts();
}

function openLandscape(mode) {
  if (mode === 'waveform' && !waveformChartData.value.values.length) {
    uni.showToast({
      title: t('inspectionTask.waveform.emptyData'),
      icon: 'none',
    });
    return;
  }
  if (mode === 'spectrum' && !spectrumChartData.value.values.length) {
    uni.showToast({
      title: t('inspectionTask.waveform.emptyData'),
      icon: 'none',
    });
    return;
  }
  refreshLandscapeCharts();
  lockLandscapeOrientation();
  landscapeMode.value = mode;
}

function closeLandscape() {
  landscapeMode.value = '';
  unlockPortraitOrientation();
}

function handleWaveformTap() {
  if (landscapeMode.value === 'waveform') {
    closeLandscape();
    return;
  }
  openLandscape('waveform');
}

function handleSpectrumTap() {
  const now = Date.now();
  if (now - lastSpectrumTapAt <= DOUBLE_TAP_INTERVAL) {
    lastSpectrumTapAt = 0;
    openLandscape('spectrum');
    return;
  }
  lastSpectrumTapAt = now;
}

async function loadWaveformData(options = {}) {
  pageLoading.value = true;
  try {
    breadcrumbSegments.value = parseBreadcrumbSegments(options);
    if (options.unit) {
      unitLabel.value = decodeURIComponent(options.unit);
    }

    const storageKey = decodeURIComponent(options.storageKey || WAVE_STORAGE_KEY);
    const cachedPayload = readWaveformPayloadFromStorage(storageKey);
    if (cachedPayload && hasChartData(cachedPayload)) {
      refreshCharts(cachedPayload);
      return;
    }

    const taskItemId = decodeURIComponent(options.id || options.taskItemId || '');
    if (!taskItemId) {
      uni.showToast({
        title: t('inspectionTask.waveform.missingId'),
        icon: 'none',
      });
      setTimeout(() => goBack(), 1200);
      return;
    }

    const res = await API.inspectionTask.getPatrolTaskVibra(taskItemId);
    const payload = unwrapApiData(res);
    if (!hasChartData(payload)) {
      uni.showToast({
        title: t('inspectionTask.waveform.emptyData'),
        icon: 'none',
      });
    }
    refreshCharts(payload);
  } catch (error) {
    console.error('[波形频谱] 加载失败:', error);
    uni.showToast({
      title: t('inspectionTask.waveform.loadFailed'),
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
  background: linear-gradient(180deg, #e6f0ff 0%, #f5f7fa 42%, #f5f7fa 100%);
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
  color: #333333;
  line-height: 40rpx;
  white-space: nowrap;
}

.wsa-breadcrumb-sep {
  margin: 0 8rpx;
  font-size: 28rpx;
  color: #666666;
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
  background-color: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(31, 67, 124, 0.08);
  box-sizing: border-box;
}

.wsa-card-title {
  display: block;
  margin-bottom: 12rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  line-height: 42rpx;
}

.wsa-chart-wrap {
  width: 100%;
  height: 420rpx;
}

.wsa-chart-wrap--tap {
  position: relative;
}

.wsa-chart-hint {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: #999999;
  line-height: 32rpx;
  text-align: center;
}
</style>
