<template>
  <view class="ck-quality-rate-card" :class="`ck-quality-rate-card--${size}`">
    <!-- 右上角趋势切图水印：贴边裁切，不挤占标题行 -->
    <view
      v-if="showDeco"
      class="ck-quality-rate-card__deco-wrap"
      aria-hidden="true"
    >
      <image
        class="ck-quality-rate-card__deco"
        :src="decoSrc"
        mode="widthFix"
      />
      <view class="ck-quality-rate-card__deco-fade" />
    </view>

    <swiper
      class="ck-quality-rate-card__swiper"
      :class="`ck-quality-rate-card__swiper--${size}`"
      :current="slideIndex"
      :indicator-dots="false"
      :autoplay="false"
      :circular="slides.length > 1"
      @change="onSwiperChange"
    >
      <swiper-item
        v-for="(slide, index) in slides"
        :key="`${cardKey}-${index}`"
        class="ck-quality-rate-card__slide"
      >
        <view class="ck-quality-rate-card__body">
          <view class="ck-quality-rate-card__head">
            <text class="ck-quality-rate-card__title">{{ title }}</text>
          </view>

          <text class="ck-quality-rate-card__value">{{ slide.value }}</text>

          <view class="ck-quality-rate-card__trend">
            <text class="ck-quality-rate-card__trend-label">
              {{ compareLabel }}
            </text>
            <image
              class="ck-quality-rate-card__trend-icon"
              :src="getCockpitTrendIcon(slide.trendDir)"
              mode="aspectFit"
            />
            <text
              class="ck-quality-rate-card__trend-val"
              :class="
                slide.trendDir === 'up'
                  ? 'ck-quality-rate-card__trend-val--up'
                  : 'ck-quality-rate-card__trend-val--down'
              "
            >
              {{ slide.trendValue }}
            </text>
          </view>

          <view v-if="resolveTag(slide)" class="ck-quality-rate-card__tag">
            <text class="ck-quality-rate-card__tag-txt">
              {{ resolveTag(slide) }}
            </text>
          </view>

          <text v-if="slide.weaknessKey" class="ck-quality-rate-card__weakness">
            {{
              t('cockpit.qualityWeaknessText', {
                name: t(slide.weaknessKey),
              })
            }}
          </text>
        </view>
      </swiper-item>
    </swiper>

    <view v-if="slides.length > 1" class="ck-quality-rate-card__dots">
      <view
        v-for="(_, index) in slides"
        :key="`dot-${cardKey}-${index}`"
        class="ck-quality-rate-card__dot"
        :class="{
          'ck-quality-rate-card__dot--active': index === slideIndex,
        }"
      />
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  COCKPIT_ASSETS,
  getCockpitTrendIcon,
} from '../../utils/cockpit-assets.js';
import { getQualityCompareI18nKey } from '../../utils/cockpit-quality-i18n.js';

const props = defineProps({
  cardKey: {
    type: String,
    default: '',
  },
  title: {
    type: String,
    default: '',
  },
  size: {
    type: String,
    default: 'large',
  },
  slides: {
    type: Array,
    default: () => [],
  },
  showDeco: {
    type: Boolean,
    default: false,
  },
  /** 今日/昨日/本月，用于切换「较昨日」等对比文案 */
  activePeriod: {
    type: String,
    default: 'today',
  },
});

const { t } = useI18n();
const slideIndex = ref(0);
const decoSrc = COCKPIT_ASSETS.metricDeco;

const compareLabel = computed(() =>
  t(getQualityCompareI18nKey(props.activePeriod))
);

watch(
  () => props.slides,
  () => {
    slideIndex.value = 0;
  }
);

const resolveTag = slide => {
  if (!slide) return '';
  if (slide.tagKey) return t(slide.tagKey);
  if (slide.tag) return slide.tag;
  return '';
};

const onSwiperChange = e => {
  slideIndex.value = Number(e?.detail?.current || 0);
};
</script>

<style lang="scss" scoped>
@import '../../utils/cockpit-quality-shared.scss';

.ck-quality-rate-card {
  position: relative;
  background: $qualityCardBg;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 18rpx rgba(44, 118, 246, 0.06);
  overflow: hidden;
  box-sizing: border-box;
}

/* 对齐设计稿：右上角大水印约占卡片右上象限，左侧/下方渐隐融入白底 */
.ck-quality-rate-card__deco-wrap {
  position: absolute;
  top: -10rpx;
  right: -16rpx;
  width: 340rpx;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  border-top-right-radius: 20rpx;
  -webkit-mask-image: linear-gradient(
    to left,
    #000 42%,
    rgba(0, 0, 0, 0.4) 72%,
    transparent 100%
  );
  mask-image: linear-gradient(
    to left,
    #000 42%,
    rgba(0, 0, 0, 0.4) 72%,
    transparent 100%
  );
}

