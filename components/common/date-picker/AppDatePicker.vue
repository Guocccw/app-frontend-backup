<template>
  <u-picker
    ref="pickerRef"
    :key="pickerKey"
    :show="show"
    :title="resolvedTitle"
    :columns="displayColumns"
    :default-index="pickerState.defaultIndex"
    :immediate-change="true"
    :item-height="itemHeight"
    :visible-item-count="visibleItemCount"
    key-name="label"
    @change="onChange"
    @confirm="onConfirm"
    @cancel="onCancel"
  >
    <template #toolbar-bottom>
      <slot name="toolbar-bottom" />
    </template>
  </u-picker>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  buildDatePickerState,
  clampDate,
  createDatePayload,
  DATE_PICKER_TYPES,
  DATE_PICKER_VALUE_TYPES,
  parseDatePickerValue,
} from './date-picker.js';

const props = defineProps({
  show: { type: Boolean, default: false },
  modelValue: { type: [String, Number, Date], default: null },
  value: { type: [String, Number, Date], default: null },
  valueType: {
    type: String,
    default: 'timestamp',
    validator: value => DATE_PICKER_VALUE_TYPES.includes(value),
  },
  type: {
    type: String,
    default: 'day',
    validator: value => DATE_PICKER_TYPES.includes(value),
  },
  title: { type: String, default: '' },
  format: { type: String, default: '' },
  minDate: { type: [String, Number, Date], default: '' },
  maxDate: { type: [String, Number, Date], default: '' },
  pastYears: { type: Number, default: 9 },
  futureYears: { type: Number, default: 0 },
  yearOrder: {
    type: String,
    default: 'desc',
    validator: value => ['asc', 'desc'].includes(value),
  },
  itemHeight: { type: [Number, String], default: 44 },
  visibleItemCount: { type: [Number, String], default: 5 },
});

const emit = defineEmits([
  'update:show',
  'update:modelValue',
  'change',
  'confirm',
  'cancel',
]);

const { t } = useI18n();
const pickerRef = ref(null);
const renderVersion = ref(0);
const pickerState = ref({ columns: [[]], defaultIndex: [0], selectedValues: [] });
const latestValues = ref([]);

const inputValue = computed(() => {
  if (props.modelValue !== null && props.modelValue !== undefined && props.modelValue !== '') {
    return props.modelValue;
  }
  return props.value || new Date();
});
const resolvedTitle = computed(() => props.title || t('common.selectDate'));
const pickerKey = computed(() => `${props.type}-${renderVersion.value}`);

const getColumnKind = index => {
  if (index === 0) return 'year';
  if (props.type === 'week') return 'week';
  if (index === 1) return 'month';
  return 'day';
};

const displayColumns = computed(() => {
  return pickerState.value.columns.map((column, columnIndex) => {
    const kind = getColumnKind(columnIndex);
    return column.map(value => ({
      value,
      label: t(`common.date${kind.charAt(0).toUpperCase()}${kind.slice(1)}Option`, {
        value: String(value),
      }),
    }));
  });
});

const buildOptions = () => ({
  minDate: props.minDate,
  maxDate: props.maxDate,
  pastYears: props.pastYears,
  futureYears: props.futureYears,
  yearOrder: props.yearOrder,
});

const applyPickerState = date => {
  const state = buildDatePickerState(props.type, date, buildOptions());
  pickerState.value = state;
  latestValues.value = state.selectedValues;
  nextTick(() => pickerRef.value?.setIndexs?.(state.defaultIndex, true));
};

const syncFromExternalValue = () => {
  applyPickerState(inputValue.value);
  renderVersion.value += 1;
};

watch(
  () => props.show,
  value => {
    if (value) syncFromExternalValue();
  }
);

watch(
  () => [props.type, props.minDate, props.maxDate],
  () => {
    if (props.show) syncFromExternalValue();
  }
);

const onChange = event => {
  const date = parseDatePickerValue(props.type, event?.value);
  if (Number.isNaN(date.getTime())) return;
  applyPickerState(date);
  const payload = createDatePayload(date, {
    type: props.type,
    valueType: props.valueType,
    format: props.format,
  });
  emit('change', payload);
};

const onConfirm = () => {
  // 中文说明：旧 Android 的 picker-view 可能晚一帧更新 confirm 参数，固定读取最后一次 change 快照。
  const selectedDate = parseDatePickerValue(props.type, latestValues.value);
  if (Number.isNaN(selectedDate.getTime())) return;
  const date = clampDate(selectedDate, pickerState.value.minDate, pickerState.value.maxDate);
  const payload = createDatePayload(date, {
    type: props.type,
    valueType: props.valueType,
    format: props.format,
  });
  emit('update:modelValue', payload.value);
  emit('confirm', payload);
  emit('update:show', false);
};

const onCancel = () => {
  emit('cancel');
  emit('update:show', false);
};
</script>
