<template>
  <view v-if="visible" class="modal-mask" @touchmove.stop.prevent>
    <div class="modal-container">
      <div class="modal-title">{{ title }}</div>
      <div class="modal-content">{{ content }}</div>
      <div class="modal-footer">
        <button class="btn cancel" @click="handleCancel">{{ cancelText }}</button>
        <button class="btn confirm" @click="handleConfirm">{{ confirmText }}</button>
      </div>
    </div>
  </view>
</template>

<script setup>
const props = defineProps({
  visible: Boolean,
  title: { type: String, default: '提示' },
  content: { type: String, default: '' },
  cancelText: { type: String, default: '取消' },
  confirmText: { type: String, default: '确定' }
});

const emit = defineEmits(['confirm', 'cancel']);

const handleCancel = () => emit('cancel');
const handleConfirm = () => emit('confirm');
</script>

<style scoped>
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-container {
  width: 80%;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
}

.modal-title {
  padding: 20px 20px 10px;
  font-weight: bold;
  text-align: center;
}

.modal-content {
  padding: 0 20px 20px;
  color: #666;
  text-align: center;
  font-size: 14px;
}

.modal-footer {
  display: flex;
  border-top: 1px solid #eee;
}

.btn {
  flex: 1;
  padding: 12px;
  font-size: 16px;
  background: #fff;
  border: none;
  border-radius: 0;
}

.btn::after {
  border: none;
}

/* 去掉 uni-app 默认按钮边框 */
.cancel {
  border-right: 1px solid #eee;
  color: #333;
}

.confirm {
  color: #007aff;
  /* 你喜欢的颜色 */
  font-weight: bold;
}
</style>
