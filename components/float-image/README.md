# FloatImage 可拖动悬浮图片组件

可拖动的悬浮图片组件，支持点击事件和拖动功能，自动区分点击和拖动操作。

## 使用方式

```vue
<template>
  <view>
    <!-- 其他页面内容 -->

    <!-- 使用悬浮图片组件 -->
    <float-image @click="onFloatImageClick" />
  </view>
</template>

<script setup>
import FloatImage from '@/components/float-image/float-image.vue';

const onFloatImageClick = () => {
  // 点击事件处理
  uni.navigateTo({
    url: '/pages/detail/detail',
  });
};
</script>
```

## Props

| 参数            | 说明                       | 类型   | 默认值                                     |
| --------------- | -------------------------- | ------ | ------------------------------------------ |
| imageSrc        | 图片路径                   | String | `/static/image/home-energy/detailicon.png` |
| initialPosition | 初始位置                   | String | `bottom-right`                             |
| edgeOffset      | 距离边缘的距离（单位：px） | Number | `20`                                       |
| imageWidth      | 图片宽度（单位：px）       | Number | `63.89`                                    |
| imageHeight     | 图片高度（单位：px）       | Number | `88.52`                                    |

## initialPosition 可选值

- `bottom-right`: 右下角（默认）
- `bottom-left`: 左下角
- `top-right`: 右上角
- `top-left`: 左上角

## Events

| 事件名 | 说明               | 回调参数 |
| ------ | ------------------ | -------- |
| click  | 点击悬浮图片时触发 | -        |

## 使用示例

### 基础用法

```vue
<float-image @click="handleClick" />
```

### 自定义图片

```vue
<float-image imageSrc="/static/custom-icon.png" @click="handleClick" />
```

### 自定义位置

```vue
<float-image
  initial-position="top-right"
  :edge-offset="30"
  @click="handleClick"
/>
```

### 自定义尺寸

```vue
<float-image :image-width="80" :image-height="100" @click="handleClick" />
```

## 注意事项

1. 组件使用 `position: fixed` 定位，会脱离文档流
2. 组件会自动处理拖动和点击的区分，移动距离超过 5px 视为拖动
3. 拖动时会自动阻止页面滚动
4. 组件会自动限制在屏幕范围内，不会拖出屏幕外
