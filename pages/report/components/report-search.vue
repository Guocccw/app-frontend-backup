<!--
  报表搜索：统一「筛选」入口
  - config：通用时间条件（年月日 / 区间）
  - #fields：页面个性化条件（可多个），作用域参数 draft + update(key, value)
  - 打开拷贝 query→draft；确定才 emit；取消丢弃
-->
<template>
  <view class="report-search">
    <view class="report-search-trigger" @click="openFilter">
      <text class="report-search-trigger-text">{{ t('system.reportSearchFilter') }}</text>
      <image class="report-search-arrow" src="/static/image/report/arrowdown.png" mode="aspectFit" />
    </view>

    <u-popup
      :show="filterVisible"
      mode="bottom"
      round="16"
      :z-index="filterZIndex"
      :close-on-click-overlay="false"
      @close="closeFilter"
    >
      <view class="report-search-popup">
        <view class="report-search-popup-head">
          <text class="report-search-popup-action" @click="closeFilter">{{ t('common.cancel') }}</text>
          <text class="report-search-popup-title">{{ t('system.reportSearchFilter') }}</text>
          <text class="report-search-popup-action report-search-popup-action--primary" @click="confirmFilter">
            {{ t('common.confirm') }}
          </text>
        </view>

        <view class="report-search-panel">
          <!-- 通用：年/月/日 -->
          <view v-if="datePickerConf" class="report-search-row" @click="openDateSidePicker">
            <text class="report-search-row-label">{{ t('system.reportDatePickerTitle') }}</text>
            <view class="report-search-row-value">
              <text class="report-search-row-text">{{ draftDatePickerText || '--' }}</text>
              <u-icon name="arrow-right" size="28rpx" color="#999999" />
            </view>
          </view>

          <!-- 通用：时间范围 -->
          <template v-if="dateRangeConf">
            <view class="report-search-row" @click="openRangeSidePicker(0)">
              <text class="report-search-row-label">{{ t('system.reportDateRangeStart') }}</text>
              <view class="report-search-row-value">
                <text class="report-search-row-text">{{ draftRangeStart || '--' }}</text>
                <u-icon name="arrow-right" size="28rpx" color="#999999" />
              </view>
            </view>
            <view class="report-search-row" @click="openRangeSidePicker(1)">
              <text class="report-search-row-label">{{ t('system.reportDateRangeEnd') }}</text>
              <view class="report-search-row-value">
                <text class="report-search-row-text">{{ draftRangeEnd || '--' }}</text>
                <u-icon name="arrow-right" size="28rpx" color="#999999" />
              </view>
            </view>
          </template>

          <!-- 个性化：页面可塞多个业务条件 -->
          <slot name="fields" :draft="draftQuery" :update="updateDraft"></slot>
        </view>

        <u-datetime-picker
          :show="sidePickerShow"
          v-model="sidePickerValue"
          :mode="sidePickerMode"
          @confirm="onSidePickerConfirm"
          @cancel="sidePickerShow = false"
          @close="sidePickerShow = false"
        />
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { computed, provide, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  formatReportDate,
  formatReportDateByMode,
  isValidReportDateRange,
  parseReportDate,
  parseReportDateByMode,
  toDatetimePickerMode,
} from '../utils/report-date-range.js';

