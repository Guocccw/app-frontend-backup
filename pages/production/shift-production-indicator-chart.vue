<template>
  <view class="landscape-page">
    <view class="landscape-header" :style="headerStyle">
      <view
        class="back-button"
        hover-class="back-button--hover"
        :hover-stay-time="100"
        @tap="goBack"
      >
        <uni-icons type="left" size="18" color="#176ff2"></uni-icons>
        <text>{{ t('system.shiftProductionIndicatorBack') }}</text>
      </view>

      <text class="landscape-title">{{ chartData.title }}</text>
      <text class="drag-tip">{{
        t('system.shiftProductionIndicatorDragTip')
      }}</text>
    </view>

    <view class="indicator-meta" :style="metaStyle">
      <text
        >{{ t('system.shiftProductionIndicatorCurrent') }}：{{
          withUnit(chartData.currentValue)
        }}</text
      >
      <text
        >{{ t('system.shiftProductionIndicatorPreviousShift') }}：{{
          withUnit(chartData.previousValue)
        }}</text
      >
      <text
        >{{ t('system.shiftProductionIndicatorBest30') }}：{{
          withUnit(chartData.best30Value)
        }}</text
      >
    </view>

    <view class="chart-area" :style="chartAreaStyle">
      <app-echart
        v-if="chartReady"
        :key="chartMountKey"
        class="landscape-chart"
        :option="chartData.chartOption"
      ></app-echart>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import AppEchart from '@/components/app-echart/app-echart.vue';
// #ifdef APP-HARMONY
import { lockAppScreenOrientation } from '@/utils/harmony-api.js';
// #endif

const { t } = useI18n();
const chartReady = ref(false);
const chartMountKey = ref(0);
const safeInsets = ref({ top: 0, right: 0, bottom: 0, left: 0 });
const chartData = ref({
  title: '',
  currentValue: '--',
  previousValue: '--',
  best30Value: '--',
  unit: '',
  chartOption: {},
});

let stateKey = '';
let layoutTimer = null;
let verifyTimer = null;
let lastLayoutSignature = '';
let stableLayoutCount = 0;
let layoutAttempts = 0;
let remountCount = 0;
let mustWaitForLandscape = false;
// #ifdef APP-PLUS || APP-HARMONY
mustWaitForLandscape = true;
// #endif

const headerStyle = computed(() => ({
  top: `${safeInsets.value.top}px`,
  right: `${safeInsets.value.right}px`,
  left: `${safeInsets.value.left}px`,
}));

const metaStyle = computed(() => ({
  top: `${safeInsets.value.top + 56}px`,
  right: `${safeInsets.value.right + 18}px`,
  left: `${safeInsets.value.left + 18}px`,
}));

const chartAreaStyle = computed(() => ({
  top: `${safeInsets.value.top + 108}px`,
  right: `${safeInsets.value.right + 18}px`,
  bottom: `${safeInsets.value.bottom + 12}px`,
  left: `${safeInsets.value.left + 18}px`,
}));

const refreshSafeInsets = () => {
  try {
    const systemInfo = uni.getSystemInfoSync();
    const safeArea = systemInfo.safeArea || {};
    const nativeInsets = systemInfo.safeAreaInsets || {};
    const windowWidth = Number(systemInfo.windowWidth) || 0;
    const windowHeight = Number(systemInfo.windowHeight) || 0;
    const statusBarHeight = Number(systemInfo.statusBarHeight) || 0;

    const nextInsets = {
      top: Math.max(
        Number(nativeInsets.top) || Number(safeArea.top) || 0,
        statusBarHeight
      ),
      right:
        Number(nativeInsets.right) ||
        (windowWidth && Number(safeArea.right)
          ? Math.max(0, windowWidth - Number(safeArea.right))
          : 0),
      bottom:
        Number(nativeInsets.bottom) ||
        (windowHeight && Number(safeArea.bottom)
          ? Math.max(0, windowHeight - Number(safeArea.bottom))
          : 0),
      left: Number(nativeInsets.left) || Number(safeArea.left) || 0,
    };
    const previousInsets = safeInsets.value;
    if (
      previousInsets.top !== nextInsets.top ||
      previousInsets.right !== nextInsets.right ||
      previousInsets.bottom !== nextInsets.bottom ||
      previousInsets.left !== nextInsets.left
    ) {
      safeInsets.value = nextInsets;
    }

    return {
      width: windowWidth,
      height: windowHeight,
      signature: [
        Math.round(windowWidth),
        Math.round(windowHeight),
        nextInsets.top,
        nextInsets.right,
        nextInsets.bottom,
        nextInsets.left,
      ].join('-'),
    };
  } catch (error) {
    console.warn('[近两班生产指标横屏页] 读取安全区失败:', error);
    return { width: 0, height: 0, signature: '' };
  }
};

