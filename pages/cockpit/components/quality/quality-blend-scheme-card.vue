<template>
  <view class="ck-quality-blend">
    <view class="ck-quality-blend__head">
      <text class="ck-quality-blend__title">
        {{ $t('cockpit.qualityBlendTitle') }}
      </text>
      <text v-if="subtitle" class="ck-quality-blend__subtitle">
        {{ subtitle }}
      </text>
    </view>

    <view class="ck-quality-blend__body">
      <view class="ck-quality-blend__chart">
        <stat-donut-chart
          :segments="donutSegments"
          :center-title="centerTitle"
          :center-value="centerValue"
          size="240rpx"
        />
      </view>

      <view class="ck-quality-blend__legend">
        <view
          v-for="item in segments"
          :key="item.key"
          class="ck-quality-blend__legend-item"
        >
          <view
            class="ck-quality-blend__legend-dot"
            :style="{ backgroundColor: item.color }"
          />
          <text class="ck-quality-blend__legend-name">
            {{ $t(item.labelKey) }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import StatDonutChart from '@/pages/stat-analysis/components/stat-donut-chart.vue';

const props = defineProps({
  blend: {
    type: Object,
    default: () => ({}),
  },
  subtitle: {
    type: String,
    default: '',
  },
});

const { t } = useI18n();

const segments = computed(() => props.blend?.segments || []);

/** 环图中心：物料名 + 占比，对齐稿图「石灰石 20%」 */
const centerTitle = computed(() => {
  const key = props.blend?.centerLabelKey;
  return key ? t(key) : '';
});

const centerValue = computed(() => props.blend?.centerPercent || '');

const donutSegments = computed(() =>
  segments.value.map(item => ({
    key: item.key,
    label: t(item.labelKey),
    value: item.value,
    color: item.color,
  }))
);
</script>

<style lang="scss" scoped>
@import '../../utils/cockpit-quality-shared.scss';

.ck-quality-blend {
  margin: 16rpx $cockpitPagePad 8rpx;
  padding: 24rpx 20rpx 20rpx;
  border-radius: 20rpx;
  background: $qualityCardBg;
  box-shadow: 0 4rpx 18rpx rgba(44, 118, 246, 0.06);
  box-sizing: border-box;
}

.ck-quality-blend__head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.ck-quality-blend__title {
  font-size: $app-font-size-lg;
  line-height: 40rpx;
  font-weight: 600;
  color: $textColor;
}

.ck-quality-blend__subtitle {
  flex-shrink: 0;
  font-size: $app-font-size-sm;
  line-height: 32rpx;
  color: $selectColor;
}

.ck-quality-blend__body {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.ck-quality-blend__chart {
  flex-shrink: 0;
  width: 240rpx;
  height: 240rpx;
}

.ck-quality-blend__legend {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding-left: 8rpx;
}

.ck-quality-blend__legend-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.ck-quality-blend__legend-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 4rpx;
  flex-shrink: 0;
}

.ck-quality-blend__legend-name {
  font-size: $app-font-size-md;
  line-height: 34rpx;
  color: $textColor;
}
</style>
