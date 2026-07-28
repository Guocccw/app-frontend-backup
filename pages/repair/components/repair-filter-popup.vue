<template>
  <u-popup :show="show" mode="bottom" round="24" @close="$emit('cancel')">
    <view class="rp-filter-popup">
      <view class="rp-filter-popup-header">
        <text class="rp-filter-popup-title">{{
          $t('repair.repairFilterTitle')
        }}</text>
        <view
          class="rp-filter-popup-close"
          hover-class="rp-filter-popup-close--active"
          :hover-stay-time="100"
          @click="$emit('cancel')"
        >
          <u-icon name="close" size="36rpx" :color="REPAIR_THEME.iconSub" />
        </view>
      </view>
      <view class="rp-filter-section">
        <view class="rp-filter-section-head">
          <view class="rp-filter-section-bar" />
          <text class="rp-filter-section-title">{{
            $t('repair.repairFilterStatus')
          }}</text>
        </view>
        <view class="rp-filter-tags">
          <view
            v-for="opt in statusOptions"
            :key="opt.value"
            class="rp-filter-tag"
            :class="{
              'rp-filter-tag--active': isStatusActive(opt.value),
            }"
            hover-class="rp-filter-tag--hover"
            :hover-stay-time="100"
            @click="$emit('select-status', opt.value)"
          >
            <text class="rp-filter-tag-txt">{{ opt.label }}</text>
            <view v-if="isStatusActive(opt.value)" class="rp-filter-tag-check">
              <u-icon name="checkmark" size="20rpx" :color="REPAIR_THEME.iconInverse" />
            </view>
          </view>
        </view>
      </view>
      <view class="rp-filter-actions">
        <view
          class="rp-filter-btn-cancel"
          hover-class="rp-filter-btn-cancel--active"
          :hover-stay-time="100"
          @click="$emit('cancel')"
        >
          <text class="rp-filter-btn-cancel-txt">{{
            $t('common.cancel')
          }}</text>
        </view>
        <view
          class="rp-filter-btn-confirm"
          hover-class="rp-filter-btn-confirm--active"
          :hover-stay-time="100"
          @click="$emit('confirm')"
        >
          <text class="rp-filter-btn-confirm-txt">{{
            $t('common.ok')
          }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';
defineProps({
  show: { type: Boolean, default: false },
  statusOptions: { type: Array, default: () => [] },
  isStatusActive: { type: Function, required: true },
});

defineEmits(['cancel', 'confirm', 'select-status']);
</script>

<style lang="scss" scoped>
.rp-filter-popup {
  background-color: $appLightBgColor;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.rp-filter-popup-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 96rpx;
  padding: 0 32rpx;
  box-sizing: border-box;
}

.rp-filter-popup-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.rp-filter-popup-close {
  position: absolute;
  right: 24rpx;
  top: 50%;
  transform: translateY(-50%);
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rp-filter-popup-close--active {
  opacity: 0.75;
}

.rp-filter-section {
  padding: 8rpx 32rpx 32rpx;
  box-sizing: border-box;
}

.rp-filter-section-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
}

.rp-filter-section-bar {
  width: 6rpx;
  height: 28rpx;
  background-color: $mainColor;
  border-radius: 3rpx;
  flex-shrink: 0;
}

.rp-filter-section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.rp-filter-tags {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
}

.rp-filter-tag {
  // 3 列等分；真机 WebView 常不支持 gap，用 margin 做间距
  width: 30%;
  height: 72rpx;
  margin-right: 5%;
  margin-bottom: 20rpx;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
  background-color: $appLightBgColor;
  border: 2rpx solid $borderLightColor;
  box-sizing: border-box;
  overflow: hidden;

  &:nth-child(3n) {
    margin-right: 0;
  }
}

.rp-filter-tag--active {
  background-color: rgba($mainColor, 0.08);
  border-color: $mainColor;

  .rp-filter-tag-txt {
    color: $mainColor;
    font-weight: 500;
  }
}

.rp-filter-tag--hover {
  opacity: 0.88;
}

.rp-filter-tag-txt {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.rp-filter-tag-check {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 32rpx;
  height: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: $mainColor;
  border-radius: 12rpx 0 12rpx 0;
}

.rp-filter-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0 32rpx;
  box-sizing: border-box;
}

.rp-filter-btn-cancel,
.rp-filter-btn-confirm {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;
  box-sizing: border-box;
}

.rp-filter-btn-cancel {
  margin-right: 24rpx;
  background-color: $appLightBgColor;
  border: 2rpx solid $mainColor;
}

.rp-filter-btn-cancel--active {
  opacity: 0.88;
}

.rp-filter-btn-cancel-txt {
  font-size: 30rpx;
  color: $mainColor;
  font-weight: 500;
}

.rp-filter-btn-confirm {
  background-color: $mainColor;
}

.rp-filter-btn-confirm--active {
  opacity: 0.9;
}

.rp-filter-btn-confirm-txt {
  font-size: 30rpx;
  color: $appLightBgColor;
  font-weight: 500;
}
</style>
