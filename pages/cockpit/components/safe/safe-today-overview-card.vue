<template>
  <cockpit-panel-card
    title-key="cockpit.safetyTodayOverviewTitle"
    variant="gradient"
    deco="image"
  >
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
  </cockpit-panel-card>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import CockpitPanelCard from '../cockpit-panel-card.vue';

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
    label: t('cockpit.safetyPendingHazard'),
    value: props.data?.pendingHazard ?? 0,
    danger: true,
  },
  {
    key: 'dangerousWorkCount',
    label: t('cockpit.safetyDangerousWorkCount'),
    value: props.data?.dangerousWorkCount ?? 0,
    danger: false,
  },
  {
    key: 'algorithmAlarmCount',
    label: t('cockpit.safetyAlgorithmAlarmCount'),
    value: props.data?.algorithmAlarmCount ?? 0,
    danger: true,
  },
  {
    key: 'completedActivityCount',
    label: t('cockpit.safetyCompletedActivityCount'),
    value: props.data?.completedActivityCount ?? 0,
    danger: false,
  },
]);
</script>

<style lang="scss" scoped>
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
