<template>
  <cockpit-page-shell :with-tab-bar="withTabBar" :show-tab-bar="showTabBar">
    <view class="ck-page-layout">
      <view class="ck-page-layout__header">
        <cockpit-page-header
          :dashboard-title="dashboardTitle"
          :production-line-label="resolvedLineLabel"
          @open-dashboard-drawer="emit('open-dashboard-drawer')"
          @open-line-picker="emit('open-line-picker')"
        >
          <!-- 日期等 header 右侧内容由 cockpit.vue 注入，产线按钮走 header 默认槽 -->
          <template #header-right>
            <slot name="header-right" />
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
import { computed, provide, ref } from 'vue';
import CockpitPageShell from './cockpit-page-shell.vue';
import CockpitPageHeader from './cockpit-page-header.vue';

/** 弹层（选择驾驶舱等）打开时隐藏自定义底栏 */
const tabBarMasked = ref(false);
provide('cockpitTabBarMasked', tabBarMasked);

const props = defineProps({
  withTabBar: {
    type: Boolean,
    default: true,
  },
  showTabBar: {
    type: Boolean,
    default: false,
  },
  dashboardTitle: {
    type: String,
    default: '',
  },
  /** line 模式下 header 产线文案 */
  productionLineLabel: {
    type: String,
    default: '',
  },
  /** header 右侧：line | date | none */
  headerRightMode: {
    type: String,
    default: 'none',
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

const emit = defineEmits(['open-dashboard-drawer', 'open-line-picker']);

const resolvedLineLabel = computed(() =>
  props.headerRightMode === 'line' ? props.productionLineLabel : ''
);
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-shell-shared.scss';
</style>
