<!--
  报表查询：起止日期区间（支持跨月）
  对齐 IMOM inspection-task-time-range-popup：u-popup + u-datetime-picker，避免原生 picker 叠层
  日期选择弹窗组件（长下拉弹窗、日历选择那一大坨代码）
-->
<template>
  <view class="report-date-range-query">
    <view class="report-date-trigger" @click="openPopup">
      <text class="report-date-label">{{ displayLabel }}</text>
      <image class="report-date-arrow" src="/static/image/report/arrowdown.png" mode="aspectFit" />
    </view>

    <u-popup
      :show="popupVisible"
      mode="bottom"
      round="16"
      :z-index="10080"
      :close-on-click-overlay="false"
      @close="closePopup"
    >
      <view class="report-date-popup">
        <view class="report-date-popup-head">
          <text class="report-date-popup-action" @click="closePopup">{{ t('common.cancel') }}</text>
          <text class="report-date-popup-title">{{ t('system.reportDateRangeTitle') }}</text>
          <text class="report-date-popup-action report-date-popup-action--primary" @click="confirmRange">
            {{ t('common.confirm') }}
          </text>
        </view>

        <view class="report-date-panel">
          <view class="report-date-row" @click="openDatePicker(0)">
            <text class="report-date-row-label">{{ t('system.reportDateRangeStart') }}</text>
            <view class="report-date-row-value">
              <text class="report-date-row-text">{{ draftStart }}</text>
              <u-icon name="arrow-right" size="28rpx" color="#999999" />
            </view>
          </view>
          <view class="report-date-row" @click="openDatePicker(1)">
            <text class="report-date-row-label">{{ t('system.reportDateRangeEnd') }}</text>
            <view class="report-date-row-value">
              <text class="report-date-row-text">{{ draftEnd }}</text>
              <u-icon name="arrow-right" size="28rpx" color="#999999" />
            </view>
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
  </view>
</template>

<script setup>

import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  formatReportDate,
  formatReportDateRangeLabel,
  isValidReportDateRange,
  parseReportDate,
} from '../utils/report-date-range.js';

const props = defineProps({
  //接收父传过来的值（props）
  startDate: {
    type: String,
    default: '',
  },
  endDate: {
    type: String,
    default: '',
  },
});

//// 2.【重点】定义要向外触发的事件 change
const emit = defineEmits(['change']);

const { t } = useI18n();

const popupVisible = ref(false);
const draftStart = ref(props.startDate);
const draftEnd = ref(props.endDate);
const datePickerShow = ref(false);
const datePickerValue = ref(Date.now());
const datePickerIndex = ref(0);

watch(
  () => [props.startDate, props.endDate],
  () => {
    draftStart.value = props.startDate;
    draftEnd.value = props.endDate;
  }
);

const displayLabel = computed(() => formatReportDateRangeLabel(props.startDate, props.endDate));

const openPopup = () => {
  draftStart.value = props.startDate;
  draftEnd.value = props.endDate;
  datePickerShow.value = false;
  popupVisible.value = true;
};

const closePopup = () => {
  datePickerShow.value = false;
  popupVisible.value = false;
};

const openDatePicker = index => {
  datePickerIndex.value = index;
  const dateText = index === 0 ? draftStart.value : draftEnd.value;
  datePickerValue.value = parseReportDate(dateText) || Date.now();
  datePickerShow.value = true;
};

const onDateConfirm = event => {
  const ts = Number(event?.value ?? datePickerValue.value);
  if (!Number.isFinite(ts)) {
    datePickerShow.value = false;
    return;
  }
  const nextDate = formatReportDate(ts);
  if (datePickerIndex.value === 0) {
    draftStart.value = nextDate;
    if (!isValidReportDateRange(draftStart.value, draftEnd.value)) {
      draftEnd.value = nextDate;
    }
  } else {
    draftEnd.value = nextDate;
  }
  datePickerShow.value = false;
};

const confirmRange = () => {
  if (!isValidReportDateRange(draftStart.value, draftEnd.value)) {
    showNoticeModal({
      title: t('system.reportDateRangeInvalid'),
      icon: 'none',
    });
    return;
  }
  //我（子）触发一个叫 change 的事件，把新日期打包发出去！
  //发信息的人
  emit('change', {
    startDate: draftStart.value,
    endDate: draftEnd.value,
  });
  closePopup();
};
</script>

<style lang="scss" scoped>
.report-date-trigger {
  display: flex;
  align-items: center;
  min-width: fit-content;
}

.report-date-label {
  color: #333333;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.report-date-arrow {
  width: 16px;
  height: 16px;
  margin-left: 5px;
}

.report-date-popup {
  padding: 0 24rpx calc(28rpx + env(safe-area-inset-bottom));
  background: #ffffff;
}

.report-date-popup-head {
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.report-date-popup-title {
  color: #333333;
  font-size: 30rpx;
  font-weight: 600;
}

.report-date-popup-action {
  min-width: 96rpx;
  color: #777777;
  font-size: 28rpx;
  line-height: 40rpx;
}

.report-date-popup-action--primary {
  color: #1677ff;
  text-align: right;
}

.report-date-panel {
  border-radius: 12rpx;
  overflow: hidden;
  border: 1rpx solid #edf1f7;
}

.report-date-row {
  height: 84rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border-bottom: 1rpx solid #edf1f7;
  box-sizing: border-box;
}

.report-date-row:last-child {
  border-bottom: 0;
}

.report-date-row-label {
  color: #333333;
  font-size: 28rpx;
}

.report-date-row-value {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.report-date-row-text {
  color: #52627a;
  font-size: 28rpx;
}
</style>
