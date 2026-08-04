<template>
  <cockpit-page-layout
    with-tab-bar
    :dashboard-title="activeDashboardName"
    :header-right-mode="headerRightMode"
    :production-line-label="lineHeaderLabel"
    :selected-date="selectedDate"
    :scroll-into-view="scrollIntoView"
    :scroll-class="activeScrollClass"
    @open-dashboard-drawer="onOpenDashboardDrawer"
    @open-line-picker="onHeaderSecondaryAction"
    @update:selected-date="onSelectedDateUpdate"
  >
    <view :key="activeCockpitId" class="ck-active-view">
      <cockpit-composite-view
        v-if="isCompositeCockpit"
        ref="activeViewRef"
        v-model:active-period="activePeriod"
        @section-anchor="onSectionAnchor"
      />
      <cockpit-energy-view v-else-if="isEnergyCockpit" ref="activeViewRef" />
      <cockpit-environmental-view
        v-else-if="isEnvironmentalCockpit"
        ref="activeViewRef"
      />
      <cockpit-equipment-view
        v-else-if="isEquipmentCockpit"
        ref="activeViewRef"
      />
      <cockpit-safe-view
        v-else-if="isSafetyCockpit"
        ref="activeViewRef"
        :selected-date="selectedDate"
      />
      <cockpit-quality-view
        v-else-if="isQualityCockpit"
        ref="activeViewRef"
        v-model:active-period="activePeriod"
      />
    </view>

    <template #overlay>
      <cockpit-dashboard-drawer
        ref="drawerRef"
        :cockpit-list="drawerCockpitList"
        :active-id="activeCockpitId"
        @cockpit-change="onCockpitChange"
      />
      <custom-scope-picker
        v-model:show="showLinePicker"
        :title="t('common.selectProductionLine')"
        :options="productionLineOptions"
        :selected-id="activeProductionLineId"
        search-mode="auto"
        :search-placeholder="t('common.searchProductionScope')"
        @confirm="onProductionLineConfirm"
      />
    </template>
  </cockpit-page-layout>
  <custom-global-modal />
</template>

