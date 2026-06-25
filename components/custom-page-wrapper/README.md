# CustomPageWrapper 页面包裹组件

集成导航栏、可滚动内容区、底部区、loading/error/empty 状态与下拉刷新的**全功能页面骨架**。

## 适用场景

- 需要单组件覆盖「导航 + 滚动 + 刷新 + 空态/错误态」的页面
- 不依赖 `z-paging` 的轻量列表页（存量或简单场景）

## 注册方式

easycom 自动注册：

```vue
<custom-page-wrapper title="页面标题" :loading="loading" :empty="isEmpty">
  内容
</custom-page-wrapper>
```

## 基本用法

```vue
<template>
  <custom-page-wrapper
    title="示例页"
    :scrollable="true"
    :refresher-enabled="true"
    :refresher-triggered="refreshing"
    :loading="loading"
    :empty="!list.length"
    empty-text="暂无数据"
    @back="onBack"
    @refresh="onRefresh"
    @scrolltolower="loadMore"
  >
    <view v-for="item in list" :key="item.id">{{ item.name }}</view>

    <template #footer>
      <u-button>提交</u-button>
    </template>
  </custom-page-wrapper>
</template>
```

## Props（节选）

### 导航栏

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| showHeader | 是否显示头部区域 | `Boolean` | `true` |
| showNavBar | 是否显示导航栏 | `Boolean` | `true` |
| title | 标题 | `String` | `''` |
| showBack | 显示返回 | `Boolean` | `true` |
| backText | 返回文字 | `String` | `''` |
| tintColor | 导航文字色 | `String` | `'#1a1a1a'` |
| navBgColor | 导航背景 | `String` | `'rgba(255,255,255,0.8)'` |
| navBlur | 导航模糊 | `Boolean` | `true` |
| customLeft | 自定义左侧 | `Boolean` | `false` |

### 内容与滚动

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| scrollable | 是否可滚动 | `Boolean` | `true` |
| padding | 内容内边距 | `String` | `'24rpx'` |
| bgColor | 页面背景色 | `String` | `'#f5f7fa'` |
| scrollTop | 滚动位置 | `Number` | `0` |
| scrollIntoView | 滚动到元素 id | `String` | `''` |
| lowerThreshold | 触底阈值 | `Number` | `50` |
| upperThreshold | 触顶阈值 | `Number` | `50` |

### 下拉刷新

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| refresherEnabled | 启用下拉刷新 | `Boolean` | `false` |
| refresherTriggered | 刷新中状态 | `Boolean` | `false` |
| refresherThreshold | 下拉阈值 | `Number` | `45` |

### 状态

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| loading | 全屏 loading | `Boolean` | `false` |
| loadingText | loading 文案 | `String` | `''` |
| error | 错误态 | `Boolean` | `false` |
| errorText | 错误文案 | `String` | `''` |
| empty | 空态 | `Boolean` | `false` |
| emptyImage | 空态图 | `String` | `''` |
| emptyText | 空态文案 | `String` | `''` |
| emptyActionText | 空态按钮文案 | `String` | `''` |

### 底部

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| showFooter | 显示底部区 | `Boolean` | `false` |
| footerClassName | 底部 class | `String` | `''` |
| footerStyle | 底部 style | `Object` | `{}` |

## Events

| 事件名 | 说明 |
|--------|------|
| back | 返回 |
| scroll | 滚动，`e.detail` |
| scrolltolower | 触底 |
| scrolltoupper | 触顶 |
| refresh | 下拉刷新 |
| refreshrestore | 刷新复位 |
| errorclick | 点击错误区 |
| emptyaction | 点击空态按钮 |

## Slots

| 插槽名 | 说明 |
|--------|------|
| default | 主内容 |
| nav-left / nav-center / nav-right | 导航栏插槽 |
| footer | 底部固定区 |
| empty | 自定义空态 |

## 注意事项

1. **当前无业务页面引用**，与 `app-page-shell` + `z-paging` 能力重叠；新页面优先后两者
2. 内置空态/错误默认文案为中文，使用时应通过 props 传入 `$t()` 文案
3. 复杂列表分页请用 `z-paging`，而非本组件自实现触底加载

## 与 app-page-shell 对比

| | custom-page-wrapper | app-page-shell |
|--|---------------------|----------------|
| 导航 | 内置 custom-nav-bar | 内置 custom-nav-bar |
| 滚动/刷新/空态 | 内置 | 需页面自行实现 |
| 典型用途 | 简单全包页 | 能源/保养标准布局 |
