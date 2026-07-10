<template>
  <view
    class="ck-shell"
    :class="{
      'ck-shell--tabbar': withTabBar,
      'ck-shell--custom-tabbar': showTabBar,
    }"
  >
    <view class="ck-shell__body">
      <slot />
    </view>
    <!-- 非 tabBar 栈页（如生产能源/环保驾驶舱）挂载自定义底栏；tabBar 页本身已有原生底栏 -->
    <custom-app-tab-bar v-if="showTabBar && !tabBarMasked" />
  </view>
</template>

<script setup>
import { inject, ref } from 'vue';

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

const tabBarMasked = inject('cockpitTabBarMasked', ref(false));
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-shell-shared.scss';
</style>
