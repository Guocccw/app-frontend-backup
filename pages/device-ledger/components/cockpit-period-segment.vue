<template>
  <view class="cockpit-period-segment">
    <view
      v-for="item in periodOptions"
      :key="item.key"
      class="cockpit-period-segment__item"
      :class="{ 'cockpit-period-segment__item--active': modelValue === item.key }"
      hover-class="cockpit-period-segment__item--hover"
      :hover-stay-time="100"
      @click="onSelect(item.key)"
    >
      <text
        class="cockpit-period-segment__text"
        :class="{ 'cockpit-period-segment__text--active': modelValue === item.key }"
        >{{ item.label }}</text
      >
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  modelValue: {
    type: String,
    default: 'yesterday',
  },
});

const emit = defineEmits(['update:modelValue', 'change']);

const { t } = useI18n();

const periodOptions = computed(() => [
  { key: 'today', label: t('device.cockpit.periodToday') },
  { key: 'yesterday', label: t('device.cockpit.periodYesterday') },
  { key: 'month', label: t('device.cockpit.periodMonth') },
]);

function onSelect(key) {
  if (key === props.modelValue) return;
  emit('update:modelValue', key);
  emit('change', key);
}
</script>

<style lang="scss" scoped>
.cockpit-period-segment {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 24rpx;
}

.cockpit-period-segment__item {
  flex: 1;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
  background: $appLightBgColor;
  border: 2rpx solid transparent;
  box-sizing: border-box;
}

.cockpit-period-segment__item--active {
  border-color: rgba(23, 120, 253, 0.7);
  background: rgba(23, 120, 253, 0.08);
}

.cockpit-period-segment__item--hover {
  opacity: 0.92;
}

.cockpit-period-segment__text {
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.cockpit-period-segment__text--active {
  color: #1778fd;
  font-weight: 600;
}
</style>