.ck-quality-rate-card__deco {
  display: block;
  width: 100%;
}

.ck-quality-rate-card__deco-fade {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  pointer-events: none;
  background:
    linear-gradient(
      90deg,
      $cockpitDecoStart 0%,
      rgba($cockpitDecoStart, 0.72) 14%,
      rgba($cockpitDecoMid, 0.22) 36%,
      transparent 54%
    ),
    linear-gradient(
      180deg,
      transparent 0%,
      rgba($cockpitDecoEnd, 0) 48%,
      rgba($cockpitDecoEnd, 0.78) 80%,
      $cockpitDecoEnd 100%
    );
}

.ck-quality-rate-card__swiper {
  position: relative;
  z-index: 1;
}

/* 对齐图一比例：略加高，避免半宽卡视觉过扁 */
.ck-quality-rate-card__swiper--large {
  height: 320rpx;
}

.ck-quality-rate-card__swiper--small {
  height: 340rpx;
}

.ck-quality-rate-card__slide {
  height: 100%;
  box-sizing: border-box;
}

.ck-quality-rate-card__body {
  height: 100%;
  padding: 24rpx 20rpx 40rpx;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.ck-quality-rate-card__head {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  margin-bottom: 12rpx;
}

.ck-quality-rate-card__title {
  color: $textColor;
  font-family: 'PingFang SC';
  font-size: 28rpx;
  font-style: normal;
  font-weight: 500;

  //   olor: #2f2f2f;

  //  font-size: 14px;
  //  font-style: normal;
  //  font-weight: 500;
  //  line-height: 22px;
}

.ck-quality-rate-card__value {
  color: #2f2f2f;
  font-family: 'DIN';
  font-size: 44rpx;
  font-style: normal;
  font-weight: 500;
  line-height: 52rpx;
}

.ck-quality-rate-card--small .ck-quality-rate-card__value {
  font-size: 44rpx;
  line-height: 52rpx;
}

.ck-quality-rate-card__trend {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-top: 8rpx;
  gap: 4rpx;
}

.ck-quality-rate-card__trend-label {
  // font-size: $app-font-size-sm;
  // line-height: 30rpx;
  // color: $selectColor;

  color: #00bb66;
  text-align: center;
  font-family: 'PingFang SC';
  font-size: 24rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 36rpx;
}

.ck-quality-rate-card__trend-icon {
  width: 18rpx;
  height: 18rpx;
}

.ck-quality-rate-card__trend-val {
  // font-size: $app-font-size-sm;
  font-size: 26rpx;
  line-height: 30rpx;
  font-weight: 400;

  //   color: #00bb66;
  //  font-family: "DIN";
  //  font-size: 13px;
  //  font-style: normal;
  //  font-weight: 400;
  //  line-height: 20px;
}

.ck-quality-rate-card__trend-val--up {
  color: $cockpitTrendUp;
}

.ck-quality-rate-card__trend-val--down {
  color: $cockpitTrendDown;
}

.ck-quality-rate-card__tag {
  align-self: flex-start;
  margin-top: 16rpx;
  display: flex;
  padding: 2rpx 12rpx;
  justify-content: center;
  align-items: center;
  border-radius: 20rpx;
  background: #1778fd1a;
}

.ck-quality-rate-card__tag-txt {
  // font-size: $app-font-size-xs;
  // line-height: 28rpx;
  // color: $mainColor;

  color: #1778fd;
  text-align: center;
  font-family: 'PingFang SC';
  font-size: 22rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 36rpx;
}

.ck-quality-rate-card__weakness {
  /* 短板沉底，中间留白对齐图一呼吸感；底部留给指示点 */
  margin-top: auto;
  padding-top: 16rpx;
  padding-bottom: 20rpx;
  color: #2f2f2f;
  font-family: 'PingFang SC';
  font-size: 24rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 36rpx;
}

.ck-quality-rate-card__dots {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 12rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  pointer-events: none;
}

/* 未激活：灰色小圆点；激活：主色胶囊条，对齐设计稿 */
.ck-quality-rate-card__dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 999rpx;
  background: #d9d9d9;
  transition: width 0.2s ease;
}

.ck-quality-rate-card__dot--active {
  width: 28rpx;
  background: $mainColor;
}
</style>

