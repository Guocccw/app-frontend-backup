<template>
  <u-popup
    v-model:show="popupVisible"
    mode="center"
    :round="16"
    :close-on-click-overlay="true"
    closeable
    bg-color="#ffffff"
    @close="emit('close')"
  >
    <view class="trend-popup">
      <view class="trend-popup-title">{{ title }}</view>
      <view class="trend-time-range">
        <view class="trend-time-item" @click="emit('pick-start')">
          <text class="trend-time-label">{{ startLabel }}</text>
          <text class="trend-time-value">{{ startText }}</text>
        </view>
        <text class="trend-time-separator">-</text>
        <view class="trend-time-item" @click="emit('pick-end')">
          <text class="trend-time-label">{{ endLabel }}</text>
          <text class="trend-time-value">{{ endText }}</text>
        </view>
      </view>
      <view class="trend-chart-area">
        <view v-if="loading" class="trend-state-tip">{{ loadingText }}</view>
        <view v-else-if="!hasData" class="trend-state-tip">{{
          emptyText
        }}</view>
        <l-echart v-else ref="chartRef" class="trend-echart" />
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { computed, ref } from 'vue';

// Props / Emits：保持与父组件的接口契约不变
const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '趋势数据展示',
  },
  startLabel: {
    type: String,
    default: '开始',
  },
  endLabel: {
    type: String,
    default: '结束',
  },
  startText: {
    type: String,
    default: '',
  },
  endText: {
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  hasData: {
    type: Boolean,
    default: false,
  },
  loadingText: {
    type: String,
    default: '加载中...',
  },
  emptyText: {
    type: String,
    default: '暂无数据',
  },
});

const emit = defineEmits(['update:show', 'close', 'pick-start', 'pick-end']);

// 图表实例引用：供父组件拿到 l-echart 句柄后执行 init
const chartRef = ref(null);

// 双向绑定桥接：将 u-popup 的 show 变更同步回父组件
const popupVisible = computed({
  get: () => props.show,
  set: value => emit('update:show', value),
});

// 暴露最小必要能力，避免父组件直接依赖内部实现细节
defineExpose({
  getChartRef: () => chartRef.value,
});
</script>

<style lang="scss" scoped>
.trend-popup {
  width: 680rpx;
  max-width: calc(100vw - 80rpx);
  padding: 24rpx;
  box-sizing: border-box;
}

.trend-popup-title {
  color: #173152;
  font-size: 30rpx;
  font-weight: 600;
}

.trend-time-range {
  margin-top: 18rpx;
  margin-bottom: 16rpx;
  display: flex;
  align-items: center;
}

.trend-time-item {
  flex: 1;
  padding: 12rpx 14rpx;
  border-radius: 8rpx;
  border: 1rpx solid #d8e6f3;
  background: #f7fbff;
  box-sizing: border-box;
}

.trend-time-label {
  display: block;
  color: #627893;
  font-size: 20rpx;
  line-height: 1.2;
}

.trend-time-value {
  display: block;
  margin-top: 8rpx;
  color: #1c3652;
  font-size: 22rpx;
  line-height: 1.25;
}

.trend-time-separator {
  width: 36rpx;
  text-align: center;
  color: #5f7894;
}

.trend-chart-area {
  height: 500rpx;
  border: 1rpx solid #d8e6f3;
  border-radius: 8rpx;
  background: #ffffff;
  overflow: hidden;
}

.trend-echart {
  width: 100%;
  height: 100%;
}

.trend-state-tip {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6c7f94;
  font-size: 24rpx;
}
</style>
