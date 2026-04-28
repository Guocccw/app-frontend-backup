<template>
  <view class="float-image-wrapper"
    :style="{ left: position.x + 'px', top: position.y + 'px', width: imageWidth + 'px', height: imageHeight + 'px' }"
    @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd" @click="onClick">
    <image class="float-image" :src="imageSrc" mode="aspectFit"
      :style="{ width: imageWidth + 'px', height: imageHeight + 'px' }" />
  </view>
</template>

<script setup>
import { reactive, onMounted } from 'vue'

const props = defineProps({
  // 图片路径
  imageSrc: {
    type: String,
    default: '/static/image/home-energy/detailicon.png'
  },
  // 初始位置：'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
  initialPosition: {
    type: String,
    default: 'bottom-right'
  },
  // 距离边缘的距离（单位：px）
  edgeOffset: {
    type: Number,
    default: 20
  },
  // 图片宽度（单位：px）
  imageWidth: {
    type: Number,
    default: 63.89
  },
  // 图片高度（单位：px）
  imageHeight: {
    type: Number,
    default: 88.52
  }
})

const emit = defineEmits(['click'])

// 悬浮图片位置
const position = reactive({
  x: 0,
  y: 0
})

let isDragging = false
let touchStartPos = { x: 0, y: 0 }
let positionStartPos = { x: 0, y: 0 }

// 初始化位置
const initPosition = () => {
  const systemInfo = uni.getSystemInfoSync()
  const screenWidth = systemInfo.windowWidth
  const screenHeight = systemInfo.windowHeight

  switch (props.initialPosition) {
    case 'bottom-right':
      position.x = screenWidth - props.imageWidth - props.edgeOffset
      position.y = screenHeight - props.imageHeight - props.edgeOffset - 50 // 留出tabbar空间
      break
    case 'bottom-left':
      position.x = props.edgeOffset
      position.y = screenHeight - props.imageHeight - props.edgeOffset - 50
      break
    case 'top-right':
      position.x = screenWidth - props.imageWidth - props.edgeOffset
      position.y = props.edgeOffset + 100 // 留出导航栏空间
      break
    case 'top-left':
      position.x = props.edgeOffset
      position.y = props.edgeOffset + 100
      break
    default:
      position.x = screenWidth - props.imageWidth - props.edgeOffset
      position.y = screenHeight - props.imageHeight - props.edgeOffset - 50
  }
}

// 触摸开始
const onTouchStart = (e) => {
  isDragging = false
  touchStartPos = {
    x: e.touches[0].clientX,
    y: e.touches[0].clientY
  }
  positionStartPos = {
    x: position.x,
    y: position.y
  }
}

// 触摸移动
const onTouchMove = (e) => {
  const touch = e.touches[0]
  const deltaX = touch.clientX - touchStartPos.x
  const deltaY = touch.clientY - touchStartPos.y

  // 如果移动距离超过5px，认为是拖动而不是点击
  if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
    isDragging = true
  }

  if (isDragging) {
    // 获取屏幕尺寸
    const systemInfo = uni.getSystemInfoSync()
    const screenWidth = systemInfo.windowWidth
    const screenHeight = systemInfo.windowHeight

    // 计算新位置（限制在屏幕范围内，允许贴边）
    const newX = Math.max(0, Math.min(screenWidth - props.imageWidth, positionStartPos.x + deltaX))
    const newY = Math.max(0, Math.min(screenHeight - props.imageHeight, positionStartPos.y + deltaY))

    position.x = newX
    position.y = newY
  }

  // 阻止默认行为防止页面滚动
  e.preventDefault()
}

// 触摸结束
const onTouchEnd = () => {
  // 拖动结束后不做特殊处理，位置保持当前值
}

// 点击事件
const onClick = () => {
  // 只有在没有发生拖动时才响应点击事件
  if (!isDragging) {
    emit('click')
  }
}

// 组件挂载时初始化位置
onMounted(() => {
  initPosition()
})
</script>

<style scoped>
.float-image-wrapper {
  position: fixed;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
}

.float-image {
  border-radius: 8px;
}
</style>
