<template>
  <cockpit-page-shell :with-tab-bar="withTabBar" :show-tab-bar="showTabBar">
    <view class="ck-page-layout">
      <view class="ck-page-layout__header">
        <cockpit-page-header
          :dashboard-title="dashboardTitle"
          :production-line-label="productionLineLabel"
          :active-period="activePeriod"
          @update:active-period="onPeriodChange"
          @open-dashboard-drawer="emit('open-dashboard-drawer')"
          @open-line-picker="emit('open-line-picker')"
        >
          <template v-if="$slots['filter-row']" #filter-row>
            <slot name="filter-row" />
          </template>
        </cockpit-page-header>
      </view>

      <scroll-view
        class="ck-page-layout__scroll"
        :class="scrollClass"
        scroll-y
        enable-flex
        :show-scrollbar="false"
        :scroll-into-view="scrollIntoView"
        :scroll-with-animation="scrollWithAnimation"
      >
        <view class="ck-page-layout__scroll-body">
          <view v-if="$slots['header-hero']" class="ck-page-layout__hero">
            <slot name="header-hero" />
          </view>
          <slot />
        </view>
      </scroll-view>

      <view v-if="$slots.overlay" class="ck-page-layout__overlay">
        <slot name="overlay" />
      </view>
    </view>
  </cockpit-page-shell>
</template>

<script setup>
import { provide, ref } from 'vue';
import CockpitPageShell from './cockpit-page-shell.vue';
import CockpitPageHeader from './cockpit-page-header.vue';

/** 弹层（选择驾驶舱等）打开时隐藏自定义底栏 */
const tabBarMasked = ref(false);
provide('cockpitTabBarMasked', tabBarMasked);

const emit = defineEmits([
  'update:activePeriod',
  'open-dashboard-drawer',
  'open-line-picker',
]);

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
  dashboardTitle: {
    type: String,
    default: '',
  },
  productionLineLabel: {
    type: String,
    default: '',
  },
  activePeriod: {
    type: String,
    default: 'today',
  },
  scrollIntoView: {
    type: String,
    default: '',
  },
  scrollWithAnimation: {
    type: Boolean,
    default: true,
  },
  scrollClass: {
    type: String,
    default: 'ck-scroll',
  },
});

const onPeriodChange = key => {
  emit('update:activePeriod', key);
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-shell-shared.scss';
</style>
