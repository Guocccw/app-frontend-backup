# CustomGlobalModal 全局弹窗

全局确认/信息弹窗与顶部自动提示的 **UI 层**，与 `utils/modal.js` 配合使用，替代原生 `uni.showModal` 与 `uni.showToast`。在 `App.vue` 中挂载一次即可全项目调用；App-Plus 页面仍建议保留页面级挂载。

## 适用场景

- 删除确认、操作二次确认
- 单按钮信息提示
- 成功、失败、警告等操作结果提示
- 需要与项目 UI 风格一致的模态框

## 注册方式

**已在 `App.vue` 全局挂载**，业务代码无需再引入组件，直接调用工具函数：

```js
import { showConfirmModal, showInfoModal } from '@/utils/modal.js';
```

## 基本用法

```js
// 双按钮确认
const { confirm } = await showConfirmModal({
  title: '确认删除',
  content: '删除后不可恢复',
  cancelText: '取消',
  confirmText: '删除',
});

if (confirm) {
  await deleteItem();
}

// 单按钮信息
await showInfoModal({
  title: '提示',
  content: '保存成功',
});

// showNoticeModal 已配置为自动导入，无需手动 import；默认顶部展示 3 秒后自动消失
showNoticeModal({ title: '保存成功', icon: 'success' });

// 确实需要用户确认时，显式使用 modal；或直接使用 showInfoModal
showNoticeModal({ title: '需要确认的提示', icon: 'none', modal: true });
```

## Props / Events

无对外 Props。显示内容与按钮文案由 `modal.js` 写入内部响应式状态。

## 工具 API

完整参数与返回值见项目文档：[docs/custom-modal-usage.md](../../docs/custom-modal-usage.md)。

| 函数 | 说明 |
|------|------|
| `showConfirmModal(options)` | 双按钮，返回 `Promise<{ confirm, cancel }>` |
| `showInfoModal(options)` | 单按钮，返回 `Promise<{ confirm }>` |
| `showNoticeModal(options)` | 顶部自动消失提示，默认 3 秒；`modal: true` 时改为带按钮的模态提示 |

`options` 常用字段：`title`、`content`、`duration`、`modal`、`cancelText`、`confirmText`、`confirmColor`。

## 注意事项

1. 确保 `App.vue` 模板中包含 `<custom-global-modal />`
2. 文案应使用 `$t()` 传入 options（在调用处翻译）
3. 全项目统一使用 `utils/modal.js`，勿在页面内自建局部确认框或直接调用 `uni.showToast`

## 参考实现

- `App.vue`
- `pages/login/login.vue`
- `pages/production/abnormal-report-view.vue`
