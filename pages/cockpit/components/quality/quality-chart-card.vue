<template>
  <view class="ck-quality-chart-card">
    <view class="ck-quality-chart-card__head">
      <view class="ck-quality-chart-card__titles">
        <text class="ck-quality-chart-card__title">{{ title }}</text>
        <text v-if="subtitle" class="ck-quality-chart-card__subtitle">
          {{ subtitle }}
        </text>
      </view>
      <slot name="head-extra" />
    </view>

    <view v-if="$slots.meta" class="ck-quality-chart-card__meta">
      <slot name="meta" />
    </view>

    <view class="ck-quality-chart-card__chart" :style="{ height: chartHeight }">
      <app-echart :option="option" />
    </view>
  </view>
</template>

<script setup>
import AppEchart from '@/components/app-echart/app-echart.vue';

defineProps({
  title: {
    type: String,
    default: '',
  },
  subtitle: {
    type: String,
    default: '',
  },
  option: {
    type: Object,
    default: () => ({}),
  },
  chartHeight: {
    type: String,
    default: '360rpx',
  },
});
</script>

<style lang="scss" scoped>
@import '../../utils/cockpit-quality-shared.scss';

.ck-quality-chart-card {
  margin: 16rpx $cockpitPagePad 8rpx;
  padding: 24rpx 16rpx 12rpx;
  border-radius: 20rpx;
  background: $qualityCardBg;
  box-shadow: 0 4rpx 18rpx rgba(44, 118, 246, 0.06);
  box-sizing: border-box;
}

.ck-quality-chart-card__head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
  padding: 0 8rpx;
}

.ck-quality-chart-card__titles {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  min-width: 0;
}

.ck-quality-chart-card__title {
  font-size: $app-font-size-lg;
  line-height: 40rpx;
  font-weight: 600;
  color: $textColor;
}

.ck-quality-chart-card__subtitle {
  font-size: $app-font-size-sm;
  line-height: 32rpx;
  color: $selectColor;
}

.ck-quality-chart-card__meta {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 12rpx 16rpx;
  margin-bottom: 16rpx;
  padding: 0 8rpx 4rpx;
}

.ck-quality-chart-card__chart {
  width: 100%;
}
</style>
