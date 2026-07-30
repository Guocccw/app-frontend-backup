import { ref } from 'vue';
import { $t } from '@/locale';

/**
 * 全局弹窗实例管理器
 * 使用响应式变量控制弹窗显示
 */
const modalState = ref({
  visible: false,
  type: 'confirm', // 'confirm' | 'info'
  title: '',
  content: '',
  cancelText: $t('common.cancel'),
  confirmText: $t('common.ok'),
  confirmColor: '',
  resolve: null,
  success: null,
});

/**
 * 显示确认弹窗
 * @param {Object} options - 配置项
 * @returns {Promise<{confirm: boolean, cancel: boolean}>}
 */
export function showConfirmModal(options = {}) {
  return new Promise(resolve => {
    // 不要替换整个对象，而是更新属性，保持响应式引用
    modalState.value.visible = true;
    modalState.value.type = 'confirm';
    modalState.value.title = options.title;
    modalState.value.content = options.content;
    modalState.value.cancelText = options.cancelText || $t('common.cancel');
    modalState.value.confirmText = options.confirmText || $t('common.confirm');
    modalState.value.confirmColor = options.confirmColor || '';
    modalState.value.resolve = resolve;
    modalState.value.success = options.success;
  });
}

/**
 * 显示信息弹窗（单按钮）
 * @param {Object} options - 配置项
 * @returns {Promise<{confirm: boolean}>}
 */
export function showInfoModal(options = {}) {
  return new Promise(resolve => {
    // 不要替换整个对象，而是更新属性，保持响应式引用
    modalState.value.visible = true;
    modalState.value.type = 'info';
    modalState.value.title = options.title || $t('common.tip');
    modalState.value.content = options.content || '';
    modalState.value.confirmText = options.confirmText || $t('common.ok');
    modalState.value.resolve = resolve;
    modalState.value.success = options.success;
  });
}

/**
 * 关闭弹窗
 * @param {boolean} confirmed - 是否点击了确认按钮
 */
export function closeModal(confirmed = false) {
  const state = modalState.value;
  if (state.resolve) {
    const result =
      state.type === 'confirm'
        ? { confirm: confirmed, cancel: !confirmed }
        : { confirm: true };
    if (state.success) {
      state.success(result);
    }
    state.resolve(result);
  } else {
  }
  modalState.value.visible = false;
}

/**
 * 获取弹窗状态（供全局组件使用）
 */
export function getModalState() {
  return modalState;
}

export default {
  showConfirmModal,
  showInfoModal,
  closeModal,
  getModalState,
};
