<template>
  <cockpit-panel-card title-key="cockpit.equipmentOperationRateTitle">
    <view class="equipment-operation-rate-card__row">
      <view
        v-for="item in displayItems"
        :key="item.key"
        class="equipment-operation-rate-card__item"
      >
        <view class="equipment-operation-rate-card__icon-wrap">
          <image
            class="equipment-operation-rate-card__icon"
            :src="item.icon"
            mode="aspectFit"
          />
        </view>
        <text class="equipment-operation-rate-card__label">{{ item.label }}</text>
        <text class="equipment-operation-rate-card__percent">{{ item.percentText }}</text>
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

const displayItems = computed(() => [
  {
    key: 'rawMaterial',
    label: t('cockpit.equipmentRawMaterial'),
    percentText: `${formatPercent(props.data?.rawMaterial)}%`,
    icon: '/static/image/cockpit/material.png',
  },
  {
    key: 'calcination',
    label: t('cockpit.equipmentCalcination'),
    percentText: `${formatPercent(props.data?.calcination)}%`,
    icon: '/static/image/cockpit/firing.png',
  },
  {
    key: 'cementMill',
    label: t('cockpit.equipmentCementMill'),
    percentText: `${formatPercent(props.data?.cementMill)}%`,
    icon: '/static/image/cockpit/cementmill.png',
  },
]);

function formatPercent(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return Number.isInteger(num) ? String(num) : num.toFixed(1);
}
</script>

<style lang="scss" scoped>
.equipment-operation-rate-card__row {
  display: flex;
  align-items: stretch;
  gap: 16rpx;
}

.equipment-operation-rate-card__item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
  padding: 4rpx 0;
}

.equipment-operation-rate-card__icon-wrap {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.equipment-operation-rate-card__icon {
  width: 80rpx;
  height: 80rpx;
}

.equipment-operation-rate-card__label {
  font-size: 24rpx;
  color: #666666;
  line-height: 34rpx;
  text-align: center;
}

.equipment-operation-rate-card__percent {
  font-size: 32rpx;
  font-weight: 500;
  color: #2f2f2f;
  line-height: 44rpx;
}
</style>
