<template>
  <view class="ck-quality-indicator">
    <view class="ck-quality-indicator__head">
      <text class="ck-quality-indicator__title">
        {{ $t('cockpit.qualityIndicatorTitle') }}
      </text>
      <text v-if="subtitle" class="ck-quality-indicator__subtitle">
        {{ subtitle }}
      </text>
    </view>

    <view
      class="ck-quality-indicator__grid"
      :class="`ck-quality-indicator__grid--cols-${columns}`"
    >
      <view
        v-for="item in items"
        :key="item.key"
        class="ck-quality-indicator__tile"
        :class="`ck-quality-indicator__tile--cols-${columns}`"
      >
        <view class="ck-quality-indicator__main">
          <text class="ck-quality-indicator__name">
            {{ $t(item.labelKey) }}
          </text>
          <text
            class="ck-quality-indicator__value"
            :class="{
              'ck-quality-indicator__value--abnormal':
                item.status === 'abnormal',
            }"
          >
            {{ item.value }}
          </text>
        </view>
        <view
          class="ck-quality-indicator__status"
          :class="`ck-quality-indicator__status--${item.status}`"
        >
          <text class="ck-quality-indicator__status-txt">
            {{ statusLabel(item.status) }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { getQualityStatusI18nKey } from '../../utils/cockpit-quality-i18n.js';

defineProps({
  items: {
    type: Array,
    default: () => [],
  },
  /** 右侧副标题，如「熟料 · 出窑熟料」 */
  subtitle: {
    type: String,
    default: '',
  },
  /** 2 列默认；生料稿为 3 列 */
  columns: {
    type: Number,
    default: 2,
  },
});

const { t } = useI18n();

const statusLabel = status => {
  const key = getQualityStatusI18nKey(status);
  return key ? t(key) : '';
};
</script>

<style lang="scss" scoped>
@import '../../utils/cockpit-quality-shared.scss';

.ck-quality-indicator {
  margin: 16rpx $cockpitPagePad 8rpx;
  padding: 24rpx 20rpx 12rpx;
  border-radius: 20rpx;
  background: $qualityCardBg;
  box-shadow: 0 4rpx 18rpx rgba(44, 118, 246, 0.06);
  box-sizing: border-box;
}

.ck-quality-indicator__head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.ck-quality-indicator__title {
  font-size: $app-font-size-lg;
  line-height: 40rpx;
  font-weight: 600;
  color: $textColor;
}

.ck-quality-indicator__subtitle {
  flex-shrink: 0;
  font-size: $app-font-size-sm;
  line-height: 32rpx;
  color: $selectColor;
}

.ck-quality-indicator__grid {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  margin: 0 -8rpx;
}

.ck-quality-indicator__tile {
  width: calc(50% - 16rpx);
  margin: 0 8rpx 16rpx;
  padding: 18rpx 16rpx;
  border-radius: 14rpx;
  background: $qualityIndicatorTileBg;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 8rpx;
  box-sizing: border-box;
}

.ck-quality-indicator__tile--cols-3 {
  position: relative;
  width: calc(33.333% - 16rpx);
  padding: 14rpx 10rpx 14rpx;
  flex-direction: column;
  align-items: flex-start;
  gap: 10rpx;
}

.ck-quality-indicator__tile--cols-3 .ck-quality-indicator__main {
  width: 100%;
  padding-right: 8rpx;
}

.ck-quality-indicator__tile--cols-3 .ck-quality-indicator__name {
  font-size: $app-font-size-sm;
  line-height: 30rpx;
  padding-right: 56rpx;
}

.ck-quality-indicator__tile--cols-3 .ck-quality-indicator__value {
  font-size: $app-font-size-xl;
  line-height: 36rpx;
  color: $mainColor;
}

.ck-quality-indicator__tile--cols-3 .ck-quality-indicator__status {
  position: absolute;
  top: 12rpx;
  right: 10rpx;
  align-self: auto;
}

.ck-quality-indicator__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.ck-quality-indicator__name {
  font-size: $app-font-size-md;
  line-height: 34rpx;
  color: $textColor;
}

.ck-quality-indicator__value {
  font-size: $app-font-size-xxl;
  line-height: 40rpx;
  font-weight: 700;
  color: $textColor;
}

.ck-quality-indicator__value--abnormal {
  color: $cockpitTrendUp;
}

.ck-quality-indicator__status {
  flex-shrink: 0;
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
}

.ck-quality-indicator__status--pass {
  background: $qualityStatusNormalBg;
}

.ck-quality-indicator__status--abnormal {
  background: $qualityStatusAbnormalBg;
}

.ck-quality-indicator__status--attention {
  background: $qualityStatusAttentionBg;
}

.ck-quality-indicator__status-txt {
  font-size: $app-font-size-xs;
  line-height: 28rpx;
  white-space: nowrap;
}

.ck-quality-indicator__status--pass .ck-quality-indicator__status-txt {
  color: $qualityStatusNormalText;
}

.ck-quality-indicator__status--abnormal .ck-quality-indicator__status-txt {
  color: $qualityStatusAbnormalText;
}

.ck-quality-indicator__status--attention .ck-quality-indicator__status-txt {
  color: $qualityStatusAttentionText;
}
</style>
