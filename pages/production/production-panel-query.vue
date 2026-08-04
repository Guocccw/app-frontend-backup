<template>
  <view class="query-page">
    <custom-nav-bar :title="pageTitle" bg-color="#f5f7fb" @back="onCancel" />

    <scroll-view class="query-scroll" scroll-y>
      <view class="query-card">
        <view class="section-label">{{ periodSectionLabel }}</view>
        <view class="button-grid button-grid--period">
          <view
            v-for="item in periodOptions"
            :key="item.value"
            class="option-btn"
            :class="{ active: periodKey === item.value }"
            @click="selectPeriod(item.value)"
          >
            {{ item.label }}
          </view>
        </view>

        <view class="section-label">{{ rangeSectionLabel }}</view>
        <view class="range-row">
          <view class="range-field" @click="openRangeDatePicker('start')">
            <text class="range-value">{{ startDateText }}</text>
          </view>
          <text class="range-separator">—</text>
          <view class="range-field" @click="openRangeDatePicker('end')">
            <text class="range-value">{{ endDateText }}</text>
          </view>
        </view>

        <view class="section-label">{{ granSectionLabel }}</view>
        <view class="button-grid button-grid--gran">
          <view
            v-for="item in granOptions"
            :key="item.value"
            class="option-btn"
            :class="{ active: gran === item.value }"
            @click="selectGran(item.value)"
          >
            {{ item.label }}
          </view>
        </view>
      </view>
      <view class="safe-area-bottom"></view>
    </scroll-view>

    <view class="footer">
      <view class="footer-btn footer-btn--ghost" @click="onCancel">{{ t('common.cancel') }}</view>
      <view class="footer-btn footer-btn--primary" @click="onConfirm">{{ t('common.confirm') }}</view>
    </view>

    <app-date-picker
      v-model:show="showDatePicker"
      :model-value="pickingRangeField === 'start' ? startDate : endDate"
      type="day"
      value-type="date"
      :title="pickingRangeField === 'start' ? t('common.startDate') : t('common.endDate')"
      :min-date="pickingRangeField === 'end' ? startDate : ''"
      :max-date="pickingRangeField === 'start' ? endDate : ''"
      :past-years="20"
      :future-years="5"
      year-order="asc"
      @confirm="onRangeDateConfirm"
    />
  </view>
  <custom-global-modal />
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  AppDatePicker,
  endOfDay,
  formatDateValue,
  resolveDateRangeShortcut,
  startOfDay,
} from '@/components/common/date-picker';
const { t } = useI18n();

// Mose 开发

const periodOptions = computed(() => [
  { key: 'today', value: 'today', label: t('system.productionPanelPeriodToday'), preset: 'today' },
  { key: 'yesterday', value: 'yesterday', label: t('system.productionPanelPeriodYesterday'), preset: 'yesterday' },
  { key: 'last7', value: 'last7', label: t('system.productionPanelPeriodLast7'), preset: 'naturalDays', days: 7 },
  { key: 'last30', value: 'last30', label: t('system.productionPanelPeriodLast30'), preset: 'naturalDays', days: 30 },
  { key: 'month', value: 'month', label: t('system.productionPanelPeriodMonth'), preset: 'month' },
  { key: 'lastMonth', value: 'lastMonth', label: t('system.productionPanelPeriodLastMonth'), preset: 'lastMonth' },
  { key: 'custom', value: 'custom', label: t('system.productionPanelPeriodCustom'), preset: 'custom' },
]);

const granOptions = computed(() => [
  { value: 'HOUR', label: t('system.productionPanelGranHour') },
  { value: 'BAN', label: t('system.productionPanelGranShift') },
  { value: 'DAY', label: t('system.productionPanelGranDay') },
  { value: 'WEEK', label: t('system.productionPanelGranWeek') },
  { value: 'MONTH', label: t('system.productionPanelGranMonth') },
  { value: 'QUARTER', label: t('system.productionPanelGranQuarter') },
  { value: 'YEAR', label: t('system.productionPanelGranYear') },
]);

// 页面状态
const periodKey = ref('last7');
const gran = ref('DAY');
const defaultRange = resolveDateRangeShortcut({ preset: 'naturalDays', days: 7 });
const startDate = ref(defaultRange.start);
const endDate = ref(defaultRange.end);
const showDatePicker = ref(false);
const pickingRangeField = ref('start');
const pageTitle = ref(t('system.productionPanelQueryTitle'));
const periodSectionLabel = ref(t('system.productionPanelPeriodSection'));
const rangeSectionLabel = ref(t('system.productionPanelRangeSection'));
const granSectionLabel = ref(t('system.productionPanelGranSection'));
let eventChannel = null;
let stateKey = '';

// 派生状态
const startDateText = computed(() => formatDateValue(startDate.value, 'YYYY-MM-DD'));
const endDateText = computed(() => formatDateValue(endDate.value, 'YYYY-MM-DD'));

