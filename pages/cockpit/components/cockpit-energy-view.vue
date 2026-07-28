<template>
  <view class="ck-energy-view">
    <!-- 综合指标 / 核心工序概况 + 今日/昨日/本月 -->
    <view class="ck-energy-view__toolbar">
      <view class="ck-energy-header__tab-row">
        <view class="ck-energy-header__section-tabs">
          <view
            v-for="tab in sectionTabs"
            :key="tab.key"
            class="ck-energy-header__section-tab"
            :class="{
              'ck-energy-header__section-tab--active':
                activeSection === tab.key,
            }"
            @click="onSectionChange(tab.key)"
          >
            <text class="ck-energy-header__section-tab-txt">{{
              $t(tab.labelKey)
            }}</text>
            <view
              v-if="activeSection === tab.key"
              class="ck-energy-header__section-tab-line"
            />
          </view>
        </view>
        <cockpit-period-tabs
          size="compact"
          :active-period="activePeriod"
          @update:active-period="onPeriodChange"
        />
      </view>
    </view>

    <view class="ck-energy-view__body">
      <cockpit-energy-indicator-panel v-if="activeSection === 'indicators'" />
      <cockpit-energy-core-process-panel
        v-else
        v-model:process-key="activeProcess"
      />
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import CockpitPeriodTabs from './cockpit-period-tabs.vue';
import CockpitEnergyIndicatorPanel from './cockpit-energy-indicator-panel.vue';
import CockpitEnergyCoreProcessPanel from './cockpit-energy-core-process-panel.vue';
import { ENERGY_SECTION_TABS } from '../utils/cockpit-energy-mock.js';

const sectionTabs = ENERGY_SECTION_TABS;

const activePeriod = ref('today');
const activeSection = ref('indicators');
const activeProcess = ref('rawMeal');

const onPeriodChange = key => {
  activePeriod.value = key;
};

/** 综合指标 / 核心工序概况互斥切换，避免重复点击触发无意义刷新 */
const onSectionChange = key => {
  if (activeSection.value === key) {
    return;
  }
  activeSection.value = key;
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-energy-shared.scss';
</style>
