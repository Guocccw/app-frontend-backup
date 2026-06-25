import { inject } from 'vue';

/** 隐患处理子组件统一获取页面 provide 的表单上下文 */
export function useHiddenDangerProcessingInject() {
  const ctx = inject('hiddenDangerProcessing');
  if (!ctx) {
    throw new Error('[hidden-danger] hiddenDangerProcessing 未 provide');
  }
  return ctx;
}
