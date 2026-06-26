<template>
  <view class="imc-page">
    <custom-nav-bar
      :title="pageTitle"
      :show-back="true"
      :bg-color="INSPECTION_TASK_THEME.navBg"
      :tint-color="INSPECTION_TASK_THEME.navTint"
      :blur="false"
      @back="goBack"
    />

    <view class="imc-body">
      <view class="imc-card">
        <text class="imc-item-name">{{ itemTitle }}</text>
        <text v-if="itemGuide" class="imc-item-guide">
          {{ $t('inspectionTask.detail.itemGuide') }}：{{ itemGuide }}
        </text>
      </view>

      <view class="imc-card">
        <text class="imc-value-label">{{ valueLabel }}</text>
        <text class="imc-value-text">{{ displayValue }}</text>
      </view>

      <view class="imc-actions">
        <view
          class="imc-btn imc-btn--primary"
          hover-class="imc-btn--hover"
          @click="handleMainCapture"
        >
          <text class="imc-btn-txt">{{ mainActionText }}</text>
        </view>
        <view
          v-if="showSecondaryAction"
          class="imc-btn imc-btn--ghost"
          hover-class="imc-btn--hover"
          @click="handleSecondaryCapture"
        >
          <text class="imc-btn-txt imc-btn-txt--ghost">{{
            secondaryActionText
          }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { INSPECTION_TASK_THEME } from '../../utils/inspection-task-theme.js';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  applyMeasureValue,
  applyVibrationMeasureResult,
  readBluetoothTemperature,
  readThermalTemperature,
  readVibrationValue,
} from '../utils/inspection-measure.js';
import {
  getItemTitle,
  hasValue,
  isTemperatureItem,
  isVibrationItem,
} from '../utils/inspection-patrol-executor.js';

const MEASURE_CONTEXT_KEY = 'inspectionMeasureContext';
const MEASURE_RESULT_KEY = 'inspectionMeasureResult';

const { t } = useI18n();

const context = ref({});
const draftItem = ref({});
const draftEquipment = ref({});
const isS60 = ref(false);

const pageTitle = computed(() => {
  if (isTemperatureItem(draftItem.value)) {
    return t('inspectionTask.measureCapture.tempTitle');
  }
  if (isVibrationItem(draftItem.value)) {
    return t('inspectionTask.measureCapture.vibrationTitle');
  }
  return t('inspectionTask.measureCapture.title');
});

const itemTitle = computed(() => getItemTitle(draftItem.value));
const itemGuide = computed(
  () => draftItem.value?.guide || draftItem.value?.patrolItem?.guide || ''
);
const valueLabel = computed(() =>
  t('inspectionTask.measureCapture.currentValue')
);
const displayValue = computed(() =>
  hasValue(draftItem.value?.patrolValue)
    ? String(draftItem.value.patrolValue)
    : t('inspectionTask.measureCapture.emptyValue')
);

const mainActionText = computed(() => {
  if (isTemperatureItem(draftItem.value)) {
    return t('inspectionTask.measureCapture.bluetoothAction');
  }
  if (isVibrationItem(draftItem.value)) {
    return t('inspectionTask.measureCapture.vibrationAction');
  }
  return t('inspectionTask.measureCapture.captureAction');
});

const secondaryActionText = computed(() => {
  if (isTemperatureItem(draftItem.value)) {
    return t('inspectionTask.measureCapture.thermalAction');
  }
  if (isVibrationItem(draftItem.value)) {
    return t('inspectionTask.measureCapture.waveformAction');
  }
  return '';
});

const showSecondaryAction = computed(() => {
  if (isTemperatureItem(draftItem.value)) return isS60.value;
  return isVibrationItem(draftItem.value);
});

function getMeasureMessages() {
  return {
    bluetoothUnavailable: t('inspectionTask.measureBluetoothUnavailable'),
    thermalUnavailable: t('inspectionTask.measureThermalUnavailable'),
    vibrationUnavailable: t('inspectionTask.measureVibrationUnavailable'),
  };
}

