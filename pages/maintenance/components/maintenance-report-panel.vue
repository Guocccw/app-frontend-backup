<template>
  <view class="report-panel">
    <view class="summary-grid">
      <view
        v-for="item in summaryCards"
        :key="item.key"
        class="summary-card"
        :class="`summary-card--${item.key.toLowerCase()}`"
      >
        <view class="summary-card__head">
          <image
            class="summary-card__icon-img"
            src="/static/image/maintenance/summary-icon@2x.png"
            mode="aspectFit"
          />
          <text class="summary-card__label">{{ item.label }}</text>
        </view>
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
import { useI18n } from 'vue-i18n';
import { computed, nextTick, ref, watch } from 'vue';
import * as echarts from 'echarts';
const { t } = useI18n();

const props = defineProps({
  stat: {
    type: Object,
    default: () => ({}),
  },
});

const pieChartRef = ref(null);

const reportCounts = computed(() => ({
  total: getReportTotal(props.stat),
  finished: Number(props.stat.finishedNum || 0),
  expired: Number(props.stat.expiredNum || 0),
  soon: Number(props.stat.soonExpiredNum || 0),
}));

const legend = computed(() => [
  { key: 'SOON', label: t('device.maintStatSoonExpired'), value: reportCounts.value.soon, color: '#1ec7c3' },
  { key: 'EXPIRED', label: t('device.maintStatExpired'), value: reportCounts.value.expired, color: '#7d6df2' },
  { key: 'FINISHED', label: t('device.maintenance.maintenanceComponentsMaintenanceReportPanel.266b8f'), value: reportCounts.value.finished, color: '#2d7cff' },
]);

const summaryCards = computed(() => {
  const { total, expired, soon } = reportCounts.value;
  return [
    { key: 'ALL', label: t('device.all'), value: total },
    { key: 'EXPIRED', label: t('device.maintenance.maintenanceComponentsMaintenanceReportPanel.352e3c'), value: expired },
    { key: 'SOON', label: t('device.maintStatSoonExpired'), value: soon },
  ];
});

const getReportTotal = (stat = {}) => {
  const explicitTotal = [
    stat.totalNum,
    stat.allNum,
    stat.totalCount,
    stat.count,
    stat.total,
  ].find(value => value !== undefined && value !== null && value !== '');
  if (explicitTotal !== undefined) return Number(explicitTotal || 0);
  return (
    Number(stat.soonExpiredNum || 0) +
    Number(stat.expiredNum || 0) +
    Number(stat.finishedNum || 0)
  );
};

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
          fontSize: 13,
        },
        labelLine: {
          length: 14,
          length2: 16,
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
  padding: 24rpx 24rpx 24rpx;
  background: #ffffff;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16rpx;
}

.summary-card {
  min-width: 0;
  height: 124rpx;
  background: #f8fbff;
  border: 1rpx solid #e7edf6;
  border-radius: 12rpx;
  padding: 16rpx 14rpx 18rpx;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  box-sizing: border-box;
}

.summary-card__head {
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.summary-card__icon-img {
  width: 28rpx;
  height: 28rpx;
  flex-shrink: 0;
}

.summary-card__label {
  min-width: 0;
  color: #343943;
  font-size: 24rpx;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.summary-card__value {
  color: #1f2a3d;
  font-size: 34rpx;
  line-height: 1.1;
}

.summary-card--expired .summary-card__value {
  color: #ff4d4f;
}

.summary-card--soon .summary-card__value {
  color: #ff8a00;
}

.chart-section {
  margin-top: 28rpx;
  display: flex;
  align-items: center;
  min-height: 264rpx;
}

.chart-wrap {
  width: 390rpx;
  height: 264rpx;
  flex-shrink: 0;
}

.legend-list {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 24rpx;
  padding-left: 14rpx;
  box-sizing: border-box;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  font-size: 24rpx;
  line-height: 1.2;
}

.legend-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-label {
  color: #343943;
  min-width: 112rpx;
}

.legend-value {
  color: #344054;
}
</style>
