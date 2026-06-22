<template>
  <view v-if="show" class="range-mask" @click="$emit('close')">
    <view class="range-panel" @click.stop>
      <view class="range-panel__header">
        <text class="range-panel__cancel" @click="$emit('close')">{{ $t('energy.energyEnergyPeakAvoidance.e59f6e') }}</text>
        <text class="range-panel__title">{{ $t('energy.energyEnergyElectricityAnalysis.76975a') }}</text>
        <text class="range-panel__confirm" @click="onConfirm">{{ $t('energy.energyEnergyRunningReport.b8086e') }}</text>
      </view>

      <view class="range-grid">
        <view
          v-for="option in rangeOptions"
          :key="option.key"
          class="range-option"
          :class="{ 'range-option--active': pendingKey === option.key }"
          @click="selectOption(option.key)"
        >
          <text>{{ option.label }}</text>
        </view>
      </view>

      <view v-if="pendingKey === 'custom'" class="custom-range">
        <picker mode="date" :value="localStart" @change="onStartChange">
          <view class="custom-date-row">
            <text>{{ $t('energy.energyEnergyRunningReport.61d552') }}</text>
            <text>{{ localStart }}</text>
          </view>
        </picker>
        <picker mode="date" :value="localEnd" @change="onEndChange">
          <view class="custom-date-row">
            <text>{{ $t('energy.energyEnergyRunningReport.cf4762') }}</text>
            <text>{{ localEnd }}</text>
          </view>
        </picker>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { createRangeByKey, formatDateInput, parseDateInput } from '../utils/energy-running-report.js';

const { t } = useI18n();

const props = defineProps({
  show: { type: Boolean, default: false },
  currentRangeKey: { type: String, default: 'month' },
  currentStart: { type: String, default: '' },
  currentEnd: { type: String, default: '' }
});

const emit = defineEmits(['close', 'confirm']);

const rangeOptions = [
  { key: 'today', label: t('energy.energyEnergyElectricityAnalysis.a65f1f') },
  { key: 'yesterday', label: t('energy.energyEnergyElectricityAnalysis.67da23') },
  { key: 'last7', label: t('energy.rangeLast7Spaced') },
  { key: 'last30', label: t('energy.rangeLast30Spaced') },
  { key: 'month', label: t('energy.energyEnergyCompareDetail.6dd637') },
  { key: 'lastMonth', label: t('energy.energyEnergyClass.0d28d4') },
  { key: 'custom', label: t('energy.energyEnergyElectricityAnalysis.c65a8e') }
];

const pendingKey = ref(props.currentRangeKey);
const localStart = ref(props.currentStart);
const localEnd = ref(props.currentEnd);

// 当面板打开时同步外部状态
watch(() => props.show, (val) => {
  if (val) {
    pendingKey.value = props.currentRangeKey;
    localStart.value = props.currentStart;
    localEnd.value = props.currentEnd;
  }
});

const selectOption = (key) => {
  pendingKey.value = key;
  if (key !== 'custom') {
    const range = createRangeByKey(key);
    localStart.value = formatDateInput(range.start);
    localEnd.value = formatDateInput(range.end);
  }
};

const onStartChange = (e) => {
  localStart.value = e.detail.value;
  pendingKey.value = 'custom';
};

const onEndChange = (e) => {
  localEnd.value = e.detail.value;
  pendingKey.value = 'custom';
};

const onConfirm = () => {
  if (pendingKey.value === 'custom') {
    const start = parseDateInput(localStart.value);
    const end = parseDateInput(localEnd.value, true);
    if (start.getTime() > end.getTime()) {
      uni.showToast({ title: t('energy.energyEnergyRunningReport.e9e712'), icon: 'none' });
      return;
    }
    emit('confirm', { rangeKey: 'custom', start, end });
  } else {
    const range = createRangeByKey(pendingKey.value);
    emit('confirm', { rangeKey: pendingKey.value, start: range.start, end: range.end });
  }
};
</script>

<style scoped lang="scss">
.range-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 99;
  background: rgba(0, 0, 0, 0.42);
  display: flex;
  align-items: flex-end;
}

.range-panel {
  width: 100%;
  padding: 0 24rpx calc(28rpx + env(safe-area-inset-bottom));
  border-radius: 24rpx 24rpx 0 0;
  background: #ffffff;
  box-sizing: border-box;
}

.range-panel__header {
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.range-panel__title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
}

.range-panel__cancel,
.range-panel__confirm {
  min-width: 96rpx;
  font-size: 28rpx;
  line-height: 40rpx;
}

.range-panel__cancel {
  color: #777777;
}

.range-panel__confirm {
  color: #1677ff;
  text-align: right;
}

.range-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.range-option {
  height: 72rpx;
  border-radius: 12rpx;
  background: #f5f7fa;
  color: #333333;
  font-size: 26rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.range-option--active {
  background: #e8f3ff;
  color: #1677ff;
  font-weight: 600;
}

.custom-range {
  margin-top: 24rpx;
  border-radius: 12rpx;
  overflow: hidden;
  border: 1rpx solid #edf1f7;
}

.custom-date-row {
  height: 84rpx;
  padding: 0 28rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 28rpx;
  color: #333333;
  border-bottom: 1rpx solid #edf1f7;
  box-sizing: border-box;
}

.custom-range picker:last-child .custom-date-row {
  border-bottom: 0;
}
</style>
