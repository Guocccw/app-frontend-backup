<template>
  <cockpit-page-layout
    with-tab-bar
    show-tab-bar
    :dashboard-title="activeDashboardName"
    :production-line-label="productionLineLabel"
    v-model:active-period="activePeriod"
    :scroll-into-view="scrollIntoView"
    @open-dashboard-drawer="onOpenDashboardDrawer"
    @open-line-picker="onOpenLinePicker"
  >
    <template #header-hero>
      <cockpit-metric-panel
        title-key="cockpit.productionDataTitle"
        :metrics="productionMetrics"
      />
    </template>

    <cockpit-dashboard-panel @section-anchor="onSectionAnchor" />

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
import { useConfigStore } from '@/stores/config';
import CockpitPageLayout from './components/cockpit-page-layout.vue';
import CockpitMetricPanel from './components/cockpit-metric-panel.vue';
import CockpitDashboardPanel from './components/cockpit-dashboard-panel.vue';
import CockpitDashboardDrawer from './components/cockpit-dashboard-drawer.vue';
import { PRODUCTION_METRICS } from './utils/cockpit-dashboard-mock.js';
import {
  NATIVE_COCKPIT_IDS,
  handleCockpitDrawerChange,
  mergeDrawerCockpitList,
} from './utils/cockpit-native-routes.js';

const { t, te } = useI18n();
const configStore = useConfigStore();

const APP_OVERVIEW_MENU_NO = 'appOverview';

const cockpitList = ref([]);
const loading = ref(false);
const activeCockpitId = ref(NATIVE_COCKPIT_IDS.composite);
const activePeriod = ref('today');
const scrollIntoView = ref('');
const drawerRef = ref(null);
const productionMetrics = PRODUCTION_METRICS;

/** 内置综合管理驾驶舱 */
const nativeCompositeItem = computed(() => ({
  id: NATIVE_COCKPIT_IDS.composite,
  name: t('cockpit.compositeName'),
  shortName: t('cockpit.compositeShort'),
  desc: t('cockpit.compositeDesc'),
  url: '',
  order: -1,
}));

/** 内置生产能源驾驶舱 */
const nativeEnergyItem = computed(() => ({
  id: NATIVE_COCKPIT_IDS.energy,
  name: t('cockpit.productionName'),
  shortName: t('cockpit.productionShort'),
  desc: t('cockpit.productionDesc'),
  url: '',
  order: -2,
}));

/** 内置环保管理驾驶舱 */
const nativeEnvironmentalItem = computed(() => ({
  id: NATIVE_COCKPIT_IDS.environmental,
  name: t('cockpit.environmentalName'),
  shortName: t('cockpit.environmentalShort'),
  desc: t('cockpit.environmentalDesc'),
  url: '',
  order: -3,
}));

const drawerCockpitList = computed(() =>
  mergeDrawerCockpitList(
    [
      nativeCompositeItem.value,
      nativeEnergyItem.value,
      nativeEnvironmentalItem.value,
    ],
    cockpitList.value
  )
);

const activeDashboardName = computed(() => {
  const current = drawerCockpitList.value.find(
    item => item.id === activeCockpitId.value
  );
  return current?.name || t('cockpit.compositeName');
});

const productionLineLabel = computed(() => t('cockpit.productionLine'));

const normalizeApiRows = result => {
  if (Array.isArray(result)) return result;
  if (typeof result === 'string') {
    const s = result.trim();
    if (!s || !/^[\[{]/.test(s)) return [];
    try {
      return normalizeApiRows(JSON.parse(s));
    } catch (e) {
      return [];
    }
  }
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.records)) return result.records;
  if (Array.isArray(result?.list)) return result.list;
  if (Array.isArray(result?.rows)) return result.rows;
  if (Array.isArray(result?.data?.records)) return result.data.records;
  if (Array.isArray(result?.data?.list)) return result.data.list;
  return [];
};

const findMenuNode = (nodes, menuNo) => {
  for (const node of nodes || []) {
    const data = node?.data || {};
    if (String(node?.id || data.menuNo || '').trim() === menuNo) return node;
    const found = findMenuNode(node?.children || [], menuNo);
    if (found) return found;
  }
  return null;
};

const normalizeMenuName = item => {
  const key = String(item?.internationalKey || '').trim();
  if (key && te(key)) return t(key);
  return String(item?.menuName || item?.shortName || item?.menuNo || '').trim();
};

const getApiBase = () => {
  const base =
    configStore.getRequestBaseUrl?.() || configStore.fullBaseUrl || '';
  return String(base || '').replace(/\/$/, '');
};

const buildFrameUrl = item => {
  const href = String(item?.menuHref || '').trim();
  if (!href) return '';
  if (/^https?:\/\//i.test(href)) return href;
  return `${getApiBase()}${href.startsWith('/') ? '' : '/'}${href}`;
};

const mapCockpitNode = node => {
  const data = node?.data || {};
  const name = normalizeMenuName(data) || String(node?.name || '').trim();
  return {
    id: String(data.id || data.uuid || data.menuNo || node?.id || name),
    name,
    shortName: String(data.shortName || name.slice(0, 1)),
    desc: String(data.menuDescribe || ''),
    url: buildFrameUrl(data),
    order: data.displayOrder ?? 0,
  };
};

const loadCockpitMenus = async () => {
  if (loading.value) return;
  loading.value = true;
  try {
    const res = await uni.$API.login.getAuthorizedMenus4App();
    const root = findMenuNode(normalizeApiRows(res), APP_OVERVIEW_MENU_NO);
    cockpitList.value = (root?.children || [])
      .map(mapCockpitNode)
      .filter(item => item.name)
      .sort((a, b) => a.order - b.order);
  } catch (e) {
    cockpitList.value = [];
    uni.showToast({
      title: e?.message || e?.msg || t('system.homeDashboardDataLoadFail'),
      icon: 'none',
      duration: 3000,
    });
  } finally {
    loading.value = false;
  }
};

const onOpenDashboardDrawer = () => {
  drawerRef.value?.open?.();
};

const onOpenLinePicker = () => {
  uni.showToast({
    title: t('cockpit.productionLineComingSoon'),
    icon: 'none',
  });
};

/** 分类 Tab 点击后驱动外层 scroll-view 锚点滚动 */
const onSectionAnchor = anchorId => {
  if (!anchorId) return;
  scrollIntoView.value = '';
  nextTick(() => {
    scrollIntoView.value = anchorId;
  });
};

const onCockpitChange = item => {
  const nextId = handleCockpitDrawerChange(item);
  if (nextId) {
    activeCockpitId.value = nextId;
  }
};

onLoad(() => {
  loadCockpitMenus();
});
</script>

<style lang="scss" scoped>
@import './utils/cockpit-dashboard-shared.scss';
</style>

