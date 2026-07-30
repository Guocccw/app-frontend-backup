<template>
  <view
    class="id-warn"
    :class="{
      'id-warn--transit': level === 'INTRANSIT',
      'id-warn--recent': level && level !== 'INTRANSIT',
    }"
    hover-class="id-warn--hover"
    :hover-stay-time="100"
    @click="$emit('click')"
  >
    <image
      class="id-warn-icon"
      src="/static/image/device-alarm/level-2.png"
      mode="aspectFit"
    />
    <text class="id-warn-text"
      >{{ $t('inspectionTask.detailWarnPrefix') }} {{ message }}</text
    >
    <image
      class="id-warn-arrow"
      src="/static/image/mine/arrow-right.png"
      mode="aspectFit"
    />
  </view>
</template>

<script setup>
defineProps({
  message: { type: String, default: '' },
  level: { type: String, default: '' },
});

defineEmits(['click']);
</script>

<style lang="scss" scoped>
.id-warn {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 20rpx 32rpx;
  box-sizing: border-box;
}

/* 在途：浅红底 + 红色文案，对齐归档 INTRANSIT */
.id-warn--transit {
  background-color: rgba(236, 91, 86, 0.15);
}

.id-warn--transit .id-warn-text {
  color: $errorColor;
}

/* 近期隐患：浅黄底，对齐归档 RECENTTYPE2 */
.id-warn--recent {
  background-color: rgba(239, 175, 65, 0.2);
}

.id-warn--recent .id-warn-text {
  color: #b36b00;
}

.id-warn-icon {
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
}

.id-warn-text {
  flex: 1;
  min-width: 0;
  margin: 0 12rpx;
  font-size: 26rpx;
  line-height: 36rpx;
}

.id-warn-arrow {
  width: 24rpx;
  height: 24rpx;
  flex-shrink: 0;
  opacity: 0.45;
}

.id-warn--hover {
  opacity: 0.92;
}
</style>

