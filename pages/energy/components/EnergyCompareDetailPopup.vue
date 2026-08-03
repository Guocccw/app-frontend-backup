<template>
  <custom-bottom-popup
    :show="show"
    :title="titleText"
    round="24"
    max-height="80vh"
    body-padding="0 32rpx"
    :safe-area="true"
    close-color="#333333"
    @update:show="value => emit('update:show', value)"
  >
    <view class="detail-popup">
      <view class="summary-grid">
        <view class="summary-card">
          <view class="summary-row">
            <text class="summary-label">{{ $t('energy.compareDetailThisMonth') }}</text>
            <text class="summary-value">{{ formatValue(tableData.thisMonth) }}</text>
          </view>
          <view class="summary-row">
            <text class="summary-label">{{ $t('energy.classLastMonth') }}</text>
            <text class="summary-value">{{ formatValue(tableData.lastMonth) }}</text>
          </view>
          <view class="summary-row">
            <text class="summary-label">{{ $t('energy.compareDetailMom') }}</text>
            <view class="trend-value" :class="getTrendClass(tableData.qoq, tableData.calcType)">
              <view v-if="getTrendIcon(tableData.qoq)" class="trend-icon"
                :class="getTrendIcon(tableData.qoq)"></view>
              <text>{{ formatPercent(tableData.qoq) }}</text>
            </view>
          </view>
        </view>

        <view class="summary-card">
          <view class="summary-row">
            <text class="summary-label">{{ $t('energy.compareDetailThisYear') }}</text>
            <text class="summary-value">{{ formatValue(tableData.thisYear) }}</text>
          </view>
          <view class="summary-row">
            <text class="summary-label">{{ $t('energy.samePeriodLastYear') }}</text>
            <text class="summary-value">{{ formatValue(tableData.stly) }}</text>
          </view>
          <view class="summary-row">
            <text class="summary-label">{{ $t('energy.compareDetailYoy') }}</text>
            <view class="trend-value" :class="getTrendClass(tableData.yoy, tableData.calcType)">
              <view v-if="getTrendIcon(tableData.yoy)" class="trend-icon"
                :class="getTrendIcon(tableData.yoy)"></view>
              <text>{{ formatPercent(tableData.yoy) }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="chart-head">
        <text class="chart-title">{{ $t('energy.compareDetailDayTrend') }}</text>
        <view class="chart-tabs">
          <view :class="['chart-tab', { active: activeChart === 'day' }]" @tap="switchChart('day')">{{ $t('energy.granDayShort') }}</view>
          <view :class="['chart-tab', { active: activeChart === 'month' }]" @tap="switchChart('month')">{{ $t('energy.granMonthShort') }}</view>
        </view>
      </view>

      <view class="chart-box">
        <app-echart :option="chartOption"></app-echart>
      </view>
    </view>
  </custom-bottom-popup>
</template>

<script setup>

import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import AppEchart from '@/components/app-echart/app-echart.vue';
import CustomBottomPopup from '@/components/custom-bottom-popup/custom-bottom-popup.vue';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  kpiId: {
    type: String,
    default: '',
  },
  time: {
    type: [String, Number],
    default: '',
  },
  kpiName: {
    type: String,
    default: '',
  },
  unit: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update:show']);
const { t } = useI18n();

const tableData = ref({
  thisMonth: null,
  lastMonth: null,
  thisYear: null,
  stly: null,
  qoq: null,
  yoy: null,
  calcType: 'BACKWARD',
});
const chartData = ref({
  day: { xData: [], yData: [] },
  month: { xData: [], yData: [] },
});
const activeChart = ref('day');
const chartOption = ref({});
const currentUnit = ref('');

const titleText = computed(() => {
  const unitText = currentUnit.value || props.unit;
  return unitText ? `${props.kpiName}(${unitText})` : props.kpiName;
});

const formatValue = val => {
  if (val === null || val === undefined) return '-';
  const num = parseFloat(val);
  return isNaN(num) ? '-' : num.toFixed(1);
};

const formatPercent = val => {
  if (val === null || val === undefined) return '-';
  const num = parseFloat(val);
  return isNaN(num) ? '-' : `${Math.abs(num).toFixed(2)}%`;
};

// 符号方向：始终跟随数值本身的升/降（上升为 up，下降为 down），
// 颜色由 calcType 决定（见 getTrendClass）。与 web 端一致。
const getTrendIcon = (val) => {
  if (val === null || val === undefined) return '';
  const num = parseFloat(val);
  if (isNaN(num) || num === 0) return '';
  return num > 0 ? 'trend-up' : 'trend-down';
};

// 与 web 端保持一致：
// 值为 0 / null / undefined -> 无（默认色）
// FORWARD 且值 > 0（上升） -> rate-up          绿色 #3dc99c
// FORWARD 且值 < 0（下降） -> rate-down        红色 #fa5454
// BACKWARD 且值 > 0（上升） -> rate-up-reverse 红色 #fa5454
// BACKWARD 且值 < 0（下降） -> rate-down-reverse 绿色 #3dc99c
const getTrendClass = (val, calcType) => {
  if (val === null || val === undefined || parseFloat(val) === 0) return '';
  const num = parseFloat(val);
  if (calcType === 'BACKWARD') {
    return num > 0 ? 'rate-up-reverse' : 'rate-down-reverse';
  }
  return num > 0 ? 'rate-up' : 'rate-down';
};

const formatAxisTime = (timestamp, type = 'day') => {
  const date = new Date(timestamp);
  if (type === 'day') return String(date.getDate()).padStart(2, '0');
  return String(date.getMonth() + 1).padStart(2, '0');
};

const buildSeries = data => {
  if (!data) return { xData: [], yData: [] };
  return {
    xData: (data.time || []).map(t => formatAxisTime(t, data === chartData.value.month ? 'month' : 'day')),
    yData: data.data?.length ? data.data[0].value.map(v => (v ? Number(parseFloat(v).toFixed(2)) : 0)) : [],
  };
};

const renderChart = () => {
  const data = chartData.value[activeChart.value];
  chartOption.value = {
          grid: {
            left: '0%',
            right: '2%',
            top: '12%',
            bottom: '2%',
            containLabel: true,
          },
          tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
          },
          xAxis: {
            type: 'category',
            data: data.xData,
            axisLine: { lineStyle: { color: '#D8D8D8' } },
            axisTick: { show: false },
            axisLabel: {
              color: '#9AA3AF',
              fontSize: 12,
            },
          },
          yAxis: {
            type: 'value',
            splitLine: {
              lineStyle: {
                type: 'dashed',
                color: '#DDE3EB',
              },
            },
            axisLabel: {
              color: '#9AA3AF',
              fontSize: 12,
            },
          },
          series: [
            {
              type: 'bar',
              barWidth: '12px',
              itemStyle: {
                color: '#4E8DF7',
              },
              data: data.yData,
            },
          ],
        };
};

