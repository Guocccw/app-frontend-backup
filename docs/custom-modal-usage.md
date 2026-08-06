# 自定义弹窗工具使用文档

## 概述

项目已实现自定义弹窗工具 `showConfirmModal`、`showInfoModal` 和 `showNoticeModal`，用于替代原生的 `uni.showModal` 和 `uni.showToast`，提供统一的 UI 风格和更好的用户体验。

## 功能特性

✅ **统一的 UI 风格** - 与项目整体设计保持一致  
✅ **Promise 支持** - 支持 async/await 和 .then() 两种调用方式  
✅ **跨平台兼容** - 支持 H5、App、小程序等所有 uni-app 平台  
✅ **响应式设计** - 使用 Vue 3 响应式系统，状态管理更清晰  
✅ **动画效果** - 内置淡入和滑入动画

## API 文档

### showConfirmModal(options)

显示确认弹窗（双按钮：取消 + 确认）

#### 参数

| 参数                 | 类型   | 必填 | 默认值    | 说明         |
| -------------------- | ------ | ---- | --------- | ------------ |
| options.title        | string | 否   | '提示'    | 弹窗标题     |
| options.content      | string | 否   | ''        | 弹窗内容     |
| options.cancelText   | string | 否   | '取消'    | 取消按钮文本 |
| options.confirmText  | string | 否   | '确定'    | 确认按钮文本 |
| options.confirmColor | string | 否   | '#006FFF' | 确认按钮颜色 |

#### 返回值

返回 `Promise<{confirm: boolean, cancel: boolean}>`

- `confirm: true` - 用户点击了确认按钮
- `cancel: true` - 用户点击了取消按钮

### showInfoModal(options)

显示信息弹窗（单按钮：仅确认）

#### 参数

| 参数                | 类型   | 必填 | 默认值 | 说明         |
| ------------------- | ------ | ---- | ------ | ------------ |
| options.title       | string | 否   | '提示' | 弹窗标题     |
| options.content     | string | 否   | ''     | 弹窗内容     |
| options.confirmText | string | 否   | '确定' | 确认按钮文本 |

#### 返回值

返回 `Promise<{confirm: boolean}>`

### showNoticeModal(options)

显示顶部统一提示，默认 3 秒后自动消失，不阻塞页面操作，适合替代 `uni.showToast`。

#### 参数

| 参数                 | 类型   | 必填 | 默认值 | 说明 |
|----------------------|--------|------|--------|------|
| options.title        | string | 否   | ''     | 提示内容；兼容原 Toast 的 `title` |
| options.icon         | string | 否   | 'info' | `success` 显示成功态；其他显式值显示错误态 |
| options.confirmText  | string | 否   | '确定' | `modal: true` 时显示的关闭按钮文本 |
| options.duration     | number | 否   | 3000   | 自动消失时间，单位毫秒 |
| options.modal        | boolean | 否   | false  | 为 `true` 时使用带遮罩、需要点击关闭的模态提示 |

返回 `Promise<{confirm: boolean}>`。顶部提示会进入全局队列，同一内容在当前提示或队列中只保留一次；自动消失与手动点击都会完成 Promise。

## 使用示例

### 示例 1：基本用法（async/await）

```javascript
import { showConfirmModal } from '@/utils/modal.js';

const handleDelete = async () => {
  const res = await showConfirmModal({
    title: '提示',
    content: '确定要删除该项吗？',
  });

  if (res.confirm) {
    // 执行删除操作
    console.log('用户点击了确认');
  }
};
```

### 示例 2：Promise 链式调用

```javascript
import { showConfirmModal } from '@/utils/modal.js';

const handleLogout = () => {
  showConfirmModal({
    title: '退出登录',
    content: '确定要退出登录吗？',
    confirmText: '退出',
    cancelText: '取消',
  }).then(({ confirm }) => {
    if (confirm) {
      // 执行退出登录
      console.log('用户确认退出');
    }
  });
};
```

### 示例 3：自定义按钮颜色

```javascript
import { showConfirmModal } from '@/utils/modal.js';

const handleDangerAction = async () => {
  const res = await showConfirmModal({
    title: '危险操作',
    content: '此操作不可恢复，确定继续吗？',
    confirmColor: '#ff4d4f', // 红色警告色
  });

  if (res.confirm) {
    // 执行危险操作
  }
};
```

### 示例 4：国际化支持

```javascript
import { showConfirmModal } from '@/utils/modal.js';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const handleAction = async () => {
  const res = await showConfirmModal({
    title: t('common.confirm'),
    content: t('mine.logoutConfirm'),
  });

  if (res.confirm) {
    // 执行操作
  }
};
```

### 示例 5：信息弹窗（单按钮）

```javascript
import { showInfoModal } from '@/utils/modal.js';

const showInfo = async () => {
  await showInfoModal({
    title: '操作成功',
    content: '您的数据已保存',
    confirmText: '知道了',
  });

  console.log('用户已关闭弹窗');
};

// showNoticeModal 已配置为自动导入，无需手动 import
showNoticeModal({ title: '保存成功', icon: 'success' });

// 只有需要用户明确确认时才使用模态提示
showNoticeModal({ title: '请确认后继续', icon: 'none', modal: true });
```

## 已集成的页面

以下页面已使用自定义弹窗：

| 页面       | 文件路径                       | 使用场景       |
| ---------- | ------------------------------ | -------------- |
| 我的       | pages/mine/mine.vue            | 退出登录确认   |
| 登录       | pages/login/login.vue          | 强制登录确认   |
| 服务器配置 | pages/login/server-config.vue  | 删除配置确认   |
| 更换密码   | pages/mine/change-password.vue | 已导入，待使用 |

## 全局组件

弹窗全局组件已注册在 `App.vue` 中，无需在每个页面单独引入。

组件路径：`components/global-modal/global-modal.vue`

## 注意事项

1. **不要在模板中使用** - `showConfirmModal` 是 JavaScript 函数，只能在 `<script>` 中使用
2. **等待用户操作** - 函数会返回 Promise，需要 await 或 .then() 等待用户操作
3. **清理资源** - 弹窗关闭后会自动清理，无需手动处理
4. **样式定制** - 如需修改样式，请编辑 `components/global-modal/global-modal.vue`

## 迁移指南

如果您之前使用的是 `uni.showModal`，可以按以下方式迁移：

### 原来的代码

```javascript
uni.showModal({
  title: '提示',
  content: '确定删除？',
  success: res => {
    if (res.confirm) {
      // 删除操作
    }
  },
});
```

### 迁移后的代码

```javascript
import { showConfirmModal } from '@/utils/modal.js';

const res = await showConfirmModal({
  title: '提示',
  content: '确定删除？',
});

if (res.confirm) {
  // 删除操作
}
```

## 技术实现

- **状态管理**：使用 Vue 3 的 `ref` 管理全局弹窗状态
- **组件通信**：通过共享的响应式对象实现函数与组件的通信
- **平台兼容**：使用 uni-app 的 `<view>` 组件，确保跨平台兼容
- **样式隔离**：使用 `scoped` 样式，避免全局污染

## 未来优化

- [ ] 支持更多弹窗类型（输入框、单选、多选等）
- [ ] 支持自定义组件内容
- [ ] 支持弹窗队列管理
- [ ] 支持手势关闭弹窗
