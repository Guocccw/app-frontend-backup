<template>
  <view class="ec-card safe-hazard-inspection-card">
    <text class="safe-hazard-inspection-card__title">{{
      $t('ehs.cockpit.hazardInspectionTitle')
    }}</text>

    <view class="safe-hazard-inspection-card__panel">
      <view class="safe-hazard-inspection-card__types">
        <view class="safe-hazard-inspection-card__type-item">
          <view class="safe-hazard-inspection-card__type-icon safe-hazard-inspection-card__type-icon--major">
            <u-icon name="warning-fill" color="#F04438" size="18" />
          </view>
          <view class="safe-hazard-inspection-card__type-body">
            <text class="safe-hazard-inspection-card__type-label">{{
              $t('ehs.cockpit.majorHazard')
            }}</text>
            <text class="safe-hazard-inspection-card__type-value">{{ data.majorCount ?? 0 }}</text>
          </view>
        </view>
        <view class="safe-hazard-inspection-card__type-item">
          <view class="safe-hazard-inspection-card__type-icon safe-hazard-inspection-card__type-icon--general">
            <u-icon name="list-dot" color="#1677FF" size="18" />
          </view>
          <view class="safe-hazard-inspection-card__type-body">
            <text class="safe-hazard-inspection-card__type-label">{{
              $t('ehs.cockpit.generalHazard')
            }}</text>
            <text class="safe-hazard-inspection-card__type-value">{{ data.generalCount ?? 0 }}</text>
          </view>
        </view>
      </view>

      <view class="safe-hazard-inspection-card__chart">
        <app-echart :option="chartOption" />
      </view>

      <view class="safe-hazard-inspection-card__legend">
        <view
          v-for="item in legendItems"
          :key="item.key"
          class="safe-hazard-inspection-card__legend-item"
        >
          <view
            class="safe-hazard-inspection-card__legend-dot"
            :style="{ backgroundColor: item.color }"
          />
          <text class="safe-hazard-inspection-card__legend-label">{{ item.label }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import AppEchart from '@/components/app-echart/app-echart.vue';
import { buildSafeCockpitDonutOption } from '../utils/safe-cockpit-chart.js';

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
});

const { t } = useI18n();
const chartOption = ref({});

const legendItems = computed(() => props.data?.segments || []);

watch(
  () => props.data,
  data => {
    const unrectified = data?.unrectified ?? 0;
    const total = data?.total ?? 0;
    const nextOption = buildSafeCockpitDonutOption(data?.segments || [], {
      centerValue: `${unrectified}/${total}`,
      centerTitle: t('ehs.cockpit.hazardCenterSubtitle'),
      valueOnTop: true,
    });
    chartOption.value = JSON.parse(JSON.stringify(nextOption));
  },
  { immediate: true, deep: true }
);
</script>

<style lang="scss" scoped>
.safe-hazard-inspection-card__title {
  display: block;
  margin-bottom: 20rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.safe-hazard-inspection-card__panel {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.safe-hazard-inspection-card__types {
  // flex: 0 0 168rpx;
  width: 210rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 16rpx;
  border-radius: 12rpx;
  background: #f7f9fc;
  box-sizing: border-box;
}

.safe-hazard-inspection-card__type-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.safe-hazard-inspection-card__type-icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.safe-hazard-inspection-card__type-icon--major {
  background: #fff1f0;
}

.safe-hazard-inspection-card__type-icon--general {
  background: #eaf2ff;
}

.safe-hazard-inspection-card__type-body {
  min-width: 0;
}

.safe-hazard-inspection-card__type-label {
  display: block;
  font-size: 22rpx;
  color: $textLighterColor;
  line-height: 30rpx;
}

.safe-hazard-inspection-card__type-value {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 40rpx;
}

.safe-hazard-inspection-card__chart {
  flex: 1;
  // width: 220rpx;
  height: 280rpx;
  min-width: 200rpx;
}

.safe-hazard-inspection-card__legend {
  flex: 0 0 88rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.safe-hazard-inspection-card__legend-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.safe-hazard-inspection-card__legend-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
}

.safe-hazard-inspection-card__legend-label {
  font-size: 22rpx;
  color: $textLighterColor;
  line-height: 30rpx;
}
</style>
