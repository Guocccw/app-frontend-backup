<template>
  <u-popup :show="show" mode="bottom" round="16" @close="emit('close')">
    <view class="span-popup">
      <view class="span-popup__head">
        <text class="span-popup__title">{{
          $t('statAnalysis.taskStatSelectTime')
        }}</text>
        <u-icon
          name="close"
          size="36rpx"
          :color="STAT_ANALYSIS_THEME.iconSub"
          @click="emit('close')"
        />
      </view>

      <view class="span-tabs">
        <view
          v-for="item in spanOptions"
          :key="item.id"
          class="span-tab"
          :class="{ 'span-tab--active': localSpanId === item.id }"
          @click="localSpanId = item.id"
        >
          <text class="span-tab__text">{{ item.label }}</text>
        </view>
      </view>

      <view class="picker-wrap">
        <picker-view
          class="picker-view"
          indicator-style="height: 88rpx;"
          :value="pickerValue"
          @change="onPickerChange"
        >
          <picker-view-column>
            <view v-for="year in years" :key="year" class="picker-item">{{
              year
            }}</view>
          </picker-view-column>
          <picker-view-column v-if="localSpanId !== 'YEAR'">
            <view v-for="month in months" :key="month" class="picker-item">{{
              month
            }}</view>
          </picker-view-column>
          <picker-view-column v-if="localSpanId === 'DAY'">
            <view v-for="day in days" :key="day" class="picker-item">{{
              day
            }}</view>
          </picker-view-column>
        </picker-view>
      </view>

      <view class="span-popup__actions">
        <view class="span-btn span-btn--ghost" @click="emit('close')">{{
          $t('common.cancel')
        }}</view>
        <view class="span-btn span-btn--primary" @click="onConfirm">{{
          $t('common.confirm')
        }}</view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { STAT_ANALYSIS_THEME } from '../utils/stat-analysis-theme.js';
import { computed, ref, watch } from 'vue';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  currentDate: {
    type: Number,
    default: () => Date.now(),
  },
  curSpanId: {
    type: String,
    default: 'MONTH',
  },
  spanOptions: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['close', 'confirm']);

const localSpanId = ref(props.curSpanId);
const pickerValue = ref([0, 0, 0]);

const years = computed(() => {
  const currentYear = new Date().getFullYear();
  return Array.from({ length: 11 }, (_, index) => currentYear - 5 + index);
});

const months = computed(() =>
  Array.from({ length: 12 }, (_, index) => index + 1)
);

const days = computed(() => {
  const year = years.value[pickerValue.value[0]] || new Date().getFullYear();
  const month = months.value[pickerValue.value[1]] || 1;
  const total = new Date(year, month, 0).getDate();
  return Array.from({ length: total }, (_, index) => index + 1);
});

function syncPickerFromDate() {
  const date = new Date(props.currentDate || Date.now());
  const yearIndex = Math.max(years.value.indexOf(date.getFullYear()), 0);
  const monthIndex = date.getMonth();
  const dayIndex = date.getDate() - 1;
  pickerValue.value = [yearIndex, monthIndex, dayIndex];
  localSpanId.value = props.curSpanId || 'MONTH';
}

function onPickerChange(event) {
  pickerValue.value = event.detail.value;
}

function onConfirm() {
  const year = years.value[pickerValue.value[0]] || new Date().getFullYear();
  const month = (months.value[pickerValue.value[1]] || 1) - 1;
  const day =
    localSpanId.value === 'DAY' ? days.value[pickerValue.value[2]] || 1 : 1;
  emit('confirm', {
    curSpan: { id: localSpanId.value },
    currentDate: new Date(year, month, day).getTime(),
  });
}

watch(
  () => [props.show, props.currentDate, props.curSpanId],
  () => {
    if (props.show) {
      syncPickerFromDate();
    }
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped>
.span-popup {
  padding: 28rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
  background: $appLightBgColor;
}

.span-popup__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.span-popup__title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
}

.span-tabs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.span-tab {
  flex: 1;
  height: 64rpx;
  border-radius: 999rpx;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
}

.span-tab--active {
  background: #edf4ff;
}

.span-tab__text {
  font-size: 26rpx;
  color: $selectColor;
}

.span-tab--active .span-tab__text {
  color: $mainColor;
  font-weight: 600;
}

.picker-wrap {
  height: 360rpx;
}

.picker-view {
  width: 100%;
  height: 360rpx;
}

.picker-item {
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  font-size: 30rpx;
  color: $textColor;
}

.span-popup__actions {
  display: flex;
  gap: 20rpx;
  margin-top: 24rpx;
}

.span-btn {
  flex: 1;
  height: 80rpx;
  border-radius: 999rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
}

.span-btn--ghost {
  background: #f5f7fa;
  color: $selectColor;
}

.span-btn--primary {
  background: $mainColor;
  color: $appLightBgColor;
}
</style>

