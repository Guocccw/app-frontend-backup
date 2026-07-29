<template>
  <view
    class="repair-risk-entry"
    :class="{ 'repair-risk-entry--added': added }"
    hover-class="repair-risk-entry--hover"
    :hover-stay-time="100"
    @click.stop="emit('click')"
  >
    <text class="repair-risk-entry__txt">{{ entryText }}</text>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  /** 已有风险控制数据时展示「已添加」态 */
  added: {
    type: Boolean,
    default: false,
  },
});

const { t } = useI18n();
const emit = defineEmits(['click']);

const entryText = computed(() =>
  props.added
    ? t('repair.repairTaskRiskControlAdded')
    : t('repair.repairTaskRiskControl')
);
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

.repair-risk-entry__txt {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 128rpx;
  height: 48rpx;
  padding: 0 16rpx;
  font-size: 24rpx;
  color: $uni-color-warning;
  line-height: 34rpx;
  border-radius: 4rpx;
  background: rgba($uni-color-warning, 0.12);
  box-sizing: border-box;
}

.repair-risk-entry--added .repair-risk-entry__txt {
  color: $mainColor;
  background: rgba($mainColor, 0.12);
}
</style>
