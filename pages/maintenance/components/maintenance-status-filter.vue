<template>
  <scroll-view scroll-x class="status-scroll" show-scrollbar="false">
    <view class="status-row">
      <view
        v-for="option in options"
        :key="option.key"
        class="status-chip"
        :class="{ 'status-chip--active': modelValue === option.key }"
        @click="$emit('update:modelValue', option.key)"
      >
        <text>{{ option.label }}</text>
        <text v-if="showCount" class="status-chip__count">{{ option.count || 0 }}</text>
      </view>
    </view>
  </scroll-view>
</template>

<script setup>
defineProps({
  modelValue: {
    type: String,
    default: 'ALL',
  },
  options: {
    type: Array,
    default: () => [],
  },
  showCount: {
    type: Boolean,
    default: true,
  },
});

defineEmits(['update:modelValue']);
</script>

<style lang="scss" scoped>
.status-scroll {
  width: 100%;
  white-space: nowrap;
}

.status-row {
  display: inline-flex;
  gap: 16rpx;
  padding: 4rpx 0;
}

.status-chip {
  height: 60rpx;
  padding: 0 24rpx;
  border-radius: 30rpx;
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  color: #59657d;
  font-size: 26rpx;
  background: #ffffff;
  border: 1rpx solid #dde5f2;
}

.status-chip--active {
  color: #ffffff;
  background: #1677ff;
  border-color: #1677ff;
  font-weight: 600;
}

.status-chip__count {
  font-size: 24rpx;
}
</style>
