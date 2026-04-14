<template>
  <view class="section-card section-card-first section-card-plain">
    <view class="section-title-row">
      <text class="section-title">{{ $t('system.homeFeatureSectionTitle') }}</text>
      <up-icon
        name="arrow-right"
        color="#333333"
        size="12"
        @click="onMore"
      ></up-icon>
    </view>
    <swiper
      v-if="hasFeatureMenu"
      class="feature-swiper"
      :class="featureSwiperClass"
      :indicator-dots="false"
      indicator-color="#999999"
      indicator-active-color="#1456F0"
      :circular="false"
      :autoplay="false"
      :current="currentFeaturePage"
      @change="onFeatureSwiperChange"
    >
      <swiper-item
        v-for="(page, pageIndex) in featurePages"
        :key="pageIndex"
      >
        <view class="feature-grid">
          <view
            class="feature-item"
            v-for="item in page"
            :key="item.key"
            @click="onItemClick(item)"
          >
            <image
              class="feature-icon"
              :src="item.icon"
              :mode="getFeatureImageMode(item.key)"
            ></image>
            <text class="feature-text">{{ item.label }}</text>
          </view>
        </view>
      </swiper-item>
    </swiper>
    <view v-else class="feature-empty-grid">
      <view class="feature-grid">
        <view class="feature-item" @click="onMore">
          <view class="feature-icon feature-icon-add">
            <up-icon
              name="plus-circle"
              color="#1456F0"
              size="34"
            ></up-icon>
          </view>
          <text class="feature-text">{{ $t('system.homeFeatureSectionAdd') }}</text>
        </view>
      </view>
    </view>
    <view class="feature-indicator" v-if="featurePages.length > 1">
      <view
        class="feature-dot"
        :class="{ active: currentFeaturePage === idx }"
        v-for="(_, idx) in featurePages"
        :key="idx"
      ></view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { $t } from '@/locale';

const props = defineProps({
  featureList: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['more', 'itemClick']);

const FEATURE_ROW_SIZE = 5;
const FEATURE_PAGE_SIZE = FEATURE_ROW_SIZE * 2;

const currentFeaturePage = ref(0);

const list = computed(() => props.featureList || []);

const hasFeatureMenu = computed(() => list.value.length > 0);

const featureSwiperRows = computed(() => {
  const count = list.value.length;
  if (count <= 0) return 1;
  return count <= FEATURE_ROW_SIZE ? 1 : 2;
});

const featureSwiperClass = computed(() => {
  return featureSwiperRows.value === 1
    ? 'feature-swiper-one-row'
    : 'feature-swiper-two-rows';
});

const featurePages = computed(() => {
  const pages = [];
  const src = list.value;
  for (let i = 0; i < src.length; i += FEATURE_PAGE_SIZE) {
    pages.push(src.slice(i, i + FEATURE_PAGE_SIZE));
  }
  return pages;
});

const getFeatureImageMode = () => {
  return 'aspectFit';
};

const onMore = () => {
  emit('more');
};

const onItemClick = item => {
  emit('itemClick', item);
};

const onFeatureSwiperChange = event => {
  currentFeaturePage.value = event?.detail?.current || 0;
};

watch(
  featurePages,
  pages => {
    const maxIndex = Math.max(0, pages.length - 1);
    if (currentFeaturePage.value > maxIndex) {
      currentFeaturePage.value = 0;
    }
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped>
.section-card {
  margin: 14rpx 20rpx 0;
  padding: 22rpx 20rpx;
  background: $appLightBgColor;
  border-radius: 18rpx;
}
.section-card-plain {
  margin: 0;
  padding: 22rpx 20rpx;
  background: transparent;
  border-radius: 0;
}
.section-card-first {
  margin-top: 0;
  padding-top: 20rpx;
}
.section-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.section-title {
  color: $textColor;
  font-size: 32rpx;
  font-weight: 600;
}
.feature-grid {
  margin-top: 18rpx;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  row-gap: 22rpx;
}
.feature-swiper {
  width: 100%;
}
.feature-swiper-one-row {
  height: 150rpx;
}
.feature-swiper-two-rows {
  height: 300rpx;
}
.feature-empty-grid {
  margin-top: 18rpx;
}
.feature-icon-add {
  border-radius: 50%;
  border: 2rpx dashed #b8cbff;
  background: #f7f9fc;
}
.feature-indicator {
  margin-top: 6rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
}
.feature-dot {
  width: 22rpx;
  height: 6rpx;
  border-radius: 8rpx;
  background: rgba(153, 153, 153, 0.54);
}
.feature-dot.active {
  background: #1456f0;
}
.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.feature-icon {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.feature-text {
  margin-top: 12rpx;
  color: $textColor;
  font-size: 24rpx;
  line-height: 28rpx;
}
</style>
