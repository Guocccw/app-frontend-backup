<template>
  <view class="eqt-att-card" :style="itemCardStyle">
    <view class="eqt-att-card__row">
      <text class="eqt-att-card__label">{{ $t('device.detail.attrName') }}</text>
      <view class="eqt-att-card__value-wrap">
        <text class="eqt-att-card__value">{{ item.name }}</text>
        <text v-if="item.unit" class="eqt-att-card__unit">{{ item.unit }}</text>
      </view>
    </view>
    <view class="eqt-att-card__row eqt-att-card__row--value">
      <text class="eqt-att-card__label">{{ $t('device.detail.attrValue') }}</text>
      <text class="eqt-att-card__value eqt-att-card__value--strong">{{ item.value }}</text>
    </view>
  </view>
</template>

<script setup>
import { EQUIPMENT_LEDGER_ITEM_CARD_BG_STYLE } from '../utils/equipment-detail.js';

defineProps({
  item: {
    type: Object,
    default: () => ({}),
  },
});

const itemCardStyle = EQUIPMENT_LEDGER_ITEM_CARD_BG_STYLE;
</script>

<style lang="scss" scoped>
.eqt-att-card {
  position: relative;
  margin-bottom: 24rpx;
  padding: 0 32rpx;
  background-color: transparent;
  box-shadow: none;
  overflow: hidden;
}

.eqt-att-card__row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
}

.eqt-att-card__label {
  flex-shrink: 0;
  font-size: 28rpx;
  color: #666666;
  line-height: 40rpx;
}

.eqt-att-card__value-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;
}

.eqt-att-card__value {
  font-size: 28rpx;
  color: #333333;
  line-height: 40rpx;
  text-align: right;
  word-break: break-all;
}

.eqt-att-card__value--strong {
  font-weight: 600;
}

.eqt-att-card__unit {
  font-size: 28rpx;
  color: #666666;
  line-height: 40rpx;
}
</style>
