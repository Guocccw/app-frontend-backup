# uView Plus 页面开发技能

## 技能说明

- 基于 uView Plus 和本项目约定的页面开发指引
- 适用于：写/改 Vue 页面、使用 u-*/up-* 组件、弹窗/Toast、国际化、路由鉴权
- 配合规则文件：`.trae/rules/uview-rules.md`

---

## 何时使用本技能

- 新增或修改使用 uView 组件的页面
- 需要确认框、Toast、Modal、Popup 等交互
- 在 &lt;script setup&gt; 中使用 `$t` 或路由跳转
- 调整路由白名单或鉴权逻辑

---

## 快速参考

### 组件

- 标签：`<u-button>` / `<up-button>`、`<u-toast>`、`<u-modal>` / `<up-modal>`、`<up-popup>` 等，easycom 已配置。
- **确认框**：用 `uni.showModal`，不用 `uni.$u.confirm`。
- **Toast**：`<u-toast ref="uToastRef" />` + `uToastRef.value.show({ title, type, duration })`，或 `uni.$toast(title, duration)`。

### 国际化

- 模板：直接 `$t('key')`。
- Script：`import { $t } from '@/locale'` 后在任意函数中 `$t('key')`。

### 路由

- 跳转会经 `src/router/permission.js` 鉴权。
- 公开页加入 `permission.js` 的 `whiteList`；登录页 path 为 `/pages/index/index`（与规则保持一致）。

### 样式

- 使用 rpx；uView 全局样式已在 App 中引入。

---

## 检查清单

- [ ] 确认框使用 `uni.showModal`，未使用 `uni.$u.confirm`
- [ ] Script 内使用 `$t` 时已 `import { $t } from '@/locale'`
- [ ] 需登录的页面未绕过鉴权（使用 uni 官方跳转或 `uni.$u.route`）
- [ ] 新公开页已加入路由白名单（若需要）
