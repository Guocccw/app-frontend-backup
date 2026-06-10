<template>
  <energy-card :title="$t('energy.enterpriseEnergyStructure')" class="energy-struct-card">
    <view class="pie-container">
      <l-echart ref="pieChartRef"></l-echart>
    </view>

    <view class="list-card" v-for="(item, index) in listData" :key="index">
      <view class="list-header">
        <text class="list-title">{{ item.name }}</text>
        <text class="list-unit">{{ item.unit || $t('energy.unit') }}</text>
      </view>

      <view class="list-rate-row">
        <image
          class="rate-icon"
          :src="item.isUp ? '/static/image/home-energy/energy-trend-up.svg' : '/static/image/home-energy/energy-trend-down.svg'"
          mode="aspectFit"
        />
        <text :class="['rate-val', item.isUp ? 'up' : 'down']">
          {{ item.rate }}%
        </text>
        <text class="rate-label">{{ $t('energy.ringGrowth') }}</text>
      </view>

      <view class="progress-row">
        <text class="progress-label">{{ $t('energy.currentPeriod') }}</text>
        <view class="progress-bg">
          <view class="progress-bar current" :style="{ width: item.currentPercent + '%' }"></view>
        </view>
        <text class="progress-value">{{ item.current }}</text>
      </view>

      <view class="progress-row">
        <text class="progress-label">{{ $t('energy.previousPeriod') }}</text>
        <view class="progress-bg">
          <view class="progress-bar prev" :style="{ width: item.prevPercent + '%' }"></view>
        </view>
        <text class="progress-value">{{ item.prev }}</text>
      </view>
    </view>
  </energy-card>
</template>

<script setup>
import { ref, nextTick } from 'vue';
import * as echarts from 'echarts';
import EnergyCard from '@/components/energy-card/energy-card.vue';

defineProps({
  listData: { type: Array, default: () => [] }
});

const pieChartRef = ref(null);

/**
 * 供父组件调用，刷新饼图
 */
const refreshPie = (pieOption) => {
  nextTick(() => {
    setTimeout(() => {
      if (pieChartRef.value) {
        pieChartRef.value.init(echarts, chart => {
          chart.setOption(pieOption);
        });
      }
    }, 100);
  });
};

defineExpose({ refreshPie });
</script>

<style scoped lang="scss">
.pie-container {
  height: 440rpx;
  margin-bottom: 40rpx;
}

.list-card {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: 32rpx;
  border-radius: 16rpx;
  border: 2rpx solid #FFF;
  background: linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%);
  box-shadow: 0 8rpx 20rpx 0 rgba(0, 0, 0, 0.04);
  margin-bottom: 24rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .list-title {
    font-size: 28rpx;
    font-weight: 500;
    color: #2F2F2F;
  }

  .list-unit {
    font-size: 24rpx;
    color: #666;
  }
}

.list-rate-row {
  display: flex;
  align-items: center;
  gap: 12rpx;

  .rate-icon {
    width: 32rpx;
    height: 32rpx;
    flex: 0 0 32rpx;
  }

  .rate-val {
    font-size: 32rpx;
    font-weight: 500;
  }

  .rate-label {
    font-size: 24rpx;
    color: #666;
  }

  .up {
    color: #EB5344;
  }

  .down {
    color: #10B981;
  }
}

.progress-row {
  display: flex;
  align-items: center;
}

.progress-label {
  width: 60rpx;
  font-size: 24rpx;
  color: #2F2F2F;
}

.progress-bg {
  flex: 1;
  height: 12rpx;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 8rpx;
  margin: 0 24rpx;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  border-radius: 8rpx;

  &.current {
    background: #255CF4;
  }

  &.prev {
    background: #38D0D0;
  }
}

.progress-value {
  width: 95rpx;
  font-size: 22rpx;
  color: #666;
  text-align: right;
}
</style>
