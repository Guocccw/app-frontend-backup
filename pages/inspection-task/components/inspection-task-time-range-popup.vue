<template>
  <u-popup
    :show="show"
    mode="bottom"
    round="16"
    :z-index="10080"
    :close-on-click-overlay="false"
    @close="$emit('close')"
  >
    <view class="it-time-range">
      <view class="it-time-range-head">
        <text class="it-time-range-title">{{ $t('inspectionTask.selectPatrolTime') }}</text>
        <view class="it-time-range-close" @click="$emit('close')">
          <u-icon name="close" size="40rpx" :color="INSPECTION_TASK_THEME.iconSub" />
        </view>
      </view>

      <view class="it-time-range-body">
        <scroll-view scroll-y class="it-time-range-side">
          <view
            v-for="item in presetOptions"
            :key="item.key"
            class="it-time-range-side-item"
            :class="{ 'it-time-range-side-item--active': activePreset === item.key }"
            hover-class="it-time-range-side-item--hover"
            :hover-stay-time="100"
            @click="onPresetChange(item.key)"
          >
            <text class="it-time-range-side-txt">{{ item.label }}</text>
          </view>
        </scroll-view>

        <view v-if="activePreset === 'custom'" class="it-time-range-panel">
          <view
            class="it-time-range-row"
            hover-class="it-time-range-row--hover"
            :hover-stay-time="100"
            @click="openDatePicker(0)"
          >
            <text class="it-time-range-row-label">{{ $t('inspectionTask.startTime') }}</text>
            <view class="it-time-range-row-value">
              <text class="it-time-range-row-text">{{ startDateText }}</text>
              <u-icon name="arrow-right" size="28rpx" :color="INSPECTION_TASK_THEME.iconMuted" />
            </view>
          </view>
          <view
            class="it-time-range-row"
            hover-class="it-time-range-row--hover"
            :hover-stay-time="100"
            @click="openDatePicker(1)"
          >
            <text class="it-time-range-row-label">{{ $t('inspectionTask.endTime') }}</text>
            <view class="it-time-range-row-value">
              <text class="it-time-range-row-text">{{ endDateText }}</text>
              <u-icon name="arrow-right" size="28rpx" :color="INSPECTION_TASK_THEME.iconMuted" />
            </view>
          </view>
        </view>
        <view v-else class="it-time-range-panel it-time-range-panel--empty" />
      </view>

      <view class="it-time-range-footer">
        <view
          class="it-time-range-btn it-time-range-btn--ghost"
          hover-class="it-time-range-btn--hover"
          :hover-stay-time="100"
          @click="$emit('close')"
        >
          <text class="it-time-range-btn-txt">{{ $t('common.cancel') }}</text>
        </view>
        <view
          class="it-time-range-btn it-time-range-btn--primary"
          hover-class="it-time-range-btn--hover"
          :hover-stay-time="100"
          @click="handleConfirm"
        >
          <text class="it-time-range-btn-txt it-time-range-btn-txt--primary">
            {{ $t('common.confirm') }}
          </text>
        </view>
      </view>
    </view>

    <u-datetime-picker
      :show="datePickerShow"
      v-model="datePickerValue"
      mode="date"
      @confirm="onDateConfirm"
      @cancel="datePickerShow = false"
      @close="datePickerShow = false"
    />
  </u-popup>
</template>

<script setup>
import { INSPECTION_TASK_THEME } from '../utils/inspection-task-theme.js';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  createDefaultDoneFilterRange,
  detectPatrolTimePreset,
  formatPatrolFilterDate,
  getPatrolTimePresetRange,
  normalizePatrolCustomDateRange,
  PATROL_TIME_PRESET_KEYS,
} from '../utils/inspection-task-list.js';

const props = defineProps({
  show: { type: Boolean, default: false },
  dateRange: { type: Array, default: () => [] },
});

const emit = defineEmits(['close', 'confirm']);

const { t } = useI18n();

const activePreset = ref('custom');
const draftDateRange = ref(createDefaultDoneFilterRange());
const datePickerShow = ref(false);
const datePickerValue = ref(Date.now());
const datePickerIndex = ref(0);

const presetLabelMap = {
  custom: 'inspectionTask.timePresetCustom',
  today: 'inspectionTask.timePresetToday',
  yesterday: 'inspectionTask.timePresetYesterday',
  last3days: 'inspectionTask.timePresetLast3Days',
  last7days: 'inspectionTask.timePresetLast7Days',
  last30days: 'inspectionTask.timePresetLast30Days',
};

