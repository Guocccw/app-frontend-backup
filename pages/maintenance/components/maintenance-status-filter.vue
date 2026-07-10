<template>
  <view class="status-filter">
    <view class="status-row">
      <view v-for="option in options" :key="option.key" class="status-chip"
        :class="{ 'status-chip--active': modelValue === option.key }" @click="$emit('update:modelValue', option.key)">
        <text>{{ option.label }}</text>
        <text v-if="showCount && option.key !== 'ALL' && Number(option.count || 0) > 0" class="status-chip__count">
          {{ option.count }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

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
.status-filter {
  width: 100%;
  padding: 12rpx 24rpx 0;
  background: #f5f5f5;
  box-sizing: border-box;
}

.status-row {
  width: 100%;
  height: 78rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14rpx;
  box-sizing: border-box;
}

.status-chip {
  position: relative;
  flex: 1 0 0;
  min-width: 0;
  height: 62rpx;
  padding: 0;
  border-radius: 46rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  color: #5f5f5f;
  font-size: 28rpx;
  background: transparent;
  border: 0;
  box-sizing: border-box;
}

.status-chip--active {
  color: #1778fd;
  font-weight: 600;
  background: rgba(38, 58, 95, 0.05);
}

.status-chip__count {
  position: absolute;
  top: -8rpx;
  right: 2rpx;
  min-width: 36rpx;
  height: 28rpx;
  padding: 0 8rpx;
  border-radius: 16rpx;
  background: #ff5252;
  color: #ffffff;
  font-size: 20rpx;
  line-height: 28rpx;
  text-align: center;
  font-weight: 500;
}
</style>
