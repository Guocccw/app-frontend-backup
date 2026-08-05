<template>
  <view v-if="modalStateRef.visible" class="custom-confirm-mask" @touchmove.stop.prevent>
    <view class="custom-confirm-container" :class="{ 'notice-container': modalStateRef.type === 'notice' }" @tap.stop>
      <template v-if="modalStateRef.type === 'notice'">
        <view class="notice-icon" :class="`notice-icon--${modalStateRef.status}`">
          {{ modalStateRef.status === 'success' ? '✓' : modalStateRef.status === 'error' ? '!' : 'i' }}
        </view>
        <view class="notice-title">{{ modalStateRef.title }}</view>
        <view class="notice-content">{{ modalStateRef.content }}</view>
      </template>
      <template v-else>
        <view class="custom-confirm-title">{{ modalStateRef.title }}</view>
        <view class="custom-confirm-content">{{ modalStateRef.content }}</view>
      </template>
      <view class="custom-confirm-footer" :class="{ 'single-btn': modalStateRef.type !== 'confirm' }">
        <view v-if="modalStateRef.type === 'confirm'" class="custom-confirm-btn cancel" hover-class="btn-hover"
          @click.stop="handleCancel">
          {{ modalStateRef.cancelText }}
        </view>
        <view class="custom-confirm-btn confirm" hover-class="btn-hover"
          :style="modalStateRef.confirmColor ? { color: modalStateRef.confirmColor } : {}" @click.stop="handleConfirm">
          {{ modalStateRef.confirmText }}
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { getModalState, closeModal } from '@/utils/modal.js';

// 直接使用 ref，不需要 computed 包装
const modalStateRef = getModalState();

const handleConfirm = () => {
  console.log('[GlobalModal] 点击了确认按钮');
  closeModal(true);
};

const handleCancel = () => {
  console.log('[GlobalModal] 点击了取消按钮');
  closeModal(false);
};
</script>

<style lang="scss" scoped>
.custom-confirm-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 11000;
  animation: fadeIn 0.2s ease;
}

.custom-confirm-container {
  width: 80%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 24rpx;
  overflow: hidden;
  animation: slideUp 0.3s ease;
}

.notice-container {
  padding-top: $globalModalNoticePaddingTop;
}

.notice-icon {
  width: $globalModalNoticeIconSize;
  height: $globalModalNoticeIconSize;
  margin: 0 auto $globalModalNoticeIconGap;
  border-radius: 50%;
  color: $uni-text-color-inverse;
  font-size: $globalModalNoticeIconFontSize;
  line-height: $globalModalNoticeIconSize;
  text-align: center;
  font-weight: 600;
}

.notice-icon--success {
  background: $uni-color-success;
}

.notice-icon--error {
  background: $uni-color-error;
}

.notice-icon--info {
  background: $uni-color-primary;
}

.notice-title {
  padding: 0 $globalModalNoticeTitlePaddingX $globalModalNoticeTitlePaddingBottom;
  color: $textColor;
  font-size: $globalModalNoticeTitleSize;
  font-weight: 600;
  line-height: $globalModalNoticeTitleLineHeight;
  text-align: center;
}

.notice-content {
  padding: 0 $globalModalNoticeContentPaddingX $globalModalNoticeContentPaddingBottom;
  color: $selectColor;
  font-size: $globalModalNoticeContentSize;
  line-height: $globalModalNoticeContentLineHeight;
  text-align: center;
  word-break: break-word;
}

.custom-confirm-title {
  padding: 40rpx 40rpx 20rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  text-align: center;
}

.custom-confirm-content {
  padding: 0 40rpx 40rpx;
  color: #666;
  text-align: center;
  font-size: 28rpx;
  line-height: 1.6;
}

.custom-confirm-footer {
  display: flex;
  border-top: 1rpx solid #eee;
}

.custom-confirm-footer.single-btn {
  justify-content: center;
}

.custom-confirm-btn {
  flex: 1;
  padding: 28rpx 0;
  font-size: 30rpx;
  text-align: center;
  background: #fff;
}

.custom-confirm-btn.cancel {
  border-right: 1rpx solid #eee;
  color: #666;
}

.custom-confirm-btn.confirm {
  color: #006FFF;
  font-weight: 500;
}

.btn-hover {
  background: #f5f5f5;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(20rpx);
    opacity: 0;
  }

  to {
    transform: translateY(0);
    opacity: 1;
  }
}
</style>