<script setup>
import { computed, nextTick, onUnmounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import CockpitPageLayout from './components/cockpit-page-layout.vue';
import CockpitCompositeView from './components/cockpit-composite-view.vue';
import CockpitEnergyView from './components/cockpit-energy-view.vue';
import CockpitEnvironmentalView from './components/cockpit-environmental-view.vue';
import CockpitEquipmentView from './components/cockpit-equipment-view.vue';
import CockpitSafeView from './components/cockpit-safe-view.vue';
import CockpitQualityView from './components/cockpit-quality-view.vue';
import CockpitDashboardDrawer from './components/cockpit-dashboard-drawer.vue';
import { useCockpitMenus } from './composables/use-cockpit-menus.js';
import { useCockpitProductionLines } from './composables/use-cockpit-production-lines.js';
import { COCKPIT_DEFAULT_DATE } from './utils/cockpit-date.js';
import {
  NATIVE_COCKPIT_IDS,
  consumePendingCockpitSwitch,
  handleCockpitDrawerChange,
} from './utils/cockpit-native-routes.js';
import {
  resetNativeTabBarMask,
  setNativeTabBarMasked,
} from './utils/cockpit-tab-bar-mask.js';

/** 各驾驶舱 header 右侧：line 产线 | date 日期 | none 空白 */
const COCKPIT_HEADER_RIGHT = {
  [NATIVE_COCKPIT_IDS.composite]: 'line',
  [NATIVE_COCKPIT_IDS.energy]: 'line',
  [NATIVE_COCKPIT_IDS.environmental]: 'date',
  [NATIVE_COCKPIT_IDS.safety]: 'date',
  [NATIVE_COCKPIT_IDS.equipment]: 'none',
  [NATIVE_COCKPIT_IDS.quality]: 'line',
};

const { t } = useI18n();
const { drawerCockpitList, loadCockpitMenus } = useCockpitMenus();
const {
  activeProductionLineId,
  productionLineList,
  activeProductionLineLabel,
  loadProductionLineList,
  setProductionLine,
} = useCockpitProductionLines();

const activeCockpitId = ref(NATIVE_COCKPIT_IDS.composite);
const activePeriod = ref('today');
const selectedDate = ref(COCKPIT_DEFAULT_DATE);
const scrollIntoView = ref('');
const drawerRef = ref(null);
const showLinePicker = ref(false);
const activeViewRef = ref(null);

const productionLineOptions = computed(() =>
  productionLineList.value.map(item => ({
    id: String(item.id),
    name: item.nameKey ? t(item.nameKey) : item.name || '',
    type: 'AREA',
    description: '',
    selectable: true,
    disabled: false,
    root: false,
    children: [],
    raw: item,
  }))
);

watch(showLinePicker, masked => {
  setNativeTabBarMasked(masked);
});

onUnmounted(() => {
  setNativeTabBarMasked(false);
});

const isCompositeCockpit = computed(
  () => activeCockpitId.value === NATIVE_COCKPIT_IDS.composite
);
const isEnergyCockpit = computed(
  () => activeCockpitId.value === NATIVE_COCKPIT_IDS.energy
);
const isEnvironmentalCockpit = computed(
  () => activeCockpitId.value === NATIVE_COCKPIT_IDS.environmental
);
const isEquipmentCockpit = computed(
  () => activeCockpitId.value === NATIVE_COCKPIT_IDS.equipment
);
const isSafetyCockpit = computed(
  () => activeCockpitId.value === NATIVE_COCKPIT_IDS.safety
);
const isQualityCockpit = computed(
  () => activeCockpitId.value === NATIVE_COCKPIT_IDS.quality
);

const headerRightMode = computed(
  () => COCKPIT_HEADER_RIGHT[activeCockpitId.value] || 'none'
);

const lineHeaderLabel = computed(() =>
  headerRightMode.value === 'line' ? activeProductionLineLabel.value : ''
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

/** 产线/日期变更后，父调当前 View 的 init 刷新数据；切换驾驶舱由子组件 onMounted 负责首次加载 */
function refreshActiveCockpit() {
  activeViewRef.value?.init?.({
    productionLineId: activeProductionLineId.value,
    selectedDate: selectedDate.value,
  });
}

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
  if (headerRightMode.value !== 'line') {
    return;
  }
  showLinePicker.value = true;
};

const onProductionLineConfirm = ({ node }) => {
  const item = node?.raw || node;
  if (!item?.id || item.id === activeProductionLineId.value) {
    return;
  }
  setProductionLine(item);
  scrollIntoView.value = '';
  refreshActiveCockpit();
};

const onSelectedDateUpdate = date => {
  if (!date || date === selectedDate.value) {
    return;
  }
  selectedDate.value = date;
  refreshActiveCockpit();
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

const onCockpitChange = item => {
  const nextId = handleCockpitDrawerChange(item);
  if (!nextId || nextId === activeCockpitId.value) {
    return;
  }
  if (
    nextId === NATIVE_COCKPIT_IDS.composite ||
    nextId === NATIVE_COCKPIT_IDS.energy ||
    nextId === NATIVE_COCKPIT_IDS.environmental ||
    nextId === NATIVE_COCKPIT_IDS.equipment ||
    nextId === NATIVE_COCKPIT_IDS.safety ||
    nextId === NATIVE_COCKPIT_IDS.quality
  ) {
    activeCockpitId.value = nextId;
    scrollIntoView.value = '';
  }
};

onLoad(() => {
  loadCockpitMenus();
  loadProductionLineList();
  applyPendingCockpitSwitch();
});

onShow(() => {
  applyPendingCockpitSwitch();
  // 切换 tab 进入驾驶舱：只做 show，避免 forceRefresh 先 hide 导致真机底栏图标/文案消失
  resetNativeTabBarMask(false);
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
