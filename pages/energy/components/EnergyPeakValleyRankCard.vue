<template>
  <energy-card card-class="price-rank-card">
    <view class="card-title">{{
      $t('energy.energyEnergyElectricityAnalysis.b65bf0')
    }}</view>
    <view class="rank-list">
      <view
        v-for="(item, index) in priceRankList"
        :key="index"
        class="rank-item"
      >
        <view class="rank-number">{{ index + 1 }}</view>
        <view class="rank-content">
          <view class="rank-header">
            <text class="rank-name">{{ item.name }}</text>
            <view class="rank-value-row">
              <text class="rank-value">{{ formatNumber(item.price) }}</text>
              <text class="rank-unit">元/kWh</text>
            </view>
          </view>
          <view class="rank-progress">
            <view
              class="rank-progress-bar"
              :style="{ width: item.percent + '%' }"
            ></view>
          </view>
        </view>
      </view>
    </view>
  </energy-card>
</template>

<script setup>
import EnergyCard from '@/components/energy-card/energy-card.vue';

defineProps({
  priceRankList: {
    type: Array,
    default: () => [],
  },
  formatNumber: {
    type: Function,
    required: true,
  },
});
</script>

<style scoped lang="scss">
.card-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #2f2f2f;
  margin-bottom: 32rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  width: 100%;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 32rpx;
  width: 100%;
  min-height: 158rpx;
  padding: 32rpx;
  box-sizing: border-box;
  border-radius: 16rpx;
  background-image: url('/static/image/home-energy/energy-peak-valley-stats-bg.png');
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;

  &:last-child {
    border-bottom: none;
  }
}

.rank-number {
  width: 40rpx;
  height: 40rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  border-radius: 8rpx;
  background: #d1e0ff;
  color: #2f2f2f;
  font-family: 'YouSheBiaoTiHei';
  font-size: 28rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 40rpx;
}

.rank-content {
  flex: 1;
  min-width: 0;
}

.rank-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 14rpx;
}

.rank-name {
  color: #2f2f2f;
  font-family: 'PingFang SC';
  font-size: 24rpx;
  font-style: normal;
  font-weight: 500;
  line-height: 40rpx;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-value-row {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
  flex-shrink: 0;
}

.rank-value {
  font-size: 28rpx;
  font-weight: 600;
  color: #255cf4;
}

.rank-unit {
  font-size: 20rpx;
  color: #999;
}

.rank-progress {
  height: 12rpx;
  width: 100%;
  background: rgba(37, 92, 244, 0.08);
  border-radius: 8rpx;
  overflow: hidden;
}

.rank-progress-bar {
  height: 100%;
  background: #255cf4;
  border-radius: 8rpx;
  transition: width 0.3s ease;
}
</style>
