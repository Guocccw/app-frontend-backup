<template>
  <view
    class="repair-risk-entry"
    hover-class="repair-risk-entry--hover"
    :hover-stay-time="100"
    @click.stop="emit('click')"
  >
    <!-- <view class="repair-risk-entry__icon" /> -->
    <text class="repair-risk-entry__txt">{{
      $t('repair.repairTaskRiskControl')
    }}</text>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

const { t: $t } = useI18n();
const emit = defineEmits(['click']);
</script>

<style lang="scss" scoped>
/* 与旧版 icon-risk-control + $uni-color-warning 文案样式对齐 */
.repair-risk-entry {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
  flex-shrink: 0;
}

.repair-risk-entry--hover {
  opacity: 0.88;
}

// .repair-risk-entry__icon {
//   width: 36rpx;
//   height: 36rpx;
//   flex-shrink: 0;
//   background-repeat: no-repeat;
//   background-position: center;
//   background-size: contain;
//   background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18'%3E%3Cpath fill='%23ffa502' d='M9 1 3 3.2v4.8c0 3.4 2.6 6.4 6 7.8 3.4-1.4 6-4.4 6-7.8V3.2L9 1zm-.6 10.2 2.8-4.8H10.2l-.6-1.6-.6 1.6H7.4l.9 1.6-.9 3.2z'/%3E%3C/svg%3E");
// }

.repair-risk-entry__txt {
  font-size: 28rpx;
  color: $uni-color-warning;
  // line-height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 24px;
  // position: absolute;
  border-radius: 2px;
  background: rgba($errorColor, 0.12);
}
</style>