function selectPeriod(key) {
  periodKey.value = key;
  if (key !== 'custom') {
    const option = periodOptions.value.find(item => item.value === key);
    const range = resolveDateRangeShortcut(option);
    if (!range) return;
    startDate.value = range.start;
    endDate.value = range.end;
  }
}

function selectGran(key) {
  gran.value = key;
}

function openRangeDatePicker(field) {
  pickingRangeField.value = field;
  showDatePicker.value = true;
}

function onRangeDateConfirm({ date }) {
  if (pickingRangeField.value === 'start') {
    startDate.value = startOfDay(date);
  } else {
    endDate.value = endOfDay(date);
  }
  periodKey.value = 'custom';
  showDatePicker.value = false;
}

function onCancel() {
  clearStoragePayload(stateKey);
  uni.navigateBack();
}

function onConfirm() {
  const payload = {
    periodKey: periodKey.value,
    gran: gran.value,
    startDate: startDate.value.getTime(),
    endDate: endDate.value.getTime(),
  };
  if (stateKey) {
    try {
      uni.setStorageSync(`${stateKey}:result`, payload);
    } catch (e) {
      // ignore
    }
  }
  eventChannel?.emit('confirm', payload);
  clearStoragePayload(stateKey);
  uni.navigateBack();
}

function readStoragePayload(key) {
  if (!key) return null;
  try {
    return uni.getStorageSync(key);
  } catch (e) {
    return null;
  }
}

function clearStoragePayload(key) {
  if (!key) return;
  try {
    uni.removeStorageSync(key);
  } catch (e) {
    // ignore
  }
}

// 生命周期
onLoad(options => {
  stateKey = String(options?.stateKey || '').trim();
  pageTitle.value = decodeURIComponent(options?.title || '') || t('system.productionPanelQueryTitle');
  periodSectionLabel.value = decodeURIComponent(options?.periodLabel || '') || t('system.productionPanelPeriodSection');
  rangeSectionLabel.value = decodeURIComponent(options?.rangeLabel || '') || t('system.productionPanelRangeSection');
  granSectionLabel.value = t('system.productionPanelGranSection');
  const state = readStoragePayload(stateKey) || {};
  eventChannel = typeof getOpenerEventChannel === 'function'
    ? getOpenerEventChannel()
    : null;
  const nextPeriod = String(state.periodKey || 'last7').trim();
  const nextGran = String(state.gran || 'DAY').trim();
  const nextStart = Number(state.startDate);
  const nextEnd = Number(state.endDate);

  periodKey.value = nextPeriod || 'last7';
  gran.value = nextGran || 'DAY';
  if (Number.isFinite(nextStart) && nextStart > 0) {
    startDate.value = new Date(nextStart);
  }
  if (Number.isFinite(nextEnd) && nextEnd > 0) {
    endDate.value = new Date(nextEnd);
  } else {
    const option = periodOptions.value.find(item => item.value === periodKey.value);
    const range = resolveDateRangeShortcut(option || { preset: 'naturalDays', days: 7 });
    startDate.value = range.start;
    endDate.value = range.end;
  }
});
</script>

<style scoped lang="scss">
.query-page {
  min-height: 100vh;
  background: #f5f7fb;
  display: flex;
  flex-direction: column;
}

.query-scroll {
  flex: 1;
  height: 0;
}

.query-card {
  margin: 12px;
  padding: 14px;
  border-radius: 8px;
  background: #fff;
}

.section-label {
  margin-top: 12px;
  margin-bottom: 8px;
  color: #222;
  font-size: 15px;
  line-height: 22px;
  font-weight: 600;
}

.button-grid {
  display: grid;
  gap: 10px;
}

.button-grid--period {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.button-grid--gran {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.option-btn {
  min-height: 42px;
  padding: 0 8px;
  border-radius: 2px;
  border: 1px solid #e7e7e7;
  background: #f6f6f6;
  color: #333;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.option-btn.active {
  border-color: #1778fd;
  background: #1778fd;
  color: #fff;
}

.range-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.range-field {
  width: 100%;
  min-height: 48px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid #e7ecf3;
  background: #f9fbfe;
  display: flex;
  align-items: center;
  justify-content: center;
}

.range-value {
  color: #121e34;
  font-size: 14px;
}

.range-separator {
  color: #c4c9d4;
  font-size: 16px;
  flex-shrink: 0;
}

.footer {
  padding: 12px 14px calc(12px + env(safe-area-inset-bottom));
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  background: #fff;
  border-top: 1px solid #eef1f7;
}

.footer-btn {
  height: 44px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
}

.footer-btn--ghost {
  background: #f4f6fa;
  color: #334155;
}

.footer-btn--primary {
  background: #1778fd;
  color: #fff;
}

.safe-area-bottom {
  height: 16px;
}
</style>
