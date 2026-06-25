# CustomBottomPopup 底部弹层

基于 `u-popup` 封装的自底部升起面板：标题栏、可滚动内容、底部操作区、安全区适配。

## 适用场景

- 底部列表选择（故障信息、负责人、物料分类等）
- 底部表单、说明面板
- 需要统一圆角、关闭按钮、最大高度的弹层

## 注册方式

easycom 自动注册：

```vue
<custom-bottom-popup v-model:show="visible" title="选择项">
  <!-- 内容 -->
</custom-bottom-popup>
```

也支持 `:show` + `@update:show`。

## 基本用法

```vue
<template>
  <custom-bottom-popup
    v-model:show="visible"
    :title="$t('common.select')"
    :scroll="true"
    max-height="68vh"
    header-border
    @close="onClose"
  >
    <view v-for="item in list" :key="item.id" @tap="onPick(item)">
      {{ item.name }}
    </view>
    <template #footer>
      <u-button @click="onConfirm">确定</u-button>
    </template>
  </custom-bottom-popup>
</template>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| show | 是否显示，支持 `v-model:show` | `Boolean` | `false` |
| title | 标题（也可用 `#title` 插槽） | `String` | `''` |
| round | 顶部圆角 | `Number \| String` | `24` |
| zIndex | 层级 | `Number \| String` | `10075` |
| closeOnClickOverlay | 点击遮罩关闭 | `Boolean` | `true` |
| showHeader | 是否显示头部 | `Boolean` | `true` |
| showClose | 是否显示关闭图标 | `Boolean` | `true` |
| closeColor | 关闭图标颜色 | `String` | `'#1f2a3d'` |
| headerBorder | 头部底部分割线 | `Boolean` | `false` |
| scroll | body 是否 `scroll-view` | `Boolean` | `false` |
| maxHeight | 面板最大高度 | `String` | `'80vh'` |
| bodyPadding | 内容区内边距 | `String` | `'0 32rpx'` |
| safeArea | 底部安全区占位 | `Boolean` | `true` |
| background | 面板背景色 | `String` | `'#ffffff'` |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| update:show | 显示状态变更 | `boolean` |
| close | 关闭时触发 | — |

## Slots

| 插槽名 | 说明 |
|--------|------|
| default | 主体内容 |
| title | 自定义标题 |
| header-left | 头部左侧 |
| header-right | 头部右侧（默认关闭按钮） |
| footer | 底部操作区 |

## 注意事项

1. 长列表建议 `scroll` 设为 `true`
2. 标题等文案使用 `$t()` 传入
3. 与 `custom-selector-popup` 区分：本组件偏「底部抽屉」；选择器带搜索与列表骨架时用后者

## 参考实现

- `pages/device-alarm/components/AlarmProcessFaultPopup.vue`
- `pages/maintenance/maintenance-material-create.vue`
