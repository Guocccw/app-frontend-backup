<template>
  <u-datetime-picker
    v-if="precision !== 'second'"
    :key="pickerKey"
    :show="pickerVisible"
    :model-value="minutePickerValue"
    :mode="mode"
    :title="resolvedTitle"
    :min-date="resolvedMinTimestamp"
    :max-date="resolvedMaxTimestamp"
    :immediate-change="true"
    :item-height="itemHeight"
    :visible-item-count="visibleItemCount"
    :toolbar-right-slot="clearable"
    @change="onMinuteChange"
    @confirm="onMinuteConfirm"
    @cancel="onCancel"
  >
    <template v-if="clearable" #toolbar-right>
      <text class="date-time-clear" @click.stop="onClear">{{ $t('common.clear') }}</text>
    </template>
  </u-datetime-picker>

  <u-picker
    v-else
    ref="secondPickerRef"
    :key="pickerKey"
    :show="pickerVisible"
    :title="resolvedTitle"
    :columns="secondDisplayColumns"
    :default-index="secondPickerState.defaultIndex"
    :immediate-change="true"
    :item-height="itemHeight"
    :visible-item-count="visibleItemCount"
    :toolbar-right-slot="clearable"
    key-name="label"
    @change="onSecondChange"
    @confirm="onSecondConfirm"
    @cancel="onCancel"
  >
    <template v-if="clearable" #toolbar-right>
      <text class="date-time-clear" @click.stop="onClear">{{ $t('common.clear') }}</text>
    </template>
  </u-picker>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  buildDateTimePickerState,
  clampDate,
  createDatePayload,
  DATE_PICKER_VALUE_TYPES,
  formatDateValue,
  getDefaultDateTimeFormat,
  normalizeDateValue,
  parseDateTimePickerValue,
  parseDateValue,
} from './date-picker.js';

const props = defineProps({
  show: { type: Boolean, default: false },
  modelValue: { type: [String, Number, Date], default: null },
  valueType: {
    type: String,
    default: 'timestamp',
    validator: value => DATE_PICKER_VALUE_TYPES.includes(value),
  },
  mode: {
    type: String,
    default: 'datetime',
    validator: value => ['date', 'time', 'datetime'].includes(value),
  },
  precision: {
    type: String,
    default: 'minute',
    validator: value => ['minute', 'second'].includes(value),
  },
  title: { type: String, default: '' },
  format: { type: String, default: '' },
  minDate: { type: [String, Number, Date], default: '' },
  maxDate: { type: [String, Number, Date], default: '' },
  anchorDate: { type: [String, Number, Date], default: '' },
  clearable: { type: Boolean, default: false },
  itemHeight: { type: [Number, String], default: 44 },
  visibleItemCount: { type: [Number, String], default: 5 },
});

const emit = defineEmits([
  'update:show',
  'update:modelValue',
  'change',
  'confirm',
  'cancel',
  'clear',
]);

const { t } = useI18n();
const secondPickerRef = ref(null);
const renderVersion = ref(0);
const openSeq = ref(0);
/** 内部控制弹层显隐：与外部 show 解耦，避免真机 remount 时已是 true 导致滚轮停在 minDate */
const pickerVisible = ref(false);
const secondPickerState = ref({ columns: [[]], defaultIndex: [0], selectedValues: [] });
const latestSecondValues = ref([]);
const latestMinuteDate = ref(null);
const minuteChanged = ref(false);

const resolvedFormat = computed(() => {
  return props.format || getDefaultDateTimeFormat(props.mode, props.precision);
});
const resolvedTitle = computed(() => props.title || t('common.selectDateTime'));
const resolvedMinDate = computed(() => {
  const value = parseDateValue(props.minDate);
  if (value) return value;
  const now = new Date();
  return new Date(now.getFullYear() - 10, 0, 1, 0, 0, 0, 0);
});
const resolvedMaxDate = computed(() => {
  const value = parseDateValue(props.maxDate);
  if (value) return value;
  const now = new Date();
  return new Date(now.getFullYear() + 10, 11, 31, 23, 59, 59, 999);
});
// 中文说明：外部值钳到可选区间，避免越界后 correctValue 回落到 minDate（常表现为 当前年-10 的 1 月 1 日）
const resolvedDate = computed(() =>
  clampDate(
    normalizeDateValue(props.modelValue, new Date()),
    resolvedMinDate.value,
    resolvedMaxDate.value
  )
);
const pickerKey = computed(() => `${props.mode}-${props.precision}-${renderVersion.value}`);
const resolvedMinTimestamp = computed(() => resolvedMinDate.value.getTime());
const resolvedMaxTimestamp = computed(() => resolvedMaxDate.value.getTime());
const minutePickerValue = computed(() => {
  if (props.mode === 'time') return formatDateValue(resolvedDate.value, 'HH:mm');
  return resolvedDate.value.getTime();
});

