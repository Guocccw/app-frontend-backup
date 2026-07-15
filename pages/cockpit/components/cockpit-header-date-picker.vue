<template>
  <view
    class="ck-header-date-picker"
    hover-class="ck-header-date-picker--hover"
    :hover-stay-time="100"
    @tap.stop="openPicker"
  >
    <text class="ck-header-date-picker__txt">{{ displayDate }}</text>
    <u-icon name="arrow-down" size="24rpx" color="#666666" />
  </view>

  <app-date-time-picker
    v-model:show="pickerShow"
    v-model="pickerValue"
    mode="date"
    value-type="timestamp"
    :max-date="Date.now()"
    @confirm="onPickerConfirm"
  />
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { AppDateTimePicker } from '@/components/common/date-picker';
import {
  COCKPIT_DEFAULT_DATE,
  formatCockpitDate,
  parseCockpitDate,
} from '../utils/cockpit-date.js';

const props = defineProps({
  modelValue: {
    type: String,
    default: COCKPIT_DEFAULT_DATE,
  },
});

const emit = defineEmits(['update:modelValue']);

const pickerShow = ref(false);
const pickerValue = ref(parseCockpitDate(props.modelValue) || Date.now());

const displayDate = computed(() => props.modelValue || COCKPIT_DEFAULT_DATE);

watch(
  () => props.modelValue,
  value => {
    const parsed = parseCockpitDate(value);
    if (parsed != null) {
      pickerValue.value = parsed;
    }
  }
);

const openPicker = () => {
  const parsed = parseCockpitDate(props.modelValue);
  pickerValue.value = parsed != null ? parsed : Date.now();
  pickerShow.value = true;
};

const onPickerConfirm = event => {
  const ts = event?.value ?? pickerValue.value;
  const nextDate = formatCockpitDate(ts);
  pickerShow.value = false;
  if (nextDate === props.modelValue) {
    return;
  }
  emit('update:modelValue', nextDate);
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-header-shared.scss';
</style>