const switchChart = type => {
  activeChart.value = type;
  renderChart();
};

const loadData = async () => {
  if (!props.kpiId) return;
  try {
    uni.showLoading({ title: t('common.loadingMore') });
    const res = await uni.$API.energy.getKpiDrilling({
      id: props.kpiId,
      time: props.time || new Date().getTime(),
    });
    if (res.data?.table?.length) {
      const row = res.data.table[0];
      // calcType 来自接口每行数据 t.calcType，用于区分 FORWARD/BACKWARD；
      // 兼容部分接口以 calcTypeEnum 命名的情况
      tableData.value = {
        ...row,
        calcType: row.calcType ?? row.calcTypeEnum ?? 'BACKWARD'
      };
      currentUnit.value = tableData.value.unit || '';
    }
    chartData.value = {
      day: buildSeries(res.data?.day),
      month: {
        xData: (res.data?.month?.time || []).map(t => formatAxisTime(t, 'month')),
        yData: res.data?.month?.data?.length ? res.data.month.data[0].value.map(v => (v ? Number(parseFloat(v).toFixed(2)) : 0)) : [],
      },
    };
    activeChart.value = 'day';
    renderChart();
    uni.hideLoading();
  } catch (error) {
    uni.hideLoading();
    console.error('加载详情数据失败:', error);
    showNoticeModal({ title: t('common.loadFailed'), icon: 'none' });
  }
};

watch(
  () => props.show,
  value => {
    if (value) loadData();
  }
);
</script>

<style scoped lang="scss">
.detail-popup {
  min-height: 680rpx;
  padding: 12rpx 0 0;
  background: #FFF;
  box-sizing: border-box;
}

.summary-grid {
  display: flex;
  gap: 32rpx;
  margin-bottom: 52rpx;
}

.summary-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  flex: 1;
  gap: 24rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  background: linear-gradient(93deg, rgba(23, 120, 253, 0.08) 0.3%, rgba(157, 188, 220, 0.08) 99.62%);
  box-sizing: border-box;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.summary-label {
  color: #6F767E;
  font-size: 30rpx;
}

.summary-value {
  color: #3D3D3D;
  font-size: 30rpx;
  font-weight: 600;
}

.trend-value {
  display: flex;
  align-items: center;
  gap: 12rpx;
  color: #3D3D3D;
  font-size: 28rpx;
  font-weight: 600;

  .trend-icon {
    width: 28rpx;
    height: 28rpx;
    flex: 0 0 28rpx;
    background-color: currentColor;
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    -webkit-mask-position: center;
    mask-position: center;
    -webkit-mask-size: contain;
    mask-size: contain;

      &.trend-up {
        -webkit-mask-image: url('/static/image/home-energy/energy-trend-up.svg');
        mask-image: url('/static/image/home-energy/energy-trend-up.svg');
      }

      &.trend-down {
        -webkit-mask-image: url('/static/image/home-energy/energy-trend-down.svg');
        mask-image: url('/static/image/home-energy/energy-trend-down.svg');
      }
    }

  &.rate-up {
    color: #3dc99c;
  }

  &.rate-down {
    color: #fa5454;
  }

  &.rate-up-reverse {
    color: #fa5454;
  }

  &.rate-down-reverse {
    color: #3dc99c;
  }
}

.chart-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18rpx;
}

.chart-title {
  color: #3D3D3D;
  font-size: 30rpx;
  font-weight: 600;
}

.chart-tabs {
  display: flex;
  align-items: center;
  padding: 6rpx;
  border-radius: 36rpx;
  background: #F7F7F7;
}

.chart-tab {
  width: 94rpx;
  height: 54rpx;
  border-radius: 28rpx;
  color: #3D3D3D;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 54rpx;
  text-align: center;
}

.chart-tab.active {
  background: #FFF;
}

.chart-box {
  width: 100%;
  height: 300rpx;
}
</style>
