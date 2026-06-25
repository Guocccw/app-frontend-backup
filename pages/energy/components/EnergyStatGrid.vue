<template>
  <view
    class="energy-stat-grid"
    :class="rootClass"
    :style="{ gridTemplateColumns: `repeat(${columns}, 1fr)` }"
  >
    <view
      v-for="(item, index) in items"
      :key="item.key || item.label || index"
      class="energy-stat-grid__item"
      :class="item.className"
    >
      <text class="energy-stat-grid__label">{{ item.label }}</text>
      <view class="energy-stat-grid__value-row">
        <text class="energy-stat-grid__value" :style="{ color: item.color || '' }">
          {{ item.value }}
        </text>
        <text v-if="item.unit" class="energy-stat-grid__unit">{{ item.unit }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  items: {
    type: Array,
    default: () => [],
  },
  columns: {
    type: Number,
    default: 2,
  },
  rootClass: {
    type: [String, Array, Object],
    default: '',
  },
});
</script>

<style scoped lang="scss">
.energy-stat-grid {
  display: grid;
  gap: 24rpx;
}

.energy-stat-grid__item {
  min-height: 96rpx;
  align-self: stretch;
  border-radius: 16rpx;
  border: 2rpx solid #FFF;
  background: #FFF;
  box-shadow: 0 8rpx 20rpx 0 rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 24rpx 28rpx;
}

.energy-stat-grid__label {
  color: #2F2F2F;
  font-family: "YouSheBiaoTiHei";
  font-size: 28rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 40rpx;
  margin-bottom: 8rpx;
}

.energy-stat-grid__value-row {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.energy-stat-grid__value {
  color: #2F2F2F;
  font-family: "PingFang SC";
  font-size: 24rpx;
  font-style: normal;
  font-weight: 500;
  line-height: 40rpx;
}

.energy-stat-grid__unit {
  color: #999;
  font-size: 20rpx;
}
</style>
