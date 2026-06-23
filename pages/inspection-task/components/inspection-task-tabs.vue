<template>
  <view class="it-tabs">
    <view
      v-for="tab in tabs"
      :key="tab.key"
      class="it-tab"
      :class="{ 'it-tab--active': activeTabKey === tab.key }"
      hover-class="it-tab--hover"
      :hover-stay-time="100"
      @click="$emit('change', tab.key)"
    >
      <text class="it-tab-txt">{{ tab.label }}</text>
      <view v-if="tab.badge > 0" class="it-tab-badge">
        <text class="it-tab-badge-txt">{{ formatBadge(tab.badge) }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  tabs: { type: Array, default: () => [] },
  activeTabKey: { type: String, default: 'pending' },
});

defineEmits(['change']);

function formatBadge(value) {
  const num = Number(value) || 0;
  if (num > 99) return '99+';
  return String(num);
}
</script>

<style lang="scss" scoped>
.it-tabs {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 88rpx;
  padding: 0 8rpx;
  box-sizing: border-box;
}

.it-tab {
  position: relative;
  flex: 1;
  height: 88rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 0 28rpx;
  box-sizing: border-box;
}

.it-tab-txt {
  font-size: 28rpx;
  color: #666666;
  line-height: 40rpx;
  white-space: nowrap;
}

.it-tab--active .it-tab-txt {
  color: #1778fd;
  font-weight: 600;
}

.it-tab--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 10rpx;
  transform: translateX(-50%);
  width: 70%;
  height: 6rpx;
  border-radius: 6rpx;
  background-color: #1778fd;
}

.it-tab-badge {
  position: absolute;
  top: 6rpx;
  right: 16rpx;
  min-width: 36rpx;
  height: 32rpx;
  padding: 0 8rpx;
  border-radius: 16rpx;
  background-color: #ff4d4f;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.it-tab-badge-txt {
  font-size: 20rpx;
  color: #ffffff;
  line-height: 28rpx;
  font-weight: 500;
}

.it-tab--hover {
  opacity: 0.88;
}
</style>
