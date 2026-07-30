<template>
  <view class="report-card" @click="$emit('click', item)">
    <view class="report-title">
      <text>【{{ item.code }}】</text>
      <text>{{ item.name }}</text>
    </view>

    <view class="gauge">
      <app-echart class="gauge-chart" :option="item.chartOption"></app-echart>
      <view class="gauge-text">
        <text class="gauge-text__label">{{ item.gaugeLabel }}</text>
        <text class="gauge-text__value">{{ item.runRateText }}</text>
        <text class="gauge-text__sub">{{ $t('energy.noLoadPower') }}  {{ item.idlePower }} kWh</text>
      </view>
    </view>

    <view class="status-list">
      <view v-for="row in item.statusRows" :key="row.label + row.color" class="status-row">
        <text class="status-label" :style="{ color: row.color }">{{ row.label }}</text>
        <text class="status-value">{{ row.valueText }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppEchart from '@/components/app-echart/app-echart.vue';

defineProps({
  item: { type: Object, required: true }
});

defineEmits(['click']);
</script>

<style scoped lang="scss">
.report-card {
  margin: 0 22rpx 20rpx;
  padding: 26rpx 32rpx 24rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.report-title {
  display: flex;
  align-items: center;
  gap: 16rpx;
  font-size: 26rpx;
  line-height: 40rpx;
  font-weight: 600;
  color: #333333;
}

.gauge {
  position: relative;
  width: 100%;
  height: 300rpx;
  margin: 22rpx auto 4rpx;
  overflow: hidden;
}

.gauge-chart {
  position: absolute;
}

.gauge-text {
  position: absolute;
  left: 0;
  right: 0;
  top: 116rpx;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
}

.gauge-text__label {
  font-size: 26rpx;
  line-height: 36rpx;
  color: #666666;
}

.gauge-text__value {
  margin-top: 8rpx;
  font-size: 44rpx;
  line-height: 56rpx;
  font-weight: 600;
  color: #333333;
}

.gauge-text__sub {
  margin-top: 26rpx;
  font-size: 26rpx;
  line-height: 36rpx;
  color: #777777;
}

.status-list {
  width: 520rpx;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.status-row {
  min-height: 66rpx;
  padding: 14rpx 28rpx;
  border: 1rpx solid rgba(22, 119, 255, 0.12);
  border-radius: 12rpx;
  background: linear-gradient(180deg, rgba(22, 119, 255, 0.07) 0%, rgba(255, 255, 255, 0.14) 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  box-sizing: border-box;
}

.status-label {
  flex: 0 0 auto;
  font-size: 24rpx;
  line-height: 36rpx;
}

.status-value {
  flex: 1;
  min-width: 0;
  text-align: right;
  font-size: 24rpx;
  line-height: 36rpx;
  color: #777777;
  overflow-wrap: anywhere;
  word-break: break-all;
}
</style>
