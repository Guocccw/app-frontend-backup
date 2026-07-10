<template>
  <view
    class="ck-env-date-filter"
    hover-class="ck-env-date-filter--hover"
    :hover-stay-time="100"
    @tap.stop="openPicker"
  >
    <text class="ck-env-date-filter__txt">{{ displayDate }}</text>
    <u-icon name="arrow-down" size="24rpx" color="#666666" />
  </view>

  <u-datetime-picker
    :show="pickerShow"
    v-model="pickerValue"
    mode="date"
    @confirm="onPickerConfirm"
    @cancel="pickerShow = false"
    @close="pickerShow = false"
  />
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import {
  ENVIRONMENTAL_DEFAULT_DATE,
  formatEnvironmentalDate,
  parseEnvironmentalDate,
} from '../utils/cockpit-environmental-mock.js';

const props = defineProps({
  modelValue: {
    type: String,
    default: ENVIRONMENTAL_DEFAULT_DATE,
  },
});

const emit = defineEmits(['update:modelValue', 'change']);

const pickerShow = ref(false);
const pickerValue = ref(
  parseEnvironmentalDate(props.modelValue) || Date.now()
);

const displayDate = computed(
  () => props.modelValue || ENVIRONMENTAL_DEFAULT_DATE
);

watch(
  () => props.modelValue,
  value => {
    const parsed = parseEnvironmentalDate(value);
    if (parsed != null) {
      pickerValue.value = parsed;
    }
  }
);

const openPicker = () => {
  const parsed = parseEnvironmentalDate(props.modelValue);
  pickerValue.value = parsed != null ? parsed : Date.now();
  pickerShow.value = true;
};

const onPickerConfirm = event => {
  const ts = event?.value ?? pickerValue.value;
  const nextDate = formatEnvironmentalDate(ts);
  pickerShow.value = false;
  if (nextDate === props.modelValue) {
    return;
  }
  emit('update:modelValue', nextDate);
  emit('change', nextDate);
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-environmental-shared.scss';
</style>
