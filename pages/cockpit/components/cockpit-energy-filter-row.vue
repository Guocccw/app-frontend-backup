<template>
  <view class="ck-energy-header__tab-row">
    <view class="ck-energy-header__section-tabs">
      <view
        v-for="tab in sectionTabs"
        :key="tab.key"
        class="ck-energy-header__section-tab"
        :class="{
          'ck-energy-header__section-tab--active': activeSection === tab.key,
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
</template>

<script setup>
import CockpitPeriodTabs from './cockpit-period-tabs.vue';
import { ENERGY_SECTION_TABS } from '../utils/cockpit-energy-mock.js';

const emit = defineEmits(['update:activePeriod', 'update:activeSection']);

defineProps({
  activePeriod: {
    type: String,
    default: 'today',
  },
  activeSection: {
    type: String,
    default: 'indicators',
  },
});

const sectionTabs = ENERGY_SECTION_TABS;

const onPeriodChange = key => {
  emit('update:activePeriod', key);
};

const onSectionChange = key => {
  emit('update:activeSection', key);
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-energy-shared.scss';
</style>
