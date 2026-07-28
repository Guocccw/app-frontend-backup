<template>
  <view
    class="id-audio-chip"
    hover-class="id-audio-chip--hover"
    :hover-stay-time="100"
    @tap.stop="onTapPlay"
  >
    <view class="id-audio-wave-wrap">
      <view
        v-for="bar in waveBars"
        :key="bar"
        class="id-audio-bar"
        :style="{ height: `${bar}rpx` }"
      />
    </view>
    <text class="id-audio-duration">{{ audio.durationText || '0\'\'' }}</text>
    <view class="id-audio-play">
      <view class="id-audio-play-triangle" />
    </view>
  </view>
</template>

<script setup>
const waveBars = [16, 24, 20, 28, 18, 26, 22, 30, 20, 24, 18, 26];

const props = defineProps({
  audio: { type: Object, required: true },
});

const emit = defineEmits(['play-click']);

/** App 端用 tap；避免自定义事件名 play 与原生媒体事件冲突 */
function onTapPlay() {
  emit('play-click', props.audio);
}
</script>

<style lang="scss" scoped>
.id-audio-chip {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  min-width: 240rpx;
  height: 64rpx;
  padding: 0 12rpx 0 20rpx;
  border-radius: 32rpx;
  background: linear-gradient(90deg, $mainColor 0%, lighten($mainColor, 12%) 100%);
  gap: 12rpx;
  box-sizing: border-box;
}

.id-audio-wave-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4rpx;
  height: 32rpx;
}

.id-audio-bar {
  width: 4rpx;
  border-radius: 2rpx;
  background-color: rgba(255, 255, 255, 0.85);
}

.id-audio-duration {
  flex: 1;
  font-size: 26rpx;
  color: $appLightBgColor;
  line-height: 64rpx;
  white-space: nowrap;
}

.id-audio-play {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.id-audio-play-triangle {
  width: 0;
  height: 0;
  margin-left: 4rpx;
  border-top: 10rpx solid transparent;
  border-bottom: 10rpx solid transparent;
  border-left: 14rpx solid $appLightBgColor;
}

.id-audio-chip--hover {
  opacity: 0.92;
}
</style>
