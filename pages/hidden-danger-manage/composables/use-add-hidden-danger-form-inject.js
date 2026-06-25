import { inject } from 'vue';

/** 隐患登记子组件统一获取页面 provide 的表单上下文 */
export function useAddHiddenDangerFormInject() {
  const ctx = inject('addHiddenDangerForm');
  if (!ctx) {
    throw new Error('[hidden-danger] addHiddenDangerForm 未 provide');
  }
  return ctx;
}
