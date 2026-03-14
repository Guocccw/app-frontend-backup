# uView Plus 开发规则

## 适用范围

- 所有使用 uView Plus 的 Vue 页面（`**/*.vue`）
- 涉及组件、弹窗、Toast、国际化、路由的编写与修改

---

## 组件使用

### 组件名与 easycom

- 组件支持 **u-** 或 **up-** 前缀（由 `pages.json` 的 easycom 配置），如 `<u-button>`、`<up-button>`、`<u-toast>`、`<up-modal>`。
- 无需手动导入，直接使用即可。

### 弹窗与反馈

- **确认框**：项目**不使用** `uni.$u.confirm`（uView Plus 未提供）。统一使用 `uni.showModal`：

```javascript
uni.showModal({
  title: $t('common.prompt'),
  content: $t('other.xxx'),
  confirmText: $t('common.confirm'),
  cancelText: $t('common.cancel'),
  success: (res) => {
    if (res.confirm) {
      // 用户点击确定
    }
  }
})
```

- **Toast**：二选一
  - 使用 uView 组件：`<u-toast ref="uToastRef" />`，在 script 中 `uToastRef.value.show({ title, type, duration })`
  - 使用项目封装：`uni.$toast(title, duration)`

---

## 国际化（i18n）

- **模板中**：可直接使用 `$t('key')`，由框架注入。
- **&lt;script setup&gt; 中**：`$t` 不会自动注入，必须显式导入：

```javascript
import { $t } from '@/locale'
// 之后在任意函数中可使用 $t('key')
```

---

## 路由与鉴权

- 页面跳转统一经过 `src/router/permission.js` 鉴权（白名单 + token 校验）。
- 使用 `uni.navigateTo`、`uni.reLaunch`、`uni.redirectTo` 或 `uni.$u.route()` 均可，勿绕过鉴权访问需登录页。
- 无需登录的页面（如登录页、注册页）需加入 `src/router/permission.js` 的 `whiteList`。
- 登录页 path 以 `permission.js` 为准，当前为 `/pages/index/index`。

---

## 样式

- 全局已引入 uView 样式（如 App.vue 中 `@import "@/uni_modules/uview-plus/index.scss"`）。
- 单位优先使用 **rpx**；设计稿单位与 `uni.$u.config.unit` 一致（本项目为 rpx）。

---

## 禁止与注意

- 禁止在 &lt;script&gt; 中直接使用 `$t`、`$u` 而未导入或确认挂载。
- 禁止使用 `uni.$u.confirm`，改用 `uni.showModal`。
