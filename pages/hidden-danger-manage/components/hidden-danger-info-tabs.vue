<template>
  <view class="hdi-tabs">
    <view
      v-for="tab in tabs"
      :key="tab.key"
      class="hdi-tab"
      :class="{ 'hdi-tab--active': activeTabKey === tab.key }"
      hover-class="hdi-tab--hover"
      :hover-stay-time="100"
      @click="$emit('change', tab.key)"
    >
      <text class="hdi-tab-txt">{{ tab.label }}</text>
    </view>
  </view>
</template>

<script setup>
defineProps({
  tabs: { type: Array, default: () => [] },
  activeTabKey: { type: String, default: 'detail' },
});

defineEmits(['change']);
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-info-shared.scss';
</style>
