<template>
  <view class="energy-card" :class="cardClass">
    <view v-if="title || $slots.title" class="energy-card__title">
      <slot name="title">
        <text>{{ title }}</text>
      </slot>
    </view>
    <slot></slot>
  </view>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: '',
  },
  cardClass: {
    type: [String, Array, Object],
    default: '',
  },
});
</script>

<style scoped lang="scss">
.energy-card {
  margin: 0 24rpx 24rpx;
  background: #FFF;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: none;
}

.energy-card__title {
  font-size: 28rpx;
  font-weight: 600;
  color: #2F2F2F;
  margin-bottom: 32rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
