<template>
  <view class="ck-env-stat-pair">
    <view
      v-for="item in statPairs"
      :key="item.key"
      class="ck-env-stat-card"
    >
      <text class="ck-env-stat-card__title">{{ $t(item.titleKey) }}</text>
      <view
        v-for="stat in item.stats"
        :key="stat.key"
        class="ck-env-stat-card__row"
      >
        <text class="ck-env-stat-card__label">{{ $t(stat.labelKey) }}</text>
        <text class="ck-env-stat-card__value">{{ stat.value }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  statPairs: {
    type: Array,
    default: () => [],
  },
});
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-environmental-shared.scss';
</style>
