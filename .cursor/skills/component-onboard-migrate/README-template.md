# {ComponentPascalCase} {中文名}

{一句话职责，与 components/README.md 索引摘要一致。}

## 适用场景

- {场景 1}
- {场景 2}
- {场景 3}

## 注册方式

{二选一，删除不适用段落。}

**easycom**（`custom-*` 目录）：

```vue
<custom-{kebab-name} />
```

**显式 import**（非 `custom-*`）：

```js
import {ComponentPascalCase} from '@/components/{dir}/{dir}.vue';
```

## 基本用法

```vue
<template>
  <view>
    <!-- 最小可用示例 -->
  </view>
</template>

<script setup>
// import 与 props/events 接线
</script>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| | | | |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| | | |

## Slots

| 插槽名 | 说明 |
|--------|------|
| default | |

## Expose

| 方法 | 说明 |
|------|------|
| | |

（无则删除本节。）

## 注意事项

1. {父容器、i18n、跨端等}
2.

## 参考实现

- `pages/...`（待迁移 / 已迁移）
