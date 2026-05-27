<template>
  <u-popup
    :show="show"
    mode="bottom"
    :round="round"
    :z-index="zIndex"
    :close-on-click-overlay="closeOnClickOverlay"
    :safe-area-inset-bottom="false"
    @close="handleClose"
  >
    <view class="custom-bottom-popup" :style="panelStyle">
      <view v-if="showHeader" class="custom-bottom-popup__header" :class="{ 'is-borderless': !headerBorder }">
        <view class="custom-bottom-popup__header-side">
          <slot name="header-left"></slot>
        </view>
        <view class="custom-bottom-popup__title">
          <slot name="title">{{ title }}</slot>
        </view>
        <view class="custom-bottom-popup__header-side custom-bottom-popup__header-side--right">
          <slot name="header-right">
            <view
              v-if="showClose"
              class="custom-bottom-popup__close"
              hover-class="custom-bottom-popup__close--hover"
              :hover-start-time="0"
              :hover-stay-time="100"
              @tap="handleClose"
            >
              <u-icon name="close" size="36rpx" :color="closeColor"></u-icon>
            </view>
          </slot>
        </view>
      </view>

      <scroll-view v-if="scroll" scroll-y class="custom-bottom-popup__body" :style="bodyStyle">
        <slot></slot>
      </scroll-view>
      <view v-else class="custom-bottom-popup__body" :style="bodyStyle">
        <slot></slot>
      </view>

      <view v-if="$slots.footer" class="custom-bottom-popup__footer">
        <slot name="footer"></slot>
      </view>
      <view v-if="safeArea" class="custom-bottom-popup__safe-area"></view>
    </view>
  </u-popup>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  round: {
    type: [String, Number],
    default: 24,
  },
  zIndex: {
    type: [String, Number],
    default: 10075,
  },
  closeOnClickOverlay: {
    type: Boolean,
    default: true,
  },
  showHeader: {
    type: Boolean,
    default: true,
  },
  showClose: {
    type: Boolean,
    default: true,
  },
  closeColor: {
    type: String,
    default: '#1f2a3d',
  },
  headerBorder: {
    type: Boolean,
    default: false,
  },
  scroll: {
    type: Boolean,
    default: false,
  },
  maxHeight: {
    type: String,
    default: '80vh',
  },
  bodyPadding: {
    type: String,
    default: '0 32rpx',
  },
  safeArea: {
    type: Boolean,
    default: true,
  },
  background: {
    type: String,
    default: '#ffffff',
  },
});

const emit = defineEmits(['update:show', 'close']);

const panelRadius = computed(() => {
  const value = props.round;
  const radius = typeof value === 'number' || /^\d+$/.test(String(value)) ? `${value}rpx` : value;
  return `${radius} ${radius} 0 0`;
});

const panelStyle = computed(() => ({
  maxHeight: props.maxHeight,
  borderRadius: panelRadius.value,
  background: props.background,
}));

const bodyStyle = computed(() => ({
  padding: props.bodyPadding,
}));

function handleClose() {
  emit('update:show', false);
  emit('close');
}
</script>

<style lang="scss" scoped>
.custom-bottom-popup {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.custom-bottom-popup__header {
  position: relative;
  min-height: 96rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  border-bottom: 1rpx solid #eef2f7;
}

.custom-bottom-popup__header.is-borderless {
  border-bottom: 0;
}

.custom-bottom-popup__header-side {
  width: 120rpx;
  min-width: 120rpx;
  display: flex;
  align-items: center;
}

.custom-bottom-popup__header-side--right {
  justify-content: flex-end;
}

.custom-bottom-popup__title {
  flex: 1;
  min-width: 0;
  color: #1f2a3d;
  font-size: 32rpx;
  font-weight: 600;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.custom-bottom-popup__close {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.custom-bottom-popup__close--hover {
  background: #f4f6fa;
}

.custom-bottom-popup__body {
  min-height: 0;
  box-sizing: border-box;
}

.custom-bottom-popup__footer {
  padding: 24rpx 32rpx 0;
}

.custom-bottom-popup__safe-area {
  height: env(safe-area-inset-bottom);
}
</style>