const presetOptions = computed(() =>
  PATROL_TIME_PRESET_KEYS.map(key => ({
    key,
    label: t(presetLabelMap[key]),
  }))
);

const startDateText = computed(() => formatPatrolFilterDate(draftDateRange.value[0]));
const endDateText = computed(() => formatPatrolFilterDate(draftDateRange.value[1]));

watch(
  () => props.show,
  visible => {
    if (!visible) return;
    const range =
      props.dateRange?.length === 2
        ? [...props.dateRange]
        : createDefaultDoneFilterRange();
    draftDateRange.value = range;
    activePreset.value = detectPatrolTimePreset(range);
  }
);

function onPresetChange(key) {
  activePreset.value = key;
  if (key !== 'custom') {
    draftDateRange.value = getPatrolTimePresetRange(key);
  }
}

function openDatePicker(index) {
  datePickerIndex.value = index;
  datePickerValue.value = draftDateRange.value[index] || Date.now();
  datePickerShow.value = true;
}

function onDateConfirm(event) {
  const ts = Number(event?.value ?? datePickerValue.value);
  if (!Number.isFinite(ts)) {
    datePickerShow.value = false;
    return;
  }
  activePreset.value = 'custom';
  const nextRange = [...draftDateRange.value];
  nextRange[datePickerIndex.value] = ts;
  draftDateRange.value = normalizePatrolCustomDateRange(nextRange[0], nextRange[1]);
  datePickerShow.value = false;
}

function handleConfirm() {
  let range = [...draftDateRange.value];
  if (activePreset.value === 'custom') {
    range = normalizePatrolCustomDateRange(range[0], range[1]);
  } else {
    range = getPatrolTimePresetRange(activePreset.value);
  }

  if (range[0] > 0 && range[1] > 0 && range[1] <= range[0]) {
    uni.showToast({
      title: t('inspectionTask.endTimeMustAfterStart'),
      icon: 'none',
    });
    return;
  }

  emit('confirm', {
    dateRange: range,
    presetKey: activePreset.value,
  });
}
</script>

<style lang="scss" scoped>
.it-time-range {
  min-height: 68vh;
  display: flex;
  flex-direction: column;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.it-time-range-head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 96rpx;
  border-bottom: 1rpx solid $uni-bg-color-hover;
}

.it-time-range-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.it-time-range-close {
  position: absolute;
  right: 24rpx;
  top: 50%;
  transform: translateY(-50%);
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.it-time-range-body {
  flex: 1;
  display: flex;
  flex-direction: row;
  min-height: 52vh;
}

.it-time-range-side {
  width: 220rpx;
  flex-shrink: 0;
  background-color: $uni-bg-color-grey;
  height: 100%;
}

.it-time-range-side-item {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 88rpx;
  padding: 0 16rpx;
  box-sizing: border-box;
}

.it-time-range-side-item--active {
  background-color: $appLightBgColor;
}

.it-time-range-side-txt {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
  text-align: center;
}

.it-time-range-side-item--active .it-time-range-side-txt {
  color: $mainColor;
  font-weight: 500;
}

.it-time-range-panel {
  flex: 1;
  min-width: 0;
  background-color: $appLightBgColor;
}

.it-time-range-panel--empty {
  min-height: 100%;
}

.it-time-range-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  min-height: 112rpx;
  padding: 0 32rpx;
  border-bottom: 1rpx solid $uni-bg-color-hover;
  box-sizing: border-box;
}

.it-time-range-row-label {
  flex-shrink: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.it-time-range-row-value {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}

.it-time-range-row-text {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.it-time-range-footer {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24rpx;
  padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid $uni-bg-color-hover;
  box-sizing: border-box;
}

.it-time-range-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.it-time-range-btn--ghost {
  background-color: $appLightBgColor;
  border: 1rpx solid $borderLightColor;
}

.it-time-range-btn--primary {
  background: linear-gradient(280deg, $mainColor 1.47%, lighten($mainColor, 12%) 89.84%);
}

.it-time-range-btn-txt {
  font-size: 30rpx;
  color: $textColor;
  line-height: 42rpx;
}

.it-time-range-btn-txt--primary {
  color: $appLightBgColor;
  font-weight: 500;
}

.it-time-range-side-item--hover,
.it-time-range-row--hover,
.it-time-range-btn--hover {
  opacity: 0.88;
}
</style>
