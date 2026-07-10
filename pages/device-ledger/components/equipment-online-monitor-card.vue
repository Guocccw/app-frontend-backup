<template>
  <view class="equipment-online-monitor-card card-layout">
    <text class="equipment-online-monitor-card__title">{{
      $t('device.cockpit.onlineMonitorTitle')
    }}</text>
    <view class="equipment-online-monitor-card__row">
      <view
        v-for="item in displayItems"
        :key="item.key"
        class="equipment-online-monitor-card__item"
      >
        <text
          class="equipment-online-monitor-card__count"
          :class="`equipment-online-monitor-card__count--${item.key}`"
          >{{ item.count }}</text
        >
        <text class="equipment-online-monitor-card__label">{{ item.label }}</text>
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

const displayItems = computed(() => [
  {
    key: 'normal',
    label: t('device.cockpit.statusNormal'),
    count: Number(props.data?.normal) || 0,
  },
  {
    key: 'alarm',
    label: t('device.cockpit.statusAlarm'),
    count: Number(props.data?.alarm) || 0,
  },
  {
    key: 'warning',
    label: t('device.cockpit.statusWarning'),
    count: Number(props.data?.warning) || 0,
  },
  {
    key: 'shutdown',
    label: t('device.cockpit.statusShutdown'),
    count: Number(props.data?.shutdown) || 0,
  },
]);
</script>

<style lang="scss" scoped>
.equipment-online-monitor-card {
  // padding: 24rpx;
  margin-top: 36rpx;
  border-radius: 24rpx;
  border-radius: 12px;
  border: 1px solid #FFF;
  background: linear-gradient(95deg, #ffffff99 31.53%, #ebf1ff99 88.27%);
  box-shadow: 0 2px 10px 0 #0000000d;
  box-sizing: border-box;
  color: #2f2f2f; // 默认颜色
}



.equipment-online-monitor-card__title {
  display: block;
   font-family: "PingFang SC";
  margin-bottom: 8rpx;
  font-size: 28rpx;
  font-weight:700;
  color: #2f2f2f;
  line-height: 42rpx;
}

.equipment-online-monitor-card__row {
  display: flex;
  align-items: stretch;
}

.equipment-online-monitor-card__item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.equipment-online-monitor-card__count {
  font-size: 48rpx;
  font-weight: 700;
  line-height: 64rpx;
  font-family: "DIN";
}

.equipment-online-monitor-card__count--normal {
  color: $textColor;
}

.equipment-online-monitor-card__count--alarm {
  color: $errorColor;
}

.equipment-online-monitor-card__count--warning {
  color: #f5a623;
}

.equipment-online-monitor-card__count--shutdown {
  color: $textLighterColor;
}

.equipment-online-monitor-card__label {
  font-size: 24rpx;
  color: #666666;
  line-height: 34rpx;
}
</style>
