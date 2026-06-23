<template>
  <view v-if="show" class="wsa-landscape">
    <view class="wsa-landscape-header">
      <view
        class="wsa-landscape-back"
        hover-class="wsa-landscape-back--hover"
        :hover-stay-time="100"
        @click="$emit('close')"
      >
        <uni-icons type="left" size="20" color="#333333" />
      </view>
      <scroll-view scroll-x class="wsa-landscape-breadcrumb-scroll" :show-scrollbar="false">
        <view class="wsa-landscape-breadcrumb">
          <template v-for="(segment, index) in breadcrumbSegments" :key="`${segment}-${index}`">
            <text v-if="index > 0" class="wsa-landscape-breadcrumb-sep">&gt;</text>
            <text class="wsa-landscape-breadcrumb-item">{{ segment }}</text>
          </template>
        </view>
      </scroll-view>
    </view>

    <view class="wsa-landscape-body">
      <view class="wsa-landscape-card">
        <text class="wsa-landscape-card-title">{{ titleText }}</text>
        <view
          class="wsa-landscape-chart-wrap"
          :class="{ 'wsa-landscape-chart-wrap--tap': toggleOnChartTap }"
          @tap="handleChartTap"
        >
          <app-echart :option="chartOption" />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppEchart from '@/components/app-echart/app-echart.vue';

const props = defineProps({
  show: { type: Boolean, default: false },
  titleText: { type: String, default: '' },
  breadcrumbSegments: { type: Array, default: () => [] },
  chartOption: { type: Object, default: () => ({}) },
  toggleOnChartTap: { type: Boolean, default: false },
});

const emit = defineEmits(['close']);

function handleChartTap() {
  if (props.toggleOnChartTap) {
    emit('close');
  }
}
</script>

<style lang="scss" scoped>
.wsa-landscape {
  position: fixed;
  inset: 0;
  z-index: 999;
  display: flex;
  flex-direction: column;
  padding: calc(12rpx + env(safe-area-inset-top)) calc(24rpx + env(safe-area-inset-right))
    calc(12rpx + env(safe-area-inset-bottom)) calc(24rpx + env(safe-area-inset-left));
  background: linear-gradient(180deg, #e6f0ff 0%, #f5f7fa 38%, #f5f7fa 100%);
  box-sizing: border-box;
}

.wsa-landscape-header {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  min-height: 64rpx;
  margin-bottom: 12rpx;
}

.wsa-landscape-back {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.wsa-landscape-back--hover {
  opacity: 0.75;
}

.wsa-landscape-breadcrumb-scroll {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
}

.wsa-landscape-breadcrumb {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
}

.wsa-landscape-breadcrumb-item {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  line-height: 40rpx;
  white-space: nowrap;
}

.wsa-landscape-breadcrumb-sep {
  margin: 0 8rpx;
  font-size: 28rpx;
  color: #666666;
  line-height: 40rpx;
}

.wsa-landscape-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.wsa-landscape-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 24rpx 28rpx 20rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(31, 67, 124, 0.08);
  box-sizing: border-box;
}

.wsa-landscape-card-title {
  flex-shrink: 0;
  margin-bottom: 8rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  line-height: 42rpx;
}

.wsa-landscape-chart-wrap {
  flex: 1;
  min-height: 0;
  width: 100%;
}

.wsa-landscape-chart-wrap--tap {
  position: relative;
}
</style>
