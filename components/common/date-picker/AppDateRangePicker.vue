<template>
  <u-popup :show="show" mode="bottom" :round="14" @close="onCancel">
    <view class="date-range-panel">
      <view class="date-range-header">
        <text class="date-range-action date-range-action--cancel" @click="onCancel">
          {{ $t('common.cancel') }}
        </text>
        <text class="date-range-title">{{ resolvedTitle }}</text>
        <text class="date-range-action date-range-action--confirm" @click="onConfirm">
          {{ $t('common.confirm') }}
        </text>
      </view>

      <view v-if="shortcuts.length" class="date-range-shortcuts">
        <view
          v-for="item in shortcuts"
          :key="item.key"
          class="date-range-shortcut"
          :class="{ 'date-range-shortcut--active': pendingShortcutKey === item.key }"
          @click="selectShortcut(item)"
        >
          <text>{{ item.label }}</text>
        </view>
      </view>

      <view class="date-range-fields">
        <view class="date-range-row" @click="openDatePicker('start')">
          <text class="date-range-label">{{ $t('common.startDate') }}</text>
          <text class="date-range-value">{{ pendingStartText }}</text>
        </view>
        <view class="date-range-row" @click="openDatePicker('end')">
          <text class="date-range-label">{{ $t('common.endDate') }}</text>
          <text class="date-range-value">{{ pendingEndText }}</text>
        </view>
      </view>

      <view v-if="clearable" class="date-range-clear" @click="onClear">
        {{ $t('common.clear') }}
      </view>
    </view>
  </u-popup>

  <app-date-picker
    :show="showDatePicker"
    :model-value="pickingField === 'start' ? pendingStart : pendingEnd"
    type="day"
    value-type="date"
    :title="pickingField === 'start' ? $t('common.startDate') : $t('common.endDate')"
    :min-date="minDate"
    :max-date="maxDate"
    :past-years="pastYears"
    :future-years="futureYears"
    year-order="asc"
    @update:show="showDatePicker = $event"
    @confirm="onDateConfirm"
  />
</template>

<script setup>

import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import AppDatePicker from './AppDatePicker.vue';
import {
  DATE_PICKER_VALUE_TYPES,
  endOfDay,
  formatDateValue,
  parseDateValue,
  resolveDateRangeShortcut,
  serializeDateValue,
  startOfDay,
} from './date-picker.js';

const props = defineProps({
  show: { type: Boolean, default: false },
  modelValue: { type: Object, default: () => ({ start: null, end: null }) },
  start: { type: [String, Number, Date], default: null },
  end: { type: [String, Number, Date], default: null },
  valueType: {
    type: String,
    default: 'timestamp',
    validator: value => DATE_PICKER_VALUE_TYPES.includes(value),
  },
  title: { type: String, default: '' },
  format: { type: String, default: 'YYYY-MM-DD' },
  minDate: { type: [String, Number, Date], default: '' },
  maxDate: { type: [String, Number, Date], default: '' },
  shortcuts: { type: Array, default: () => [] },
  pastYears: { type: Number, default: 20 },
  futureYears: { type: Number, default: 5 },
  clearable: { type: Boolean, default: false },
});

const emit = defineEmits([
  'update:show',
  'update:modelValue',
  'confirm',
  'cancel',
  'clear',
]);

const { t } = useI18n();
const pendingStart = ref(new Date());
const pendingEnd = ref(new Date());
const pendingShortcutKey = ref('');
const pickingField = ref('start');
const showDatePicker = ref(false);

const resolvedTitle = computed(() => props.title || t('common.selectDateRange'));
const pendingStartText = computed(() => formatDateValue(pendingStart.value, props.format));
const pendingEndText = computed(() => formatDateValue(pendingEnd.value, props.format));

const syncPending = () => {
  const model = props.modelValue || {};
  pendingStart.value = parseDateValue(model.start ?? props.start, new Date()) || new Date();
  pendingEnd.value = parseDateValue(model.end ?? props.end, new Date()) || new Date();
  pendingShortcutKey.value = '';
};

watch(
  () => props.show,
  value => {
    if (value) syncPending();
  }
);