const props = defineProps({
  query: {
    type: Object,
    default: () => ({}),
  },
  /**
   * {
   *   datePicker: { key: 'bizDate', mode: 'day' },
   *   dateRange: { startKey: 'startDate', endKey: 'endDate' },
   * }
   */
  config: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(['change']);

const { t } = useI18n();

const datePickerConf = computed(() => props.config?.datePicker || null);
const dateRangeConf = computed(() => props.config?.dateRange || null);

const filterVisible = ref(false);
const draftQuery = ref({});
const sidePickerShow = ref(false);
/** 业务插槽内二级弹层（如下拉）打开时，同样压低筛选层 */
const businessOverlayShow = ref(false);

const FILTER_Z_INDEX = 10080;
const FILTER_Z_INDEX_UNDER_PICKER = 10070;
const filterZIndex = computed(() =>
  sidePickerShow.value || businessOverlayShow.value
    ? FILTER_Z_INDEX_UNDER_PICKER
    : FILTER_Z_INDEX
);

/** 供 #fields 内下拉等二级层调用，避免被筛选弹窗挡住 */
provide('reportSearchSetOverlay', open => {
  businessOverlayShow.value = !!open;
});

const readDraft = key => {
  if (!key) return '';
  const val = draftQuery.value?.[key];
  return val == null ? '' : String(val);
};

const updateDraft = (key, value) => {
  console.log('更新选项',key)
  if (!key) return;
  draftQuery.value = {
    ...draftQuery.value,
    [key]: value,
  };
};

const draftDatePickerText = computed(() => {
  const key = datePickerConf.value?.key;
  return key ? readDraft(key) : '';
});

const draftRangeStart = computed(() => {
  const key = dateRangeConf.value?.startKey;
  return key ? readDraft(key) : '';
});

const draftRangeEnd = computed(() => {
  const key = dateRangeConf.value?.endKey;
  return key ? readDraft(key) : '';
});

const openFilter = () => {
  draftQuery.value = { ...(props.query || {}) };
  sidePickerShow.value = false;
  businessOverlayShow.value = false;
  filterVisible.value = true;
};

const closeFilter = () => {
  sidePickerShow.value = false;
  businessOverlayShow.value = false;
  filterVisible.value = false;
};

const confirmFilter = () => {
  console.log('确认筛选')
  const rangeConf = dateRangeConf.value;
  if (rangeConf) {
    const start = readDraft(rangeConf.startKey);
    const end = readDraft(rangeConf.endKey);
    if (start && end && !isValidReportDateRange(start, end)) {
      uni.showToast({
        title: t('system.reportDateRangeInvalid'),
        icon: 'none',
      });
      return;
    }
  }
  emit('change', { ...draftQuery.value });
  closeFilter();
};

const sidePickerValue = ref(Date.now());
/** 'datePicker' | 'rangeStart' | 'rangeEnd' */
const sidePickerTarget = ref('');

const sidePickerMode = computed(() => {
  if (sidePickerTarget.value === 'datePicker') {
    return toDatetimePickerMode(datePickerConf.value?.mode || 'day');
  }
  return 'date';
});

const openDateSidePicker = () => {
  const conf = datePickerConf.value;
  if (!conf?.key) return;
  sidePickerTarget.value = 'datePicker';
  const mode = conf.mode || 'day';
  sidePickerValue.value = parseReportDateByMode(readDraft(conf.key), mode) || Date.now();
  sidePickerShow.value = true;
};

const openRangeSidePicker = index => {
  const conf = dateRangeConf.value;
  if (!conf) return;
  sidePickerTarget.value = index === 0 ? 'rangeStart' : 'rangeEnd';
  const text = index === 0 ? readDraft(conf.startKey) : readDraft(conf.endKey);
  sidePickerValue.value = parseReportDate(text) || Date.now();
  sidePickerShow.value = true;
};

const onSidePickerConfirm = event => {
  const ts = Number(event?.value ?? sidePickerValue.value);
  if (!Number.isFinite(ts)) {
    sidePickerShow.value = false;
    return;
  }

  if (sidePickerTarget.value === 'datePicker') {
    const conf = datePickerConf.value;
    if (conf?.key) {
      updateDraft(conf.key, formatReportDateByMode(ts, conf.mode || 'day'));
    }
    sidePickerShow.value = false;
    return;
  }

  const conf = dateRangeConf.value;
  if (!conf) {
    sidePickerShow.value = false;
    return;
  }
  const nextDate = formatReportDate(ts);
  if (sidePickerTarget.value === 'rangeStart') {
    updateDraft(conf.startKey, nextDate);
    const end = readDraft(conf.endKey);
    if (end && !isValidReportDateRange(nextDate, end)) {
      updateDraft(conf.endKey, nextDate);
    }
  } else {
    updateDraft(conf.endKey, nextDate);
  }
  sidePickerShow.value = false;
};
</script>

<style lang="scss" scoped>
.report-search {
  display: flex;
  align-items: center;
}

.report-search-trigger {
  display: flex;
  align-items: center;
  min-width: fit-content;
}

.report-search-trigger-text {
  color: #333333;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.report-search-arrow {
  width: 16px;
  height: 16px;
  margin-left: 5px;
}

.report-search-popup {
  padding: 0 24rpx calc(28rpx + env(safe-area-inset-bottom));
  background: #ffffff;
}

.report-search-popup-head {
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.report-search-popup-title {
  color: #333333;
  font-size: 30rpx;
  font-weight: 600;
}

.report-search-popup-action {
  min-width: 96rpx;
  color: #777777;
  font-size: 28rpx;
  line-height: 40rpx;
}

.report-search-popup-action--primary {
  color: #1677ff;
  text-align: right;
}

.report-search-panel {
  border-radius: 12rpx;
  overflow: hidden;
  border: 1rpx solid #edf1f7;
}

.report-search-row {
  height: 84rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border-bottom: 1rpx solid #edf1f7;
  box-sizing: border-box;
}

.report-search-row:last-child {
  border-bottom: 0;
}

.report-search-row-label {
  color: #333333;
  font-size: 28rpx;
  flex-shrink: 0;
  margin-right: 24rpx;
}

.report-search-row-value {
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-width: 0;
  flex: 1;
  justify-content: flex-end;
}

.report-search-row-text {
  color: #52627a;
  font-size: 28rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