function finishWithResult(result = {}) {
  try {
    uni.setStorageSync(MEASURE_RESULT_KEY, result);
  } catch (error) {
    console.warn('[测温测振] 结果缓存失败:', error);
  }
  if (typeof getOpenerEventChannel === 'function') {
    const eventChannel = getOpenerEventChannel();
    eventChannel?.emit?.('measureResult', result);
  }
  uni.navigateBack();
}

async function handleMainCapture() {
  const item = { ...draftItem.value };
  const equipment = draftEquipment.value || {};
  const messages = getMeasureMessages();
  uni.showLoading({ title: t('common.loading'), mask: true });
  try {
    if (isTemperatureItem(item)) {
      const value = await readBluetoothTemperature(item, equipment);
      if (!applyMeasureValue(item, value, messages.bluetoothUnavailable))
        return;
      finishWithResult({ item });
      return;
    }
    if (isVibrationItem(item)) {
      const result = await readVibrationValue(item, equipment);
      if (
        !applyVibrationMeasureResult(
          item,
          result,
          messages.vibrationUnavailable
        )
      ) {
        return;
      }
      finishWithResult({ item, openWaveform: false });
    }
  } finally {
    uni.hideLoading();
  }
}

async function handleSecondaryCapture() {
  const item = { ...draftItem.value };
  const equipment = draftEquipment.value || {};
  const messages = getMeasureMessages();
  uni.showLoading({ title: t('common.loading'), mask: true });
  try {
    if (isTemperatureItem(item)) {
      const value = await readThermalTemperature(item, equipment);
      if (!applyMeasureValue(item, value, messages.thermalUnavailable)) return;
      finishWithResult({ item });
      return;
    }
    if (isVibrationItem(item)) {
      if (!item.vibra) {
        const result = await readVibrationValue(item, equipment);
        if (
          !applyVibrationMeasureResult(
            item,
            result,
            messages.vibrationUnavailable
          )
        ) {
          return;
        }
        finishWithResult({ item, openWaveform: false });
        return;
      }
      finishWithResult({ item, openWaveform: true });
    }
  } finally {
    uni.hideLoading();
  }
}

function goBack() {
  uni.navigateBack();
}

measureCaptureApi.initPage = options => {
  const storageKey = decodeURIComponent(
    options.storageKey || MEASURE_CONTEXT_KEY
  );
  let payload = null;
  try {
    payload = uni.getStorageSync(storageKey);
    uni.removeStorageSync(storageKey);
  } catch (error) {
    payload = null;
  }
  if (!payload?.item) {
    uni.showToast({
      title: t('inspectionTask.measureCapture.loadFailed'),
      icon: 'none',
    });
    setTimeout(() => goBack(), 800);
    return;
  }
  context.value = payload;
  draftItem.value = { ...payload.item };
  draftEquipment.value = payload.equipment || {};
  isS60.value = !!payload.isS60;
};
</script>

<script>
const measureCaptureApi = {};

export default {
  onLoad(options) {
    measureCaptureApi.initPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
.imc-page {
  min-height: 100vh;
  background-color: $appBgColor;
}

.imc-body {
  padding: 24rpx;
  box-sizing: border-box;
}

.imc-card {
  margin-bottom: 24rpx;
  padding: 28rpx 24rpx;
  background-color: $appLightBgColor;
  border-radius: 16rpx;
  box-sizing: border-box;
}

.imc-item-name {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.imc-item-guide {
  display: block;
  margin-top: 12rpx;
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.imc-value-label {
  display: block;
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.imc-value-text {
  display: block;
  margin-top: 12rpx;
  font-size: 40rpx;
  font-weight: 600;
  color: $mainColor;
  line-height: 56rpx;
}

.imc-actions {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  margin-top: 12rpx;
}

.imc-btn {
  height: 88rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.imc-btn--primary {
  background: linear-gradient(
    280deg,
    $mainColor 1.47%,
    lighten($mainColor, 12%) 89.84%
  );
}

.imc-btn--ghost {
  background-color: $appLightBgColor;
  border: 1rpx solid rgba($mainColor, 0.1);
}

.imc-btn-txt {
  font-size: 30rpx;
  color: $appLightBgColor;
  font-weight: 500;
}

.imc-btn-txt--ghost {
  color: $mainColor;
}

.imc-btn--hover {
  opacity: 0.88;
}
</style>

