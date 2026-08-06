import { ref } from 'vue';
import { $t } from '@/locale';

/**
 * 全局弹窗实例管理器
 * 使用响应式变量控制弹窗显示
 */
const modalState = ref({
  visible: false,
  type: 'confirm', // 'confirm' | 'info' | 'notice' | 'notice-modal'
  title: '',
  content: '',
  status: 'info', // 'info' | 'success' | 'error'
  cancelText: $t('common.cancel'),
  confirmText: $t('common.ok'),
  confirmColor: '',
});

const modalQueue = [];
let activeModal = null;
let noticeTimer = null;

const DEFAULT_NOTICE_DURATION = 3000;

function clearNoticeTimer() {
  if (noticeTimer) {
    clearTimeout(noticeTimer);
    noticeTimer = null;
  }
}

function resolveNoticeDuration(duration) {
  const value = Number(duration);
  return Number.isFinite(value) && value > 0 ? value : DEFAULT_NOTICE_DURATION;
}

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

  // notice 是非阻塞提示，只在顶部展示几秒；确认/信息弹窗仍然等待用户操作。
  if (request.type === 'notice') {
    clearNoticeTimer();
    noticeTimer = setTimeout(() => closeModal(true), request.duration);
  }
}

function enqueueModal(request) {
  // 同一错误在并发请求中可能重复触发，只保留当前/队列中的一条提示。
  if (
    (request.type === 'notice' || request.type === 'notice-modal') &&
    ((activeModal?.type === 'notice' && activeModal.content === request.content) ||
      (activeModal?.type === 'notice-modal' && activeModal.content === request.content) ||
      modalQueue.some(
        item =>
          (item.type === 'notice' || item.type === 'notice-modal') &&
          item.content === request.content
      ))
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
 * 替代原生 Toast 的顶部自动消失提示。
 * 兼容原 Toast 的 title/icon/duration 参数；需要用户确认时传 modal: true。
 */
export function showNoticeModal(options = {}) {
  const status = options.icon === 'success' ? 'success' : options.icon === 'error' ? 'error' : 'info';
  const content = options.content || options.message || options.title || '';

  return enqueueModal({
    // 旧 Toast 替换调用默认采用顶部自动消失提示；确实需要用户确认时显式传 modal。
    type: options.modal === true ? 'notice-modal' : 'notice',
    title: options.dialogTitle || $t('common.tip'),
    content: String(content),
    status,
    confirmText: options.confirmText || $t('common.ok'),
    duration: resolveNoticeDuration(options.duration),
    success: options.success,
  });
}

/**
 * 关闭弹窗
 * @param {boolean} confirmed - 是否点击了确认按钮
 */
export function closeModal(confirmed = false) {
  if (!activeModal) return;

  clearNoticeTimer();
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
