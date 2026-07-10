<template>
  <view class="ec-card safe-today-overview-card">
    <view class="safe-today-overview-card__head">
      <text class="safe-today-overview-card__title">{{
        $t('ehs.cockpit.todayOverviewTitle')
      }}</text>
      <image
        class="safe-today-overview-card__deco"
        src="/static/image/home-energy/energy-trend-up.svg"
        mode="aspectFit"
      />
    </view>
    <view class="safe-today-overview-card__grid">
      <view
        v-for="item in metricItems"
        :key="item.key"
        class="safe-today-overview-card__item"
      >
        <text class="safe-today-overview-card__label">{{ item.label }}</text>
        <text
          class="safe-today-overview-card__value"
          :class="{ 'safe-today-overview-card__value--danger': item.danger }"
          >{{ item.value }}</text
        >
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
});

const { t } = useI18n();

const metricItems = computed(() => [
  {
    key: 'pendingHazard',
    label: t('ehs.cockpit.pendingHazard'),
    value: props.data?.pendingHazard ?? 0,
    danger: true,
  },
  {
    key: 'dangerousWorkCount',
    label: t('ehs.cockpit.dangerousWorkCount'),
    value: props.data?.dangerousWorkCount ?? 0,
    danger: false,
  },
  {
    key: 'algorithmAlarmCount',
    label: t('ehs.cockpit.algorithmAlarmCount'),
    value: props.data?.algorithmAlarmCount ?? 0,
    danger: true,
  },
  {
    key: 'completedActivityCount',
    label: t('ehs.cockpit.completedActivityCount'),
    value: props.data?.completedActivityCount ?? 0,
    danger: false,
  },
]);
</script>

<style lang="scss" scoped>
.safe-today-overview-card__head {
  position: relative;
  margin-bottom: 20rpx;
}

.safe-today-overview-card__title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.safe-today-overview-card__deco {
  position: absolute;
  top: -8rpx;
  right: 0;
  width: 80rpx;
  height: 80rpx;
  opacity: 0.35;
}

.safe-today-overview-card__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
}

.safe-today-overview-card__item {
  padding: 20rpx 16rpx;
  border-radius: 12rpx;
  background: #f7f9fc;
  box-sizing: border-box;
}

.safe-today-overview-card__label {
  display: block;
  margin-bottom: 12rpx;
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.safe-today-overview-card__value {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 48rpx;
}

.safe-today-overview-card__value--danger {
  color: #f04438;
}
</style>
