<template>
  <scroll-view class="rck-section-tabs-scroll" scroll-x :show-scrollbar="false">
    <view class="rck-section-tabs-track">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        class="rck-section-tab"
        :class="{ 'rck-section-tab--active': activeKey === tab.key }"
        @click="onTabClick(tab.key)"
      >
        <text class="rck-section-tab-txt">{{ $t(tab.labelKey) }}</text>
      </view>
    </view>
  </scroll-view>
</template>

<script setup>
const emit = defineEmits(['update:activeKey', 'change']);

defineProps({
  tabs: {
    type: Array,
    default: () => [],
  },
  activeKey: {
    type: String,
    default: '',
  },
});

const onTabClick = key => {
  emit('update:activeKey', key);
  emit('change', key);
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-dashboard-shared.scss';
</style>

