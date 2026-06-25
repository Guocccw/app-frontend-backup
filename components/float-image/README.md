# FloatImage 可拖动悬浮图

可拖动的悬浮图片入口：支持四角初始定位，自动区分点击与拖动（移动超过 5px 视为拖动），限制在屏幕范围内。

## 适用场景

- 页面右下角/角落的快捷入口（如能源模块「详情」浮标）
- 需要可拖动但不遮挡关键操作的辅助按钮

## 注册方式

**须显式 import**（不走 easycom）：

```js
import FloatImage from '@/components/float-image/float-image.vue';
```

## 基本用法

```vue
<template>
  <view>
    <!-- 页面内容 -->
    <float-image @click="onFloatImageClick" />
  </view>
</template>

<script setup>
import FloatImage from '@/components/float-image/float-image.vue';

const onFloatImageClick = () => {
  uni.navigateTo({ url: '/pages/energy/energy-class-detail' });
};
</script>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| imageSrc | 图片路径 | `String` | `/static/image/home-energy/detailicon.png` |
| initialPosition | 初始角落位置 | `String` | `'bottom-right'` |
| edgeOffset | 距屏幕边缘距离（px） | `Number` | `20` |
| imageWidth | 图片宽度（px） | `Number` | `63.89` |
| imageHeight | 图片高度（px） | `Number` | `88.52` |

### initialPosition 可选值

| 值 | 说明 |
|----|------|
| `bottom-right` | 右下角（默认） |
| `bottom-left` | 左下角 |
| `top-right` | 右上角 |
| `top-left` | 左上角 |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| click | 未发生拖动时的点击 | — |

## 使用示例

### 自定义图片

```vue
<float-image image-src="/static/custom-icon.png" @click="handleClick" />
```

### 自定义位置与尺寸

```vue
<float-image
  initial-position="top-right"
  :edge-offset="30"
  :image-width="80"
  :image-height="100"
  @click="handleClick"
/>
```

## 注意事项

1. 使用 `position: fixed`，脱离文档流；`z-index: 9999`
2. 拖动时 `preventDefault`，避免带动页面滚动
3. 默认 `bottom-right` 会预留约 50px 给 TabBar 区域
4. 与 Tab 页同时使用时注意勿遮挡 `midButton` 等关键操作

## 参考实现

- `pages/energy/energy-peak-valley.vue`
- `pages/energy/energy-class.vue`
