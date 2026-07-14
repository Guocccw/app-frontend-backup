<template>
  <app-date-picker
    :show="show"
    :model-value="pendingValue"
    :value-type="valueType"
    :type="pendingType"
    :title="title"
    :format="format"
    :min-date="minDate"
    :max-date="maxDate"
    :past-years="pastYears"
    :future-years="futureYears"
    :year-order="yearOrder"
    @update:show="onShowUpdate"
    @change="onPickerChange"
    @confirm="onConfirm"
    @cancel="onCancel"
  >
    <template #toolbar-bottom>
      <view v-if="normalizedAllowedTypes.length > 1" class="date-type-tabs">
        <view
          v-for="item in normalizedAllowedTypes"
          :key="item"
          class="date-type-tab"
          :class="{ 'date-type-tab--active': pendingType === item }"
          @click="pendingType = item"
        >
          <text>{{ getTypeLabel(item) }}</text>
        </view>
      </view>
      <slot name="toolbar-bottom" :type="pendingType" />
    </template>
  </app-date-picker>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import AppDatePicker from './AppDatePicker.vue';
import {
  DATE_PICKER_TYPES,
  DATE_PICKER_VALUE_TYPES,
  getPeriodRange,
} from './date-picker.js';

const props = defineProps({
  show: { type: Boolean, default: false },
  modelValue: { type: [String, Number, Date], default: null },
  type: { type: String, default: 'month' },
  allowedTypes: { type: Array, default: () => ['year', 'month', 'day'] },
  valueType: {
    type: String,
    default: 'timestamp',
    validator: value => DATE_PICKER_VALUE_TYPES.includes(value),
  },
  title: { type: String, default: '' },
  format: { type: String, default: '' },
  minDate: { type: [String, Number, Date], default: '' },
  maxDate: { type: [String, Number, Date], default: '' },
  pastYears: { type: Number, default: 9 },
  futureYears: { type: Number, default: 0 },
  yearOrder: { type: String, default: 'asc' },
});

const emit = defineEmits([
  'update:show',
  'update:modelValue',
  'update:type',
  'confirm',
  'cancel',
]);

const { t } = useI18n();
const pendingType = ref('month');
const pendingValue = ref(null);
const normalizedAllowedTypes = computed(() => {
  const values = props.allowedTypes.filter(item => DATE_PICKER_TYPES.includes(item));
  return values.length ? values : ['day'];
});

const getTypeLabel = type => {
  const labelMap = {
    year: 'common.byYear',
    month: 'common.byMonth',
    week: 'common.byWeek',
    day: 'common.byDay',
  };
  return t(labelMap[type]);
};

const syncPending = () => {
  pendingType.value = normalizedAllowedTypes.value.includes(props.type)
    ? props.type
    : normalizedAllowedTypes.value[0];
  pendingValue.value = props.modelValue ?? new Date();
};

watch(
  () => props.show,
  value => {
    if (value) syncPending();
  }
);

const onShowUpdate = value => {
  if (!value) emit('update:show', false);
};

const onCancel = () => {
  emit('cancel');
  emit('update:show', false);
};

const onPickerChange = payload => {
  pendingValue.value = payload.date;
};

const onConfirm = payload => {
  const range = getPeriodRange(payload.date, pendingType.value);
  const result = {
    ...payload,
    type: pendingType.value,
    startDate: range.start,
    endDate: range.end,
    startTimestamp: range.startTimestamp,
    endTimestamp: range.endTimestamp,
  };
  emit('update:modelValue', payload.value);
  emit('update:type', pendingType.value);
  emit('confirm', result);
  emit('update:show', false);
};
</script>

<style lang="scss" scoped>
.date-type-tabs {
  display: flex;
  gap: $datePickerSpaceSm;
  padding: 0 $datePickerSpaceMd $datePickerSpaceSm;
}

.date-type-tab {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  height: $datePickerOptionHeight;
  border-radius: $datePickerPopupRadius;
  color: $selectColor;
  background: $uni-bg-color-grey;
  font-size: $datePickerSmallTextSize;
}

.date-type-tab--active {
  color: $mainColor;
  background: $appBgColor;
  font-weight: 600;
}
</style>
