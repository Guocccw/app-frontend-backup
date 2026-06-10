<template>
  <view v-if="show" class="period-mask" @click="cancel">
    <view class="period-panel" @click.stop>
      <view class="period-header">
        <text class="period-action muted" @click="cancel">{{ $t('common.cancel') }}</text>
        <text class="period-title">{{ $t('energy.selectTime') }}</text>
        <text class="period-action" @click="confirm">{{ $t('common.confirm') }}</text>
      </view>

      <view class="period-switch">
        <view class="period-switch__item" :class="{ active: pendingGran === 'MONTH' }" @click="changeGran('MONTH')">
          {{ $t('energy.byMonth') }}
        </view>
        <view class="period-switch__item" :class="{ active: pendingGran === 'YEAR' }" @click="changeGran('YEAR')">
          {{ $t('energy.byYear') }}
        </view>
      </view>

      <picker-view class="period-picker" :value="pickerValue" @change="onPickerChange">
        <picker-view-column>
          <view v-for="year in years" :key="year" class="picker-item">{{ year }}{{ $t('energy.yearUnit') }}</view>
        </picker-view-column>
        <picker-view-column v-if="pendingGran === 'MONTH'">
          <view v-for="month in months" :key="month" class="picker-item">{{ month }}{{ $t('energy.monthUnit') }}</view>
        </picker-view-column>
      </picker-view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  gran: {
    type: String,
    default: 'MONTH',
  },
  value: {
    type: [Number, Date],
    default: () => new Date(),
  },
});

const emit = defineEmits(['update:show', 'confirm', 'cancel']);

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 10 }, (_, index) => currentYear - index);
const months = Array.from({ length: 12 }, (_, index) => index + 1);

const pendingGran = ref('MONTH');
const pendingDate = ref(new Date());
const pickerValue = ref([0, 0]);

const normalizedDate = computed(() => {
  const date = props.value instanceof Date ? props.value : new Date(Number(props.value));
  return Number.isNaN(date.getTime()) ? new Date() : date;
});

function syncState() {
  pendingGran.value = props.gran === 'YEAR' ? 'YEAR' : 'MONTH';
  pendingDate.value = new Date(normalizedDate.value);
  const yearIndex = Math.max(0, years.findIndex(year => year === pendingDate.value.getFullYear()));
  const monthIndex = Math.max(0, pendingDate.value.getMonth());
  pickerValue.value = pendingGran.value === 'YEAR' ? [yearIndex] : [yearIndex, monthIndex];
}

watch(
  () => props.show,
  value => {
    if (value) syncState();
  }
);

watch(
  () => [props.gran, props.value],
  () => {
    if (props.show) syncState();
  }
);

function changeGran(gran) {
  pendingGran.value = gran;
  pickerValue.value = gran === 'YEAR' ? [pickerValue.value[0] || 0] : [pickerValue.value[0] || 0, pickerValue.value[1] || 0];
}

function onPickerChange(event) {
  pickerValue.value = event.detail.value || [];
}

function buildDate() {
  const year = years[pickerValue.value[0] || 0] || currentYear;
  const month = pendingGran.value === 'YEAR' ? 0 : (pickerValue.value[1] || 0);
  return new Date(year, month, 1, 0, 0, 0, 0);
}

function cancel() {
  emit('update:show', false);
  emit('cancel');
}

function confirm() {
  emit('confirm', {
    gran: pendingGran.value,
    date: buildDate(),
  });
  emit('update:show', false);
}
</script>

<style scoped lang="scss">
.period-mask {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(0, 0, 0, 0.42);
  display: flex;
  align-items: flex-end;
}

.period-panel {
  width: 100%;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  border-radius: 24rpx 24rpx 0 0;
  background: #ffffff;
  box-sizing: border-box;
}

.period-header {
  height: 96rpx;
  padding: 0 32rpx;
  display: grid;
  grid-template-columns: 120rpx 1fr 120rpx;
  align-items: center;
  box-sizing: border-box;
}

.period-title {
  color: #222222;
  font-size: 30rpx;
  font-weight: 600;
  text-align: center;
}

.period-action {
  color: #1677ff;
  font-size: 28rpx;
  text-align: right;
}

.period-action.muted {
  color: #888888;
  text-align: left;
}

.period-switch {
  width: 224rpx;
  height: 58rpx;
  margin: 0 auto 20rpx;
  padding: 4rpx;
  border: 1rpx solid #d9e8ff;
  border-radius: 8rpx;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  box-sizing: border-box;
}

.period-switch__item {
  border-radius: 6rpx;
  color: #1677ff;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.period-switch__item.active {
  background: #1677ff;
  color: #ffffff;
}

.period-picker {
  width: 100%;
  height: 320rpx;
}

.picker-item {
  height: 72rpx;
  line-height: 72rpx;
  color: #333333;
  font-size: 28rpx;
  text-align: center;
}
</style>
