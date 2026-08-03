import { ref } from 'vue';
import { $t } from '@/locale';

/**
 * 全局弹窗实例管理器
 * 使用响应式变量控制弹窗显示
 */
const modalState = ref({
  visible: false,
  type: 'confirm', // 'confirm' | 'info' | 'notice'
  title: '',
  content: '',
  status: 'info', // 'info' | 'success' | 'error'
  cancelText: $t('common.cancel'),
  confirmText: $t('common.ok'),
  confirmColor: '',
});

const modalQueue = [];
let activeModal = null;

/**
 * 按顺序激活弹窗请求，避免多个接口同时报错时后一个提示覆盖前一个提示。
 */
function activateNextModal() {
  if (activeModal || modalQueue.length === 0) return;

  activeModal = modalQueue.shift();
  const request = activeModal;
  modalState.value.visible = true;
  modalState.value.type = request.type;
  modalState.value.title = request.title;
  modalState.value.content = request.content;
  modalState.value.status = request.status || 'info';
  modalState.value.cancelText = request.cancelText || $t('common.cancel');
  modalState.value.confirmText = request.confirmText || $t('common.ok');
  modalState.value.confirmColor = request.confirmColor || '';
}

function enqueueModal(request) {
  // 同一错误在并发请求中可能重复触发，只保留当前/队列中的一条提示。
  if (
    request.type === 'notice' &&
    ((activeModal?.type === 'notice' && activeModal.content === request.content) ||
      modalQueue.some(item => item.type === 'notice' && item.content === request.content))
  ) {
    return Promise.resolve({ confirm: true });
  }

  return new Promise(resolve => {
    modalQueue.push({ ...request, resolve });
    activateNextModal();
  });
}

/**
 * 显示确认弹窗
 * @param {Object} options - 配置项
 * @returns {Promise<{confirm: boolean, cancel: boolean}>}
 */
export function showConfirmModal(options = {}) {
  return enqueueModal({
    type: 'confirm',
    title: options.title,
    content: options.content,
    cancelText: options.cancelText || $t('common.cancel'),
    confirmText: options.confirmText || $t('common.confirm'),
    confirmColor: options.confirmColor || '',
    success: options.success,
  });
}

/**
 * 显示信息弹窗（单按钮）
 * @param {Object} options - 配置项
 * @returns {Promise<{confirm: boolean}>}
 */
export function showInfoModal(options = {}) {
  return enqueueModal({
    type: 'info',
    title: options.title || $t('common.tip'),
    content: options.content || '',
    confirmText: options.confirmText || $t('common.ok'),
    success: options.success,
  });
}

/**
 * 替代原生 Toast 的统一提示弹框。
 * 兼容原 Toast 的 title/icon 参数，但使用项目自己的可读弹框展示完整文案。
 */
export function showNoticeModal(options = {}) {
  const status = options.icon === 'success' ? 'success' : options.icon === 'error' ? 'error' : 'info';
  const content = options.content || options.message || options.title || '';

  return enqueueModal({
    type: 'notice',
    title: options.dialogTitle || $t('common.tip'),
    content: String(content),
    status,
    confirmText: options.confirmText || $t('common.ok'),
    success: options.success,
  });
}

/**
 * 关闭弹窗
 * @param {boolean} confirmed - 是否点击了确认按钮
 */
export function closeModal(confirmed = false) {
  if (!activeModal) return;

  const request = activeModal;
  const result =
    request.type === 'confirm'
      ? { confirm: confirmed, cancel: !confirmed }
      : { confirm: true };
  if (request.success) {
    request.success(result);
  }
  request.resolve(result);

  activeModal = null;
  modalState.value.visible = false;
  modalState.value.status = 'info';
  activateNextModal();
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
  showNoticeModal,
  closeModal,
  getModalState,
};
