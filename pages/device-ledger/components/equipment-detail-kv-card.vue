<template>
  <view
    class="dd-kv-card"
    :class="{ 'dd-kv-card--clickable': clickable }"
    :style="itemCardStyle"
    hover-class="dd-kv-card--hover"
    :hover-stay-time="100"
    @click="onClick"
  >
    <text v-if="title" class="dd-kv-card__title">{{ title }}</text>
    <view v-if="title" class="dd-kv-card__title-line" />
    <view
      v-for="(row, index) in rows"
      :key="`${row.labelKey || row.label}-${index}`"
      class="dd-kv-row"
      :class="{ 'dd-kv-row--multiline': row.multiline }"
    >
      <text class="dd-kv-label">{{ row.label || $t(row.labelKey) }}</text>
      <text class="dd-kv-value" :class="{ 'dd-kv-value--multiline': row.multiline }">{{ row.value }}</text>
    </view>
    <view v-if="abnormal" class="dd-kv-card__badge">{{ $t('device.detail.patrolAbnormal') }}</view>
  </view>
</template>

<script setup>
import { EQUIPMENT_LEDGER_ITEM_CARD_BG_STYLE } from '../utils/equipment-detail.js';

const itemCardStyle = EQUIPMENT_LEDGER_ITEM_CARD_BG_STYLE;

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  rows: {
    type: Array,
    default: () => [],
  },
  abnormal: {
    type: Boolean,
    default: false,
  },
  clickable: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['click']);

function onClick() {
  if (!props.clickable) return;
  emit('click');
}
</script>

<style lang="scss" scoped>
.dd-kv-card {
  position: relative;
  margin-bottom: 20rpx;
  padding: 28rpx;
  background-color: transparent;
  box-shadow: none;
}

.dd-kv-card--clickable.dd-kv-card--hover {
  opacity: 0.92;
}

.dd-kv-card__title {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: #1677ff;
  line-height: 40rpx;
  word-break: break-all;
}

.dd-kv-card__title-line {
  height: 1rpx;
  background: #f0f0f0;
  margin: 12rpx 0 16rpx;
}

.dd-kv-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 12rpx;

  &:first-of-type {
    margin-top: 0;
  }
}

.dd-kv-row--multiline {
  align-items: flex-start;
}

.dd-kv-label {
  flex-shrink: 0;
  min-width: 140rpx;
  font-size: 26rpx;
  color: #666666;
  line-height: 38rpx;
}

.dd-kv-value {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: #333333;
  line-height: 38rpx;
  text-align: right;
  word-break: break-all;
}

.dd-kv-value--multiline {
  /* 长文本左右布局：右侧约 70% 宽度换行，对齐旧版 overFont / word-break */
  flex: 0 1 70%;
  max-width: 70%;
  text-align: right;
  word-break: break-all;
  white-space: pre-wrap;
}

.dd-kv-card__badge {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  background: rgba(250, 84, 84, 0.12);
  color: #fa5454;
  font-size: 22rpx;
  line-height: 30rpx;
}
</style>
