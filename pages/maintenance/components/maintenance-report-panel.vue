<template>
  <view class="report-panel">
    <view class="summary-grid">
      <view
        v-for="item in summaryCards"
        :key="item.key"
        class="summary-card"
        :class="`summary-card--${item.key.toLowerCase()}`"
      >
        <text class="summary-card__label">{{ item.label }}</text>
        <text class="summary-card__value">{{ item.value }}</text>
      </view>
    </view>

    <view class="chart-section">
      <view class="chart-wrap">
        <l-echart ref="pieChartRef"></l-echart>
      </view>
      <view class="legend-list">
        <view v-for="item in legend" :key="item.key" class="legend-item">
          <view class="legend-dot" :style="{ backgroundColor: item.color }"></view>
          <text class="legend-label">{{ item.label }}</text>
          <text class="legend-value">{{ item.value }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import * as echarts from 'echarts';

const props = defineProps({
  stat: {
    type: Object,
    default: () => ({}),
  },
});

const pieChartRef = ref(null);

const reportCounts = computed(() => ({
  finished: Number(props.stat.finishedNum || 0),
  expired: Number(props.stat.expiredNum || 0),
  soon: Number(props.stat.soonExpiredNum || 0),
}));

const legend = computed(() => [
  { key: 'SOON', label: '即将到期', value: reportCounts.value.soon, color: '#1ec7c3' },
  { key: 'EXPIRED', label: '已到期', value: reportCounts.value.expired, color: '#7d6df2' },
  { key: 'FINISHED', label: '已完工', value: reportCounts.value.finished, color: '#2d7cff' },
]);

const summaryCards = computed(() => {
  const { finished, expired, soon } = reportCounts.value;
  return [
    { key: 'ALL', label: '全部', value: finished + expired + soon },
    { key: 'EXPIRED', label: '已过期', value: expired },
    { key: 'SOON', label: '即将到期', value: soon },
  ];
});

const buildOption = () => {
  const data = legend.value.map(item => ({
    name: item.label,
    value: item.value,
    itemStyle: { color: item.color },
    statusKey: item.key,
  }));

  return {
    animation: false,
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}',
    },
    series: [
      {
        type: 'pie',
        radius: ['56%', '76%'],
        center: ['48%', '50%'],
        avoidLabelOverlap: true,
        label: {
          color: '#4b5565',
          formatter: '{d}%',
          fontSize: 12,
        },
        labelLine: {
          length: 12,
          length2: 14,
          lineStyle: {
            width: 1,
          },
        },
        itemStyle: {
          borderColor: '#ffffff',
          borderWidth: 4,
        },
        data,
      },
    ],
  };
};

const renderChart = () => {
  nextTick(() => {
    if (!pieChartRef.value) return;
    pieChartRef.value.init(echarts, chart => {
      chart.setOption(buildOption(), true);
      chart.off('click');
    });
  });
};

watch(
  () => props.stat,
  () => renderChart(),
  { deep: true, immediate: true }
);
</script>

<style lang="scss" scoped>
.report-panel {
  margin-top: 22rpx;
  padding: 24rpx 22rpx 20rpx;
  background: #ffffff;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12rpx;
}

.summary-card {
  min-width: 0;
  height: 112rpx;
  background: #f8fbff;
  border: 1rpx solid #e7edf6;
  border-radius: 8rpx;
  padding: 16rpx 16rpx 14rpx;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  box-sizing: border-box;
}

.summary-card__label {
  color: #667085;
  font-size: 24rpx;
  line-height: 1.2;
}

.summary-card__value {
  color: #1f2a3d;
  font-size: 30rpx;
  line-height: 1.1;
}

.summary-card--expired .summary-card__value {
  color: #ff4d4f;
}

.summary-card--soon .summary-card__value {
  color: #ff8a00;
}

.chart-section {
  margin-top: 20rpx;
  display: flex;
  align-items: center;
  min-height: 220rpx;
}

.chart-wrap {
  width: 390rpx;
  height: 226rpx;
  flex-shrink: 0;
}

.legend-list {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 20rpx;
  padding-left: 10rpx;
  box-sizing: border-box;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10rpx;
  font-size: 24rpx;
  line-height: 1.2;
}

.legend-dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-label {
  color: #667085;
  min-width: 112rpx;
}

.legend-value {
  color: #344054;
}
</style>
