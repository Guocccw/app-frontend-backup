<template>
  <view class="rpe-tabs">
    <view
      v-for="tab in tabs"
      :key="tab.key"
      class="rpe-tab"
      :class="{ 'rpe-tab--active': activeTabKey === tab.key }"
      hover-class="rpe-tab--hover"
      :hover-stay-time="100"
      @click="$emit('change', tab.key)"
    >
      <text class="rpe-tab-txt">{{ tab.label }}</text>
    </view>
  </view>
</template>

<script setup>
defineProps({
  tabs: { type: Array, default: () => [] },
  activeTabKey: { type: String, default: 'audit' },
});

defineEmits(['change']);
</script>

<style lang="scss" scoped>
.rpe-tabs {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  background-color: #ffffff;
  border-bottom: 1rpx solid $borderLightColor;
}

.rpe-tab {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.rpe-tab-txt {
  font-size: 30rpx;
  color: $selectColor;
  line-height: 42rpx;
}

.rpe-tab--active .rpe-tab-txt {
  color: $mainColor;
  font-weight: 600;
}

.rpe-tab--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 80rpx;
  height: 6rpx;
  background-color: $mainColor;
  border-radius: 6rpx 6rpx 0 0;
}

.rpe-tab--hover {
  opacity: 0.88;
}
</style>
