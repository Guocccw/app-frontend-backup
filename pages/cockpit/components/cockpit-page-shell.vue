<template>
  <view class="ck-shell" :class="{ 'ck-shell--tabbar': withTabBar }">
    <view class="ck-shell__body">
      <slot />
    </view>
    <!-- 非 tabBar 栈页（如综合管理驾驶舱）挂载自定义底栏，与生产能源驾驶舱一致 -->
    <custom-app-tab-bar v-if="showTabBar" />
  </view>
</template>

<script setup>
defineProps({
  /** 是否为底部导航预留安全区 */
  withTabBar: {
    type: Boolean,
    default: true,
  },
  /** navigateTo 打开的驾驶舱页需显示自定义底栏 */
  showTabBar: {
    type: Boolean,
    default: false,
  },
});
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-shell-shared.scss';
</style>
