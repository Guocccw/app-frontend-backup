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
      <view class="it-tab-label-wrap">
        <text class="it-tab-txt">{{ tab.label }}</text>
        <view v-if="tab.badge > 0" class="it-tab-badge">
          <text class="it-tab-badge-txt">{{ formatBadge(tab.badge) }}</text>
        </view>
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
  padding: 0 12rpx;
  box-sizing: border-box;
}

.it-tab-label-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.it-tab-txt {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
  white-space: nowrap;
}

.it-tab--active .it-tab-txt {
  color: $mainColor;
  font-weight: 600;
}

/* 设计稿：选中项下方短粗蓝色指示条 */
.it-tab--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 8rpx;
  transform: translateX(-50%);
  width: 100%;
  height: 4rpx;
  border-radius: 6rpx;
  background-color: $mainColor;
}

.it-tab-badge {
  position: absolute;
  top: -12rpx;
  right: -30rpx;
  min-width: 36rpx;
  height: 32rpx;
  padding: 0 8rpx;
  border-radius: 16rpx;
  background: linear-gradient(
    135deg,
    $errorColor 0%,
    lighten($errorColor, 8%) 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  box-shadow: 0 2rpx 8rpx rgba($errorColor, 0.35);
}

.it-tab-badge-txt {
  font-size: 20rpx;
  color: $appLightBgColor;
  line-height: 28rpx;
  font-weight: 500;
}

.it-tab--hover {
  opacity: 0.88;
}
</style>
