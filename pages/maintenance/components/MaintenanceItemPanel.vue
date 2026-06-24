<template>
  <view class="item-panel">
    <view class="panel-header">
      <view class="panel-title-wrap">
        <text class="panel-title">{{ $t('device.repairTaskMaintItemList') }}</text>
        <text class="panel-count">{{ $t('device.maintenance.addedItemCount', { count: items.length }) }}</text>
      </view>
      <view class="add-item-btn primary" @tap="$emit('add')">
        <text>{{ $t('device.repairTaskSelectMaintItems') }}</text>
      </view>
    </view>

    <view v-if="!items.length" class="empty-items">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.45291c') }}
    </view>
    <view v-else class="item-list">
      <view v-for="item in items" :key="item.localKey" class="maint-item">
        <view class="maint-item__header">
          <view class="maint-item__title-wrap">
            <text class="dot"></text>
            <text class="maint-item__title">{{ item.description || buildDesc(item) }}</text>
          </view>
          <image class="maint-item__delete" src="/static/image/common/delete.png" mode="aspectFit"
            @tap.stop="$emit('remove-item', item.localKey)" />
        </view>
        <view class="material-row" v-for="(material, materialIndex) in item.materialRows"
          :key="`${item.localKey}-${material.materialId || materialIndex}`">
          <view class="material-name">
            <image class="material-close" src="/static/image/icon/close.svg" mode="aspectFit"
              @tap.stop="$emit('remove-material', item.localKey, materialIndex)" />
            <text class="material-label">{{ material.name }}</text>
          </view>
          <view class="material-amount-wrap">
            <input v-model="material.amount" class="material-input material-amount" type="digit"
              :placeholder="$t('device.maintenance.inputQuantity')" />
            <text v-if="material.unit && material.amount" class="material-unit">{{ material.unit }}</text>
          </view>
        </view>
        <view class="add-material" @tap="$emit('add-material', item.localKey)">{{
          $t('device.maintenance.maintenanceMaintenanceDispatch.014f19') }}</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { buildMaintItemDescription } from '../utils/equipment-maint-item.js';

const props = defineProps({
  items: { type: Array, default: () => [] },
  equipment: { type: Object, default: null },
});
defineEmits(['add', 'remove-item', 'remove-material', 'add-material']);

function buildDesc(item) {
  return buildMaintItemDescription(props.equipment || {}, item);
}
</script>

<style lang="scss" scoped>
.item-panel {
  margin-top: 24rpx;
  background: #ffffff;
}

.panel-header {
  height: 82rpx;
  padding: 0 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f3f5fa;
}

.panel-title-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-right: 16rpx;
}

.panel-title {
  color: #333333;
  font-size: 28rpx;
  font-weight: 600;
  flex-shrink: 0;
}

.panel-count {
  color: #999999;
  font-size: 24rpx;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.add-item-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 58rpx;
  padding: 0 20rpx;
  border-radius: 6rpx;
  color: #1778fd;
  font-size: 26rpx;
}

.add-item-btn.primary {
  color: #ffffff;
  background: #1778fd;
}

.empty-items {
  padding: 46rpx 24rpx;
  text-align: center;
  color: #a6b0c0;
  font-size: 26rpx;
}

.item-list {
  display: flex;
  padding: 24rpx;
  flex-direction: column;
  align-items: flex-start;
  gap: 24rpx;
  align-self: stretch;
  background: #FFF;
}

.maint-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8rpx;
  align-self: stretch;
  background: #fff;
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.maint-item:last-child {
  border-bottom: 0;
}

.maint-item__header {
  min-height: 44rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.maint-item__title-wrap {
  display: flex;
  align-items: center;
  min-width: 0;
  flex: 1;
  gap: 10rpx;
}

.dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: #1778fd;
  flex-shrink: 0;
}

.maint-item__title {
  color: #2f2f2f;
  font-size: 14px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: "PingFang SC";
}

.maint-item__delete {
  width: 36rpx;
  height: 36rpx;
  margin-left: 16rpx;
  flex-shrink: 0;
}

.material-row {
  min-height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  width: 100%;
  box-sizing: border-box;
}

.material-name {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.material-close {
  width: 30rpx;
  height: 30rpx;
  flex-shrink: 0;
  transform: translateY(4rpx);
}

.material-label {
  min-width: 0;
  flex: 1;
  color: #333333;
  font-size: 30rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.9;
}

.material-input {
  min-width: 0;
  flex: 1;
  color: #333333;
  font-size: 30rpx;
}

.material-amount-wrap {
  flex: 0 0 220rpx;
  width: 220rpx;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 0;
}

.material-amount {
  flex: 0 1 auto;
  width: 150rpx;
  text-align: right;
}

.material-unit {
  color: #333333a5;
  font-size: 30rpx;
  line-height: 42rpx;
  flex-shrink: 0;
  margin-left: 7rpx;
}

.add-material {
  margin-top: 8rpx;
  color: #1778fd;
  font-size: 28rpx;
  line-height: 40rpx;
}
</style>
