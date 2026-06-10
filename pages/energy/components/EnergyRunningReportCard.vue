<template>
  <view class="report-card" @click="$emit('click', item)">
    <view class="report-title">
      <text>【{{ item.code }}】</text>
      <text>{{ item.name }}</text>
    </view>

    <view class="gauge">
      <l-echart class="gauge-chart" :ref="el => $emit('bindChart', el, item.id)"></l-echart>
    </view>

    <view class="status-list">
      <view v-for="row in item.statusRows" :key="row.label + row.color" class="status-row">
        <text class="status-label" :style="{ color: row.color }">{{ row.label }}</text>
        <text class="status-value">{{ row.valueText }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  item: { type: Object, required: true }
});

defineEmits(['click', 'bindChart']);
</script>

<style scoped lang="scss">
.report-card {
  margin: 0 24rpx 32rpx;
  padding: 30rpx 40rpx 24rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.report-title {
  display: flex;
  align-items: center;
  gap: 16rpx;
  font-size: 28rpx;
  line-height: 40rpx;
  font-weight: 600;
  color: #333333;
}

.gauge {
  position: relative;
  width: 100%;
  height: 300rpx;
  margin: 28rpx auto 4rpx;
  overflow: hidden;
}

.gauge-chart {
  position: absolute;
}

.status-list {
  width: 520rpx;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.status-row {
  min-height: 72rpx;
  padding: 14rpx 28rpx;
  border: 1rpx solid #dceaff;
  border-radius: 10rpx;
  background: linear-gradient(180deg, #f0f7ff 0%, #ffffff 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  box-sizing: border-box;
}

.status-label {
  flex: 0 0 auto;
  font-size: 26rpx;
  line-height: 36rpx;
}

.status-value {
  flex: 1;
  min-width: 0;
  text-align: right;
  font-size: 26rpx;
  line-height: 36rpx;
  color: #777777;
  overflow-wrap: anywhere;
  word-break: break-all;
}
</style>