const selectShortcut = shortcut => {
  pendingShortcutKey.value = shortcut.key;
  const range = resolveDateRangeShortcut(shortcut);
  if (!range) return;
  pendingStart.value = range.start;
  pendingEnd.value = range.end;
};

const openDatePicker = field => {
  pickingField.value = field;
  pendingShortcutKey.value = 'custom';
  showDatePicker.value = true;
};

const onDateConfirm = ({ date }) => {
  if (pickingField.value === 'start') pendingStart.value = startOfDay(date);
  else pendingEnd.value = endOfDay(date);
  showDatePicker.value = false;
};

const onCancel = () => {
  showDatePicker.value = false;
  emit('cancel');
  emit('update:show', false);
};

const onClear = () => {
  const emptyValue = props.valueType === 'string' ? '' : null;
  const value = { start: emptyValue, end: emptyValue };
  emit('update:modelValue', value);
  emit('clear', value);
  emit('update:show', false);
};

const onConfirm = () => {
  const activeShortcut = props.shortcuts.find(item => item.key === pendingShortcutKey.value);
  const preserveExactTime = ['rollingDays', 'todayToNow'].includes(activeShortcut?.preset);
  const startDate = preserveExactTime ? pendingStart.value : startOfDay(pendingStart.value);
  const endDate = preserveExactTime ? pendingEnd.value : endOfDay(pendingEnd.value);
  if (startDate.getTime() > endDate.getTime()) {
    showNoticeModal({ title: t('common.startDateAfterEndDate'), icon: 'none' });
    return;
  }
  const value = {
    start: serializeDateValue(startDate, props.valueType, props.format),
    end: serializeDateValue(endDate, props.valueType, props.format),
  };
  const payload = {
    shortcutKey: pendingShortcutKey.value,
    start: value.start,
    end: value.end,
    startDate,
    endDate,
    startTimestamp: startDate.getTime(),
    endTimestamp: endDate.getTime(),
    startText: formatDateValue(startDate, props.format),
    endText: formatDateValue(endDate, props.format),
  };
  emit('update:modelValue', value);
  emit('confirm', payload);
  emit('update:show', false);
};
</script>

<style lang="scss" scoped>
.date-range-panel {
  box-sizing: border-box;
  width: 100%;
  padding: $datePickerPanelPadding $datePickerPanelPadding
    calc($datePickerSafeBottom + env(safe-area-inset-bottom));
  background: $appLightBgColor;
}

.date-range-header {
  display: grid;
  grid-template-columns: $datePickerActionWidth minmax(0, 1fr) $datePickerActionWidth;
  align-items: center;
}

.date-range-title {
  color: $textColor;
  font-size: $datePickerTitleSize;
  font-weight: 600;
  text-align: center;
}

.date-range-action {
  color: $selectColor;
  font-size: $datePickerTextSize;
}

.date-range-action--confirm {
  color: $mainColor;
  text-align: right;
}

.date-range-shortcuts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: $datePickerSpaceSm;
  margin-top: $datePickerSpaceLg;
}

.date-range-shortcut {
  display: flex;
  align-items: center;
  justify-content: center;
  height: $datePickerOptionHeight;
  border-radius: $uni-border-radius-lg;
  color: $selectColor;
  background: $uni-bg-color-grey;
  font-size: $datePickerSmallTextSize;
}

.date-range-shortcut--active {
  color: $mainColor;
  background: $appBgColor;
}

.date-range-fields {
  margin-top: $datePickerSpaceLg;
  overflow: hidden;
  border-radius: $uni-border-radius-lg;
  background: $uni-bg-color-grey;
}

.date-range-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: $datePickerRowHeight;
  padding: 0 $datePickerSpaceMd;
  border-bottom: 1rpx solid $borderLightColor;
}

.date-range-row:last-child {
  border-bottom: 0;
}

.date-range-label,
.date-range-value,
.date-range-clear {
  font-size: $datePickerTextSize;
}

.date-range-label {
  color: $selectColor;
}

.date-range-value,
.date-range-clear {
  color: $mainColor;
}

.date-range-clear {
  margin-top: $datePickerSpaceMd;
  text-align: center;
}
</style>
