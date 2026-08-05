<template>
  <u-popup :show="show" mode="center" round="16" @close="$emit('close')">
    <view class="id-warn-popup">
      <scroll-view scroll-y class="id-warn-popup-scroll">
        <view v-if="bugReports.length" class="id-warn-section">
          <text class="id-warn-section-title">
            {{
              isTransit
                ? $t('inspectionTask.detailWarnPopupTransitHazard')
                : $t('inspectionTask.detailWarnPopupRecentHazard')
            }}
          </text>
          <view
            v-for="item in bugReports"
            :key="item.id"
            class="id-warn-item"
          >
            <text class="id-warn-item-code"
              >{{ $t('inspectionTask.detailOrderNo') }} {{ item.code }}</text
            >
            <text class="id-warn-item-desc">{{ item.description }}</text>
          </view>
        </view>

        <view v-if="repairTasks.length" class="id-warn-section">
          <text class="id-warn-section-title">
            {{ $t('inspectionTask.detailWarnPopupTransitRepair') }}
          </text>
          <view
            v-for="item in repairTasks"
            :key="item.id"
            class="id-warn-item"
          >
            <text class="id-warn-item-code"
              >{{ $t('inspectionTask.detailOrderNo') }} {{ item.code }}</text
            >
            <text class="id-warn-item-desc">{{ item.description }}</text>
          </view>
        </view>

        <view
          v-if="!bugReports.length && !repairTasks.length"
          class="id-warn-empty"
        >
          <text>{{ $t('inspectionTask.detailWarnPopupEmpty') }}</text>
        </view>
      </scroll-view>

      <!-- 底部固定区：不透明底 + 高层级，避免 scroll-view 内容透出到 Confirm -->
      <view class="id-warn-popup-footer">
        <view
          class="id-warn-popup-btn"
          hover-class="id-warn-popup-btn--hover"
          :hover-stay-time="100"
          @click="$emit('close')"
        >
          <text class="id-warn-popup-btn-txt">{{ $t('common.confirm') }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  show: { type: Boolean, default: false },
  level: { type: String, default: '' },
  bugReports: { type: Array, default: () => [] },
  repairTasks: { type: Array, default: () => [] },
});

defineEmits(['close']);

const isTransit = computed(() => props.level === 'INTRANSIT');
</script>

<style lang="scss" scoped>
.id-warn-popup {
  position: relative;
  z-index: 1;
  width: 620rpx;
  max-height: 70vh;
  background-color: $appLightBgColor;
  border-radius: 16rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.id-warn-popup-scroll {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  height: 56vh;
  max-height: 56vh;
  padding: 32rpx 32rpx 16rpx;
  box-sizing: border-box;
  overflow: hidden;
}

.id-warn-section + .id-warn-section {
  margin-top: 24rpx;
}

.id-warn-section-title {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 40rpx;
  margin-bottom: 12rpx;
}

.id-warn-item {
  padding: 16rpx 0;
  border-bottom: 1rpx solid $uni-bg-color-hover;
}

.id-warn-item-code {
  display: block;
  font-size: 26rpx;
  color: $selectColor;
  line-height: 36rpx;
}

.id-warn-item-desc {
  display: block;
  margin-top: 8rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  word-break: break-all;
}

.id-warn-empty {
  padding: 40rpx 0;
  text-align: center;
  font-size: 28rpx;
  color: $textLighterColor;
}

.id-warn-popup-footer {
  position: relative;
  z-index: 2;
  flex-shrink: 0;
  background-color: $appLightBgColor;
  padding: 16rpx 32rpx 32rpx;
  box-sizing: border-box;
}

.id-warn-popup-btn {
  height: 80rpx;
  border-radius: 12rpx;
  background: linear-gradient(
    280deg,
    $mainColor 1.47%,
    lighten($mainColor, 12%) 89.84%
  );
  display: flex;
  align-items: center;
  justify-content: center;
}

.id-warn-popup-btn-txt {
  font-size: 30rpx;
  color: $appLightBgColor;
  font-weight: 500;
}

.id-warn-popup-btn--hover {
  opacity: 0.9;
}
</style>
