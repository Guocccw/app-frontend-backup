
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useConfigStore } from '@/stores/config';
import {
  NATIVE_COCKPIT_IDS,
  mergeDrawerCockpitList,
} from '../utils/cockpit-native-routes.js';

const APP_OVERVIEW_MENU_NO = 'appOverview';

function normalizeApiRows(result) {
  if (Array.isArray(result)) {
    return result;
  }
  if (typeof result === 'string') {
    const s = result.trim();
    if (!s || !/^[\[{]/.test(s)) {
      return [];
    }
    try {
      return normalizeApiRows(JSON.parse(s));
    } catch (e) {
      return [];
    }
  }
  if (Array.isArray(result?.data)) {
    return result.data;
  }
  if (Array.isArray(result?.records)) {
    return result.records;
  }
  if (Array.isArray(result?.list)) {
    return result.list;
  }
  if (Array.isArray(result?.rows)) {
    return result.rows;
  }
  if (Array.isArray(result?.data?.records)) {
    return result.data.records;
  }
  if (Array.isArray(result?.data?.list)) {
    return result.data.list;
  }
  return [];
}

function findMenuNode(nodes, menuNo) {
  for (const node of nodes || []) {
    const data = node?.data || {};
    if (String(node?.id || data.menuNo || '').trim() === menuNo) {
      return node;
    }
    const found = findMenuNode(node?.children || [], menuNo);
    if (found) {
      return found;
    }
  }
  return null;
}

/** 驾驶舱抽屉：内置项 + 接口菜单 */
export function useCockpitMenus() {
  const { t, te } = useI18n();
  const configStore = useConfigStore();

  const cockpitList = ref([]);
  const loading = ref(false);

  const nativeCompositeItem = computed(() => ({
    id: NATIVE_COCKPIT_IDS.composite,
    name: t('cockpit.compositeName'),
    shortName: t('cockpit.compositeShort'),
    desc: t('cockpit.compositeDesc'),
    url: '',
    order: -1,
  }));

  const nativeEnergyItem = computed(() => ({
    id: NATIVE_COCKPIT_IDS.energy,
    name: t('cockpit.productionName'),
    shortName: t('cockpit.productionShort'),
    desc: t('cockpit.productionDesc'),
    url: '',
    order: -2,
  }));

  const nativeEnvironmentalItem = computed(() => ({
    id: NATIVE_COCKPIT_IDS.environmental,
    name: t('cockpit.environmentalName'),
    shortName: t('cockpit.environmentalShort'),
    desc: t('cockpit.environmentalDesc'),
    url: '',
    order: -3,
  }));

  const nativeEquipmentItem = computed(() => ({
    id: NATIVE_COCKPIT_IDS.equipment,
    name: t('common.cockpitEquipment'),
    shortName: t('cockpit.equipmentShort'),
    desc: t('cockpit.equipmentDesc'),
    url: '',
    order: -4,
  }));

  const nativeSafetyItem = computed(() => ({
    id: NATIVE_COCKPIT_IDS.safety,
    name: t('cockpit.safetyName'),
    shortName: t('cockpit.safetyShort'),
    desc: t('cockpit.safetyDesc'),
    url: '',
    order: -5,
  }));

  const nativeQualityItem = computed(() => ({
    id: NATIVE_COCKPIT_IDS.quality,
    name: t('cockpit.qualityName'),
    shortName: t('cockpit.qualityShort'),
    desc: t('cockpit.qualityDesc'),
    url: '',
    order: -6,
  }));

  const drawerCockpitList = computed(() =>
    mergeDrawerCockpitList(
      [
        nativeCompositeItem.value,
        nativeEnergyItem.value,
        nativeEnvironmentalItem.value,
        nativeEquipmentItem.value,
        nativeSafetyItem.value,
        nativeQualityItem.value,
      ],
      cockpitList.value
    )
  );

  const normalizeMenuName = item => {
    const key = String(item?.internationalKey || '').trim();
    if (key && te(key)) {
      const translated = t(key);
      if (translated && translated !== key) return translated;
    }
    const menuNo = String(item?.menuNo || '').trim();
    if (menuNo) {
      const fallbackKey = `menu.${menuNo}`;
      if (te(fallbackKey)) {
        const translated = t(fallbackKey);
        if (translated && translated !== fallbackKey) return translated;
      }
    }
    return String(item?.menuName || item?.shortName || item?.menuNo || '').trim();
  };

  const getApiBase = () => {
    const base =
      configStore.getRequestBaseUrl?.() || configStore.fullBaseUrl || '';
    return String(base || '').replace(/\/$/, '');
  };

  const buildFrameUrl = item => {
    const href = String(item?.menuHref || '').trim();
    if (!href) {
      return '';
    }
    if (/^https?:\/\//i.test(href)) {
      return href;
    }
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
    if (loading.value) {
      return;
    }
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
      showNoticeModal({
        title: e?.message || e?.msg || t('system.homeDashboardDataLoadFail'),
        icon: 'none',
        duration: 3000,
      });
    } finally {
      loading.value = false;
    }
  };

  return {
    drawerCockpitList,
    loadCockpitMenus,
  };
}
