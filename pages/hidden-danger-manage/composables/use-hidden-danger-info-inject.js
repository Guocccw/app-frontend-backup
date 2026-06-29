import { inject } from 'vue';

/** 隐患详情子组件统一获取页面 provide 的上下文 */
export function useHiddenDangerInfoInject() {
  const ctx = inject('hiddenDangerInfo');
  if (!ctx) {
    throw new Error('[hidden-danger] hiddenDangerInfo 未 provide');
  }
  return ctx;
}
