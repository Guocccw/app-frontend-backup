---
name: uniapp-components
description: IMOM 中 uni-app + Vue3 组件落地：通用 easycom 与 uview-plus、业务组件显式 import。在新增/拆分组件、处理 easycom 不生效或 uni_modules 引用时使用。
---

# UniApp Components（IMOM）

## 必须先读

- 组件目录边界以仓库规则 **`05-components-scope.mdc`** 为准：**`components/` 仅放弱业务绑定的通用组件**并走 easycom；**业务组件放在 `pages/<模块>/` 下且一律显式 `import`**，不依赖 easycom。
- 本节「easycom」描述**仅适用于**上述通用组件与 `uni_modules` 中已由 `pages.json` 映射的库组件，**不**表示业务页面可把业务 SFC 随手放进 `components/` 以图省事。

## 组件类型

- **通用 easycom 组件**：`components/<组件名>/<组件名>.vue`，由 `pages.json` 的 `easycom.autoscan` / `custom` 自动注册。
- **业务组件**：`pages/<模块>/components/...`，在页面 `<script setup>` 中 `import ... from '...'`。
- **uni_modules 组件**：位于 `uni_modules/<插件ID>/components/...`；若符合官方 easycom 规则可直接用，否则手动 import。

## uview-plus（本项目已配置）

`pages.json` 中已有 `easycom.custom` 映射，模板中可直接使用 `up-*` / `u-*` 等标签（与现有页面一致），无需在页面重复注册 uview 组件。

## 通用 easycom 目录示例

```
components/
  └── MyWidget/
      └── MyWidget.vue
```

模板中写 `<my-widget />` 或 `<MyWidget />`（以 easycom 扫描规则为准）；**不要在业务页为通用组件手写 import**（与 05 一致）。

## 业务组件用法示例

```vue
<script setup>
import OrderCard from './components/OrderCard.vue';
</script>

<template>
  <order-card />
</template>
```

## `pages.json` 自定义 easycom（节选说明）

可在 `easycom.custom` 增加正则，将某一类库路径映射到具体文件；**新增规则前**确认不会与 05 的「业务不进 `components/`」冲突。

## 设计习惯

- **单一职责**：单组件聚焦一块 UI 或一块交互。
- **可配置**：通过 `props` 暴露变体，默认值安全。
- **向父通信**：使用 `defineEmits`，命名与参数清晰。
- **样式**：优先 `scoped`；全局 token 用根目录 `uni.scss`。
- **性能**：重列表内子项避免过重逻辑；必要时异步子树用 `defineAsyncComponent`。

## 注意事项

- 判别「是否通用」不清时，按 05 **先人工确认**再决定落盘路径。
- 跨端表现差异用条件编译或运行时分支，并在核心分支写中文注释说明原因。

## 公共组件入库后

`components/` 新增组件完成后，按 **`.cursor/skills/component-onboard-migrate/SKILL.md`** 执行：补 README → 更新 `components/README.md` → 扫描候选 → 用户确认映射 → 替换业务页面。
