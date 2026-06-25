import { inject } from 'vue';

/** 待执行审核 Tab 子组件统一获取页面 provide 的表单上下文 */
export function usePendingExecFormInject() {
  const ctx = inject('pendingExecForm');
  if (!ctx) {
    throw new Error('[repair] pendingExecForm 未 provide');
  }
  return ctx;
}
