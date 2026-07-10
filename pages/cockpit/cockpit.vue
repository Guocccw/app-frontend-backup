<template>
  <cockpit-page-layout
    with-tab-bar
    :dashboard-title="activeDashboardName"
    :production-line-label="headerSecondaryLabel"
    v-model:active-period="activePeriod"
    :scroll-into-view="scrollIntoView"
    :scroll-class="activeScrollClass"
    @open-dashboard-drawer="onOpenDashboardDrawer"
    @open-line-picker="onHeaderSecondaryAction"
  >
    <template v-if="isEnergyCockpit" #filter-row>
      <cockpit-energy-filter-row
        v-model:active-period="activePeriod"
        v-model:active-section="energySection"
      />
    </template>
    <template v-else-if="isEnvironmentalCockpit" #filter-row>
      <view />
    </template>

    <template v-if="isCompositeCockpit" #header-hero>
      <cockpit-metric-panel
        title-key="cockpit.productionDataTitle"
        :metrics="productionMetrics"
      />
    </template>

    <view :key="activeCockpitId" class="ck-active-view">
      <!-- 综合管理员驾驶舱 -->
      <cockpit-composite-view
        v-if="isCompositeCockpit"
        @section-anchor="onSectionAnchor"
      />
      <!-- 生产能源管理员驾驶舱 -->
      <cockpit-energy-view
        v-else-if="isEnergyCockpit"
        :active-section="energySection"
      />
      <!-- 环保管理员驾驶舱 -->
      <cockpit-environmental-view v-else-if="isEnvironmentalCockpit" />
    </view>

    <template #overlay>
      <cockpit-dashboard-drawer
        ref="drawerRef"
        :cockpit-list="drawerCockpitList"
        :active-id="activeCockpitId"
        @cockpit-change="onCockpitChange"
      />
    </template>
  </cockpit-page-layout>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import CockpitPageLayout from './components/cockpit-page-layout.vue';
import CockpitMetricPanel from './components/cockpit-metric-panel.vue';
import CockpitCompositeView from './components/cockpit-composite-view.vue';
import CockpitEnergyView from './components/cockpit-energy-view.vue';
import CockpitEnvironmentalView from './components/cockpit-environmental-view.vue';
import CockpitEnergyFilterRow from './components/cockpit-energy-filter-row.vue';
import CockpitDashboardDrawer from './components/cockpit-dashboard-drawer.vue';
import { useCockpitMenus } from './composables/use-cockpit-menus.js';
import { PRODUCTION_METRICS } from './utils/cockpit-dashboard-mock.js';
import { ENVIRONMENTAL_DEFAULT_DATE } from './utils/cockpit-environmental-mock.js';
import {
  NATIVE_COCKPIT_IDS,
  consumePendingCockpitSwitch,
  handleCockpitDrawerChange,
} from './utils/cockpit-native-routes.js';

const { t } = useI18n();
const { drawerCockpitList, loadCockpitMenus } = useCockpitMenus();

const activeCockpitId = ref(NATIVE_COCKPIT_IDS.composite);
const activePeriod = ref('today');
const energySection = ref('indicators');
const selectedDate = ref(ENVIRONMENTAL_DEFAULT_DATE);
const scrollIntoView = ref('');
const drawerRef = ref(null);
const productionMetrics = PRODUCTION_METRICS;

const isCompositeCockpit = computed(
  () => activeCockpitId.value === NATIVE_COCKPIT_IDS.composite
);
const isEnergyCockpit = computed(
  () => activeCockpitId.value === NATIVE_COCKPIT_IDS.energy
);
const isEnvironmentalCockpit = computed(
  () => activeCockpitId.value === NATIVE_COCKPIT_IDS.environmental
);

const activeScrollClass = computed(() =>
  isEnergyCockpit.value ? 'ck-energy-scroll' : 'ck-scroll'
);

const activeDashboardName = computed(() => {
  const current = drawerCockpitList.value.find(
    item => item.id === activeCockpitId.value
  );
  return current?.name || t('cockpit.compositeName');
});

const headerSecondaryLabel = computed(() => {
  if (isEnvironmentalCockpit.value) {
    return selectedDate.value;
  }
  return t('cockpit.productionLine');
});

const applyPendingCockpitSwitch = () => {
  const pendingId = consumePendingCockpitSwitch();
  if (pendingId) {
    activeCockpitId.value = pendingId;
    scrollIntoView.value = '';
  }
};

const onOpenDashboardDrawer = () => {
  drawerRef.value?.open?.();
};

const onHeaderSecondaryAction = () => {
  if (isEnvironmentalCockpit.value) {
    uni.showToast({
      title: t('cockpit.envDateComingSoon'),
      icon: 'none',
    });
    return;
  }
  uni.showToast({
    title: t('cockpit.productionLineComingSoon'),
    icon: 'none',
  });
};

const onSectionAnchor = anchorId => {
  if (!anchorId) {
    return;
  }
  scrollIntoView.value = '';
  nextTick(() => {
    scrollIntoView.value = anchorId;
  });
};

/** 内置驾驶舱切换组件，外链驾驶舱仍跳转 frame */
const onCockpitChange = item => {
  const nextId = handleCockpitDrawerChange(item);
  if (!nextId || nextId === activeCockpitId.value) {
    return;
  }
  if (
    nextId === NATIVE_COCKPIT_IDS.composite ||
    nextId === NATIVE_COCKPIT_IDS.energy ||
    nextId === NATIVE_COCKPIT_IDS.environmental
  ) {
    activeCockpitId.value = nextId;
    scrollIntoView.value = '';
  }
};

onLoad(() => {
  loadCockpitMenus();
  applyPendingCockpitSwitch();
});

onShow(() => {
  applyPendingCockpitSwitch();
});
</script>

<style lang="scss" scoped>
@import './utils/cockpit-dashboard-shared.scss';
@import './utils/cockpit-energy-shared.scss';
@import './utils/cockpit-environmental-shared.scss';

.ck-active-view {
  display: flex;
  flex-direction: column;
  min-height: 0;
}
</style>

