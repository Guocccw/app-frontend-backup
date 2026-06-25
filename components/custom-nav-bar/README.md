# CustomNavBar 自定义导航栏

适配 `navigationStyle: custom` 的固定顶栏：状态栏占位、小程序胶囊、返回按钮、标题与左中右插槽。项目使用最广的导航组件。

## 适用场景

- 几乎所有非 Tab 业务页的顶部导航
- 需要透明/模糊背景、自定义右侧操作的页面

## 注册方式

easycom 自动注册，模板直接使用：

```vue
<custom-nav-bar :title="pageTitle" :show-back="true" @back="onBack" />
```

## 基本用法

```vue
<template>
  <custom-nav-bar
    :title="$t('device.repairPageTitle')"
    :show-back="true"
    bg-color="#ffffff"
    tint-color="#111111"
    :blur="false"
    @back="handleBack"
  >
    <template #right>
      <text @tap="onFilter">筛选</text>
    </template>
  </custom-nav-bar>
</template>
```

监听 `@back` 时组件**不会**自动 `navigateBack`；未监听时执行默认返回（无栈则 `reLaunch` 首页）。

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| title | 标题文字 | `String` | `'标题'` |
| showBack | 是否显示返回按钮 | `Boolean` | `true` |
| backText | 返回按钮旁文字 | `String` | `''` |
| tintColor | 标题/图标颜色 | `String` | `'#1a1a1a'` |
| bgColor | 背景色 | `String` | `'transparent'` |
| blur | 是否背景模糊 | `Boolean` | `true` |
| blurRadius | 模糊半径 | `Number \| String` | `10` |
| bodyPaddingLeft | 导航 body 左内边距 | `String` | `'30rpx'` |
| bodyPaddingRight | 导航 body 右内边距 | `String` | `'30rpx'` |
| titleAlign | 标题区布局：`center`（居中）/ `left`（靠左，类名 `nav-body--title-left`） | `String` | `'center'` |
| customLeft | 为 `true` 时不显示默认返回，由 `#left` 插槽完全自定义 | `Boolean` | `false` |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| back | 点击左侧返回区域 | — |

## Slots

| 插槽名 | 说明 |
|--------|------|
| left | 左侧区域（`customLeft` 为 true 时常用） |
| center | 标题区域，默认渲染 `title` 文本 |
| right | 右侧操作区 |

## 注意事项

1. 组件 `position: fixed`，下方内容需自行预留占位高度（组件内已输出等高占位 view）
2. H5 开发无真实状态栏时，内部可能挂载 `dev-status-bar-mock` 示意顶栏
3. 微信小程序下自动适配胶囊按钮宽度
4. 用户可见文案（如 `title`）应使用 `$t()` 传入

## 参考实现

- `pages/hidden-danger-manage/select-equitment.vue`
- `pages/device-alarm/device-alarm.vue`
- `pages/demo/custom-nav-bar-demo.vue`（演示页）
