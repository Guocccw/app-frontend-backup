<template>
  <view class="ec-card safe-algorithm-alarm-card">
    <text class="safe-algorithm-alarm-card__title">{{
      $t('ehs.cockpit.algorithmAlarmTitle')
    }}</text>
    <view class="safe-algorithm-alarm-card__row">
      <view
        v-for="item in items"
        :key="item.key"
        class="safe-algorithm-alarm-card__item"
      >
        <view class="safe-algorithm-alarm-card__icon" :class="item.iconClass">
          <u-icon :name="item.iconName" :color="item.iconColor" size="28" />
        </view>
        <text class="safe-algorithm-alarm-card__label">{{ item.label }}</text>
        <text class="safe-algorithm-alarm-card__count">{{ item.count }}</text>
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
});
</script>

<style lang="scss" scoped>
.safe-algorithm-alarm-card__title {
  display: block;
  margin-bottom: 24rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.safe-algorithm-alarm-card__row {
  display: flex;
  align-items: stretch;
  gap: 16rpx;
}

.safe-algorithm-alarm-card__item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.safe-algorithm-alarm-card__icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.safe-algorithm-alarm-card__icon--helmet {
  background: #eaf2ff;
}

.safe-algorithm-alarm-card__icon--intrusion {
  background: #f3efff;
}

.safe-algorithm-alarm-card__icon--ppe {
  background: #fff1f0;
}

.safe-algorithm-alarm-card__label {
  font-size: 24rpx;
  color: #666;
  line-height: 30rpx;
  text-align: center;
}

.safe-algorithm-alarm-card__count {
  font-size: 36rpx;
  font-weight: 500;
  color: #2f2f2f;
  line-height: 48rpx;
}
</style>
