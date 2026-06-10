<template>
  <view class="chart-card">
    <view class="chart-head">
      <view class="chart-head__main">
        <text class="chart-title">{{ card.title }}</text>
        <text class="chart-subtitle">
          {{ card.seriesNames.join(' / ') || t('system.productionPanelSingleSeries') }}
        </text>
      </view>
      <text class="chart-head__badge">{{ card.chartTypeLabel }}</text>
    </view>

    <view class="chart-summary">
      <view class="summary-item">
        <text class="summary-label">{{ t('system.productionPanelLatest') }}</text>
        <text class="summary-value">{{ card.latestText }}</text>
      </view>
      <view class="summary-item">
        <text class="summary-label">{{ t('system.productionPanelMax') }}</text>
        <text class="summary-value">{{ card.maxText }}</text>
      </view>
      <view class="summary-item">
        <text class="summary-label">{{ t('system.productionPanelMin') }}</text>
        <text class="summary-value">{{ card.minText }}</text>
      </view>
    </view>

    <view v-if="card.hasData" class="chart-box">
      <l-echart ref="chartRef" class="chart"></l-echart>
    </view>

    <view v-else class="empty-chart">{{ t('system.productionPanelNoItemData') }}</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const props = defineProps({
  card: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['chart-ready']);
const chartRef = ref(null);

onMounted(() => {
  if (chartRef.value) {
    emit('chart-ready', { key: props.card.key, ref: chartRef.value });
  }
});

/**
 * 供父组件通过 ref 调用，初始化 echarts 实例
 * @param {Object} echartsLib - echarts 库
 * @param {Function} callback - 接收 chart 实例的回调
 */
function initChart(echartsLib, callback) {
  if (!chartRef.value) return;
  chartRef.value.init(echartsLib, callback);
}

defineExpose({ initChart });
</script>

<style lang="scss" scoped>
.chart-card {
  padding: 14px;
  border-radius: 8px;
  background: #fff;
}

.chart-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.chart-head__main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chart-title {
  color: #121e34;
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
}

.chart-subtitle {
  color: #7d8bbb;
  font-size: 12px;
  line-height: 18px;
}

.chart-head__badge {
  padding: 4px 8px;
  border-radius: 999px;
  background: #f0f5ff;
  color: #1778fd;
  font-size: 12px;
  line-height: 18px;
  flex-shrink: 0;
}

.chart-summary {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.summary-item {
  padding: 10px 8px;
  border-radius: 8px;
  background: #f8fafc;
}

.summary-label {
  color: #7d8bbb;
  font-size: 12px;
  line-height: 18px;
}

.summary-value {
  display: block;
  margin-top: 4px;
  color: #121e34;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
}

.chart-box {
  margin-top: 12px;
  height: 320px;
}

.chart {
  width: 100%;
  height: 100%;
}

.empty-chart {
  margin-top: 12px;
  height: 240px;
  border-radius: 8px;
  background: #f8fafc;
  color: #7d8bbb;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
