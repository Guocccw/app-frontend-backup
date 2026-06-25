# AppPageShell 页面壳组件

标准业务页面骨架：渐变顶栏区域 + 内置 `custom-nav-bar` + 默认内容插槽。能源、保养等模块的统一页面布局。

## 适用场景

- 需要与首页/能源模块一致的「渐变 header + 白底内容区」结构
- 顶栏右侧需要放操作按钮（`nav-right` 插槽）

## 注册方式

**须显式 import**：

```js
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
```

## 基本用法

```vue
<template>
  <app-page-shell
    :title="$t('energy.overviewTitle')"
    page-class="app-energy-page"
    @back="goBack"
  >
    <view class="page-body">页面内容</view>
  </app-page-shell>
</template>

<script setup>
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
</script>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| title | 导航栏标题 | `String` | `''` |
| showBack | 是否显示返回 | `Boolean` | `true` |
| navBgColor | 导航栏背景色 | `String` | `'transparent'` |
| navTintColor | 导航栏文字/图标色 | `String` | `'#ffffff'` |
| navTitleAlign | 标题对齐：`center` / `left` | `String` | `'center'` |
| pageClass | 根节点额外 class | `String \| Array \| Object` | `''` |
| headerClass | 顶栏区域额外 class | `String \| Array \| Object` | `''` |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| back | 点击返回时触发（未监听时由内部 `custom-nav-bar` 执行默认返回） | — |

## Slots

| 插槽名 | 说明 |
|--------|------|
| default | 页面主内容 |
| nav-right | 导航栏右侧区域 |
| header | 顶栏内、导航栏下方的扩展区域（如 Tab、筛选条） |

## 注意事项

1. 根节点使用 `min-height: 100vh`，背景色默认 `#F5F5F5`（可通过 `page-class` 覆盖）
2. 与 `custom-nav-bar` 单独使用二选一：本组件已内嵌导航，无需再包一层 nav-bar
3. 列表分页优先配合 `z-paging`，而非 `custom-page-wrapper`

## 参考实现

- `pages/energy/energy-overview.vue`
- `pages/maintenance/maintenance.vue`
