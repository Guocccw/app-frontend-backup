<template>
  <!-- 对齐归档 list-pop：底部圆角列表，点选即关，文案居中 -->
  <u-popup
    :show="show"
    mode="bottom"
    :round="16"
    :safe-area-inset-bottom="true"
    @close="emit('close')"
  >
    <view class="riop">
      <view
        v-for="item in options"
        :key="item.value"
        class="riop-item"
        hover-class="riop-item--hover"
        :hover-stay-time="100"
        @click="onSelect(item)"
      >
        <text class="riop-item-txt">{{ item.label }}</text>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { IN_OUT_OPTIONS } from '../utils/repair-info-constants.js';

defineProps({
  show: { type: Boolean, default: false },
  options: {
    type: Array,
    default: () => IN_OUT_OPTIONS,
  },
});

const emit = defineEmits(['close', 'select']);

const onSelect = item => {
  if (!item) {
    return;
  }
  emit('select', item);
};
</script>

<style lang="scss" scoped>
.riop {
  padding: 8rpx 0 calc(8rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-sizing: border-box;
}

.riop-item {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100rpx;
  padding: 24rpx 32rpx;
  box-sizing: border-box;
}

.riop-item--hover {
  background-color: rgba(0, 0, 0, 0.04);
}

.riop-item-txt {
  font-size: 32rpx;
  color: $textColor;
  line-height: 44rpx;
  text-align: center;
}
</style>
