import { inject } from 'vue';

/** 隐患审核子组件统一获取页面 provide 的表单上下文 */
export function useHiddenDangerReviewInject() {
  const ctx = inject('hiddenDangerReview');
  if (!ctx) {
    throw new Error('[hidden-danger] hiddenDangerReview 未 provide');
  }
  return ctx;
}