const secondColumnKinds = computed(() => {
  if (props.mode === 'time') return ['hour', 'minute', 'second'];
  return ['year', 'month', 'day', 'hour', 'minute', 'second'];
});
const secondDisplayColumns = computed(() => {
  return secondPickerState.value.columns.map((column, columnIndex) => {
    const kind = secondColumnKinds.value[columnIndex];
    return column.map(value => ({
      value,
      label: t(`common.date${kind.charAt(0).toUpperCase()}${kind.slice(1)}Option`, {
        value: String(value),
      }),
    }));
  });
});

const getSecondOptions = () => ({
  mode: props.mode,
  precision: props.precision,
  minDate: resolvedMinDate.value,
  maxDate: resolvedMaxDate.value,
  anchorDate: props.anchorDate || resolvedDate.value,
});

const applySecondPickerState = (date, { syncIndex = true } = {}) => {
  const state = buildDateTimePickerState(date, getSecondOptions());
  secondPickerState.value = state;
  latestSecondValues.value = state.selectedValues;
  if (syncIndex) {
    nextTick(() => secondPickerRef.value?.setIndexs?.(state.defaultIndex, true));
  }
};

const waitFrame = () =>
  new Promise(resolve => {
    setTimeout(resolve, 32);
  });

watch(
  () => props.show,
  async open => {
    if (!open) {
      pickerVisible.value = false;
      return;
    }

    const token = ++openSeq.value;
    latestMinuteDate.value = resolvedDate.value;
    minuteChanged.value = false;

    if (props.precision === 'second') {
      // 秒级自建滚轮：先重建列再延迟打开，并显式 setIndexs，避免真机停在首项
      applySecondPickerState(resolvedDate.value, { syncIndex: false });
      pickerVisible.value = false;
      renderVersion.value += 1;
      await nextTick();
      if (token !== openSeq.value) return;
      await waitFrame();
      if (token !== openSeq.value) return;
      pickerVisible.value = true;
      await nextTick();
      if (token !== openSeq.value) return;
      secondPickerRef.value?.setIndexs?.(secondPickerState.value.defaultIndex, true);
      return;
    }

    // 分钟精度：禁止在 show=true 时 remount。
    // 真机 picker-view 重建后常停在年列第 0 项（默认 minDate=当前年-10，如 2016-01-01），
    // 交给 u-datetime-picker 的 show 监听做 correctValue + updateColumnValue 即可对齐 modelValue。
    pickerVisible.value = true;
  }
);

const buildPayload = dateValue => {
  const date = clampDate(dateValue, resolvedMinDate.value, resolvedMaxDate.value);
  return createDatePayload(date, {
    type: props.mode === 'date' ? 'day' : props.mode,
    valueType: props.valueType,
    format: resolvedFormat.value,
  });
};

const emitChange = date => emit('change', buildPayload(date));

const commitValue = date => {
  const payload = buildPayload(date);
  emit('update:modelValue', payload.value);
  emit('confirm', payload);
  emit('update:show', false);
};

const onMinuteChange = event => {
  const date = props.mode === 'time'
    ? parseDateValue(event?.value, props.anchorDate || resolvedDate.value)
    : parseDateValue(event?.value);
  if (date) {
    latestMinuteDate.value = date;
    minuteChanged.value = true;
    emitChange(date);
  }
};

const onMinuteConfirm = event => {
  const eventDate = props.mode === 'time'
    ? parseDateValue(event?.value, props.anchorDate || resolvedDate.value)
    : parseDateValue(event?.value);
  const date = minuteChanged.value ? latestMinuteDate.value : eventDate;
  if (date) commitValue(date);
};

const onSecondChange = event => {
  const date = parseDateTimePickerValue(event?.value, getSecondOptions());
  if (Number.isNaN(date.getTime())) return;
  applySecondPickerState(date);
  emitChange(date);
};

const onSecondConfirm = () => {
  // 中文说明：秒级滚轮同样读取最新 change 快照，规避旧 WebView 快速滚动后的索引延迟。
  const date = parseDateTimePickerValue(latestSecondValues.value, getSecondOptions());
  if (!Number.isNaN(date.getTime())) commitValue(date);
};

const onCancel = () => {
  emit('cancel');
  emit('update:show', false);
};

const onClear = () => {
  const value = props.valueType === 'string' ? '' : null;
  emit('update:modelValue', value);
  emit('clear', value);
  emit('update:show', false);
};
</script>

<style lang="scss" scoped>
.date-time-clear {
  color: $mainColor;
  font-size: $datePickerTextSize;
}
</style>