const mountChartAfterLayoutStable = () => {
  const layout = refreshSafeInsets();
  const isLandscapeReady =
    !mustWaitForLandscape || layout.width > layout.height;

  if (
    isLandscapeReady &&
    layout.signature &&
    layout.signature === lastLayoutSignature
  ) {
    stableLayoutCount += 1;
  } else {
    stableLayoutCount = 0;
  }
  lastLayoutSignature = layout.signature;
  layoutAttempts += 1;

  if ((isLandscapeReady && stableLayoutCount >= 2) || layoutAttempts >= 30) {
    layoutTimer = setTimeout(() => {
      const mountedLayout = refreshSafeInsets();
      chartMountKey.value += 1;
      chartReady.value = true;

      // 部分老 WebView 会在横屏完成后再修正一次可视区，尺寸变化时重建 canvas。
      verifyTimer = setTimeout(() => {
        const verifiedLayout = refreshSafeInsets();
        if (
          remountCount < 2 &&
          verifiedLayout.signature &&
          verifiedLayout.signature !== mountedLayout.signature
        ) {
          remountCount += 1;
          startStableChartMount();
        }
      }, 500);
    }, 80);
    return;
  }

  layoutTimer = setTimeout(mountChartAfterLayoutStable, 100);
};

const startStableChartMount = () => {
  if (layoutTimer) clearTimeout(layoutTimer);
  if (verifyTimer) clearTimeout(verifyTimer);
  chartReady.value = false;
  lastLayoutSignature = '';
  stableLayoutCount = 0;
  layoutAttempts = 0;
  layoutTimer = setTimeout(mountChartAfterLayoutStable, 80);
};

const lockLandscape = () => {
  // #ifdef APP-PLUS
  try {
    plus.screen.lockOrientation('landscape-primary');
  } catch (error) {
    console.warn('[近两班生产指标横屏页] 横屏锁定失败:', error);
  }
  // #endif
  // #ifdef APP-HARMONY
  lockAppScreenOrientation('landscape-primary');
  // #endif
};

const restorePortrait = () => {
  // #ifdef APP-PLUS
  try {
    plus.screen.unlockOrientation();
    plus.screen.lockOrientation('portrait-primary');
  } catch (error) {
    console.warn('[近两班生产指标横屏页] 竖屏恢复失败:', error);
  }
  // #endif
  // #ifdef APP-HARMONY
  lockAppScreenOrientation('portrait-primary');
  // #endif
};

const withUnit = value => {
  const text =
    value === null || value === undefined || value === ''
      ? '--'
      : String(value);
  return chartData.value.unit ? `${text}（${chartData.value.unit}）` : text;
};

const goBack = () => {
  uni.navigateBack();
};

onLoad(options => {
  stateKey = String(options?.stateKey || '').trim();
  try {
    const stored = stateKey ? uni.getStorageSync(stateKey) : null;
    if (stored && typeof stored === 'object') {
      chartData.value = {
        ...chartData.value,
        ...stored,
      };
    }
  } catch (error) {
    console.error('[近两班生产指标横屏页] 读取图表数据失败:', error);
  }

  refreshSafeInsets();
  lockLandscape();
  // 不再使用固定延时：确认横屏宽高与安全区连续稳定后再初始化 ECharts。
  startStableChartMount();
});

onUnload(() => {
  if (layoutTimer) clearTimeout(layoutTimer);
  if (verifyTimer) clearTimeout(verifyTimer);
  if (stateKey) {
    try {
      uni.removeStorageSync(stateKey);
    } catch (error) {
      console.warn('[近两班生产指标横屏页] 清理图表暂存失败:', error);
    }
  }
  restorePortrait();
});
</script>

<style lang="scss" scoped>
.landscape-page {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  overflow: hidden;
  background: #ffffff;
  color: #263247;
  font-family: 'PingFang SC', sans-serif;
}

.landscape-header {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 56px;
  padding: 0 18px;
  border-bottom: 1px solid #edf1f7;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  background: #ffffff;
}

.back-button {
  flex: 0 0 auto;
  height: 34px;
  padding: 0 13px 0 10px;
  border: 1px solid #d7e7ff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  color: #176ff2;
  font-size: 14px;
  line-height: 34px;
  background: #f2f7ff;
  box-sizing: border-box;
}

.back-button--hover {
  background: #e4efff;
}

.landscape-title {
  flex: 1;
  min-width: 0;
  margin-left: 16px;
  overflow: hidden;
  color: #1f2937;
  font-size: 18px;
  font-weight: 600;
  line-height: 24px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drag-tip {
  flex: 0 0 auto;
  margin-left: 16px;
  color: #8a94a6;
  font-size: 12px;
  line-height: 18px;
}

.indicator-meta {
  position: absolute;
  top: 56px;
  right: 18px;
  left: 18px;
  height: 44px;
  border-bottom: 1px solid #f1f3f7;
  display: flex;
  align-items: center;
  color: #687386;
  font-size: 14px;
  line-height: 20px;
}

.indicator-meta text {
  margin-right: 28px;
  white-space: nowrap;
}

.chart-area {
  position: absolute;
  top: 108px;
  right: 18px;
  bottom: 12px;
  left: 18px;
  overflow: hidden;
}

.landscape-chart {
  width: 100%;
  height: 100%;
}
</style>
