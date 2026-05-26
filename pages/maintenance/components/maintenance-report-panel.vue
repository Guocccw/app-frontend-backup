<template>
  <view class="report-panel">
    <view class="summary-grid">
      <view
        v-for="item in summaryCards"
        :key="item.key"
        class="summary-card"
        :class="{ 'summary-card--active': activeStatus === item.key }"
        @click="$emit('status-change', item.key)"
      >
        <text class="summary-card__label">{{ item.label }}</text>
        <text class="summary-card__value">{{ item.value }}</text>
      </view>
    </view>

    <view class="chart-section">
      <view class="chart-title">任务状态分布</view>
      <view class="chart-wrap">
        <l-echart ref="pieChartRef"></l-echart>
      </view>
      <view class="legend-row">
        <view v-for="item in legend" :key="item.key" class="legend-item">
          <view class="legend-dot" :style="{ backgroundColor: item.color }"></view>
          <text>{{ item.label }}</text>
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
  activeStatus: {
    type: String,
    default: 'ALL',
  },
});

const emit = defineEmits(['status-change']);

const pieChartRef = ref(null);

const legend = [
  { key: 'FINISHED', label: '已完成', color: '#20b486' },
  { key: 'EXPIRED', label: '已过期', color: '#ef4e3a' },
  { key: 'SOON', label: '即将到期', color: '#9aa4b2' },
];

const summaryCards = computed(() => {
  const finished = Number(props.stat.finishedNum || 0);
  const expired = Number(props.stat.expiredNum || 0);
  const soon = Number(props.stat.soonExpiredNum || 0);
  return [
    { key: 'ALL', label: '全部', value: finished + expired + soon },
    { key: 'EXPIRED', label: '已过期', value: expired },
    { key: 'SOON', label: '即将到期', value: soon },
    { key: 'FINISHED', label: '已完成', value: finished },
  ];
});

const buildOption = () => {
  const data = legend.map(item => ({
    name: item.label,
    value:
      item.key === 'FINISHED'
        ? Number(props.stat.finishedNum || 0)
        : item.key === 'EXPIRED'
          ? Number(props.stat.expiredNum || 0)
          : Number(props.stat.soonExpiredNum || 0),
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
        radius: ['48%', '72%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        label: {
          color: '#4b5565',
          formatter: '{b}\n{c}',
          lineHeight: 18,
        },
        labelLine: {
          length: 10,
          length2: 8,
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
      chart.on('click', params => {
        const statusKey = params?.data?.statusKey;
        if (statusKey) emit('status-change', statusKey);
      });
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
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14rpx;
}

.summary-card {
  min-width: 0;
  background: #ffffff;
  border: 1rpx solid #e7edf6;
  border-radius: 8rpx;
  padding: 14rpx 8rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.summary-card--active {
  border-color: #1677ff;
  background: #edf5ff;
}

.summary-card__label {
  color: #647084;
  font-size: 23rpx;
  line-height: 1.2;
}

.summary-card__value {
  color: #1f2a3d;
  font-size: 32rpx;
  font-weight: 700;
}

.chart-section {
  background: #ffffff;
  border-radius: 8rpx;
  padding: 18rpx 20rpx;
  border: 1rpx solid #edf1f7;
}

.chart-title {
  color: #1f2a3d;
  font-size: 30rpx;
  font-weight: 600;
}

.chart-wrap {
  height: 300rpx;
  margin-top: 8rpx;
}

.legend-row {
  display: flex;
  justify-content: center;
  gap: 28rpx;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
  color: #536070;
  font-size: 24rpx;
}

.legend-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
}
</style>
