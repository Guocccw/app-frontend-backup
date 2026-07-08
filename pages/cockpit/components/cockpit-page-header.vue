<template>
  <view class="ck-header">
    <image
      class="ck-header__bg"
      :src="COCKPIT_ASSETS.headerBg"
      mode="widthFix"
    />
    <view class="ck-header__inner">
      <view class="ck-header__status" />

      <view class="ck-header__top">
        <view
          class="ck-header__selector ck-header__selector--title"
          hover-class="ck-header__selector--hover"
          :hover-stay-time="100"
          @click="onOpenDashboardDrawer"
        >
          <view class="ck-header__title-row">
            <view class="ck-header__title-text-wrap">
              <view class="ck-header__title-prefix-wrap">
                <text class="ck-header__title-prefix">{{ titlePrefix }}</text>
                <image
                  class="ck-header__title-line"
                  :src="COCKPIT_ASSETS.rectangle"
                  mode="scaleToFill"
                />
              </view>
              <text v-if="titleSuffix" class="ck-header__title-suffix">{{
                titleSuffix
              }}</text>
            </view>
            <u-icon name="arrow-down" size="24rpx" color="#666666" />
          </view>
        </view>
        <view
          class="ck-header__selector ck-header__selector--right"
          hover-class="ck-header__selector--hover"
          :hover-stay-time="100"
          @click="onOpenLinePicker"
        >
          <text
            class="ck-header__selector-txt ck-header__selector-txt--muted"
            >{{ productionLineLabel }}</text
          >
          <u-icon name="arrow-down" size="24rpx" color="#666666" />
        </view>
      </view>

      <view class="ck-header__filter-row">
        <slot name="filter-row">
          <view class="ck-header__period-row">
            <view class="ck-header__period-tabs">
              <view
                v-for="tab in periodTabs"
                :key="tab.key"
                class="ck-header__period-tab"
                :class="{
                  'ck-header__period-tab--active': activePeriod === tab.key,
                }"
                hover-class="ck-header__period-tab--hover"
                :hover-stay-time="100"
                @click="onPeriodChange(tab.key)"
              >
                <text class="ck-header__period-tab-txt">{{
                  $t(tab.labelKey)
                }}</text>
              </view>
            </view>
          </view>
        </slot>
      </view>

      <view v-if="$slots.default" class="ck-header__hero">
        <slot />
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { COCKPIT_ASSETS } from '../utils/cockpit-assets.js';
import { COCKPIT_PERIOD_TABS } from '../utils/cockpit-dashboard-mock.js';

const emit = defineEmits([
  'update:activePeriod',
  'open-dashboard-drawer',
  'open-line-picker',
]);

const props = defineProps({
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
});

const periodTabs = COCKPIT_PERIOD_TABS;

/** 标题前两字单独加渐变下划线，与 UI 稿「综合」装饰线一致 */
const titlePrefix = computed(() =>
  String(props.dashboardTitle || '').slice(0, 2)
);
const titleSuffix = computed(() => String(props.dashboardTitle || '').slice(2));

const onOpenDashboardDrawer = () => {
  emit('open-dashboard-drawer');
};

const onOpenLinePicker = () => {
  emit('open-line-picker');
};

const onPeriodChange = key => {
  emit('update:activePeriod', key);
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-shell-shared.scss';
</style>

