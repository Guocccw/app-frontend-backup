/** 驾驶舱内置页路由与 ID，用于抽屉切换 */
import { $t } from '@/locale';

export const NATIVE_COCKPIT_IDS = {
  composite: '__native_composite__',
  energy: '__native_energy__',
  environmental: '__native_environmental__',
  equipment: '__native_equipment__',
  safety: '__native_safety__',
  quality: '__native_quality__',
};

export const NATIVE_COCKPIT_TAB_ROUTE = '/pages/cockpit/cockpit';

/** 历史子页 / 更多功能入口：先落中转页再 redirect 到 tab 并切换对应驾驶舱 */
export const NATIVE_COCKPIT_ROUTES = {
  [NATIVE_COCKPIT_IDS.composite]: '/pages/cockpit/cockpit-composite',
  [NATIVE_COCKPIT_IDS.energy]: '/pages/cockpit/cockpit-energy',
  [NATIVE_COCKPIT_IDS.environmental]: '/pages/cockpit/cockpit-environmental',
  [NATIVE_COCKPIT_IDS.equipment]: '/pages/cockpit/cockpit-equipment',
  [NATIVE_COCKPIT_IDS.safety]: '/pages/cockpit/cockpit-safe',
  [NATIVE_COCKPIT_IDS.quality]: '/pages/cockpit/cockpit-quality',
};

const COCKPIT_SWITCH_STORAGE_KEY = 'cockpit_active_native_id';

/** 是否为内置可组件切换的驾驶舱 */
export function isNativeCockpitId(id) {
  return !!NATIVE_COCKPIT_ROUTES[id];
}

/**
 * 同义驾驶舱名称归一：质量驾驶舱 ≡ 质量管理驾驶舱，避免抽屉出现两项
 * 规范名取 UI 稿标题（短名）
 */
const getCockpitNameAliasGroups = () => [
  [$t('cockpit.qualityShortName'), $t('cockpit.qualityName')],
];

export function normalizeCockpitDisplayName(name) {
  const trimmed = String(name || '').trim();
  if (!trimmed) {
    return '';
  }
  for (const group of getCockpitNameAliasGroups()) {
    if (group.includes(trimmed)) {
      return group[0];
    }
  }
  return trimmed;
}

/** 合并内置驾驶舱与接口菜单，按规范名去重避免列表重复 */
export function mergeDrawerCockpitList(nativeItems = [], apiList = []) {
  const natives = (nativeItems || []).filter(Boolean);
  const occupied = new Set(
    natives.map(item => normalizeCockpitDisplayName(item.name))
  );
  const extras = (apiList || []).filter(item => {
    const name = normalizeCockpitDisplayName(item?.name);
    return name && !occupied.has(name);
  });
  return [...natives, ...extras];
}

/** 旧子页 redirect：写入待切换 ID 后回到 tab 驾驶舱 */
export function setPendingCockpitSwitch(id) {
  if (!id) {
    return;
  }
  uni.setStorageSync(COCKPIT_SWITCH_STORAGE_KEY, id);
}

/** tab 驾驶舱 onShow 时消费待切换 ID */
export function consumePendingCockpitSwitch() {
  const id = uni.getStorageSync(COCKPIT_SWITCH_STORAGE_KEY);
  uni.removeStorageSync(COCKPIT_SWITCH_STORAGE_KEY);
  return isNativeCockpitId(id) ? id : '';
}

/** 子页 onLoad 重定向到 tab 驾驶舱并切换组件 */
export function redirectToCockpitTab(id) {
  if (!isNativeCockpitId(id)) {
    return;
  }
  setPendingCockpitSwitch(id);
  uni.switchTab({ url: NATIVE_COCKPIT_TAB_ROUTE });
}

/** 打开 H5/外链驾驶舱 */
export function openCockpitFrame(item) {
  if (!item?.url) {
    return false;
  }
  const title = encodeURIComponent(item.name || '');
  const url = encodeURIComponent(item.url);
  uni.navigateTo({
    url: `/pages/cockpit/cockpit-frame?title=${title}&url=${url}`,
  });
  return true;
}

/** 抽屉确认后：内置项切换组件，外链仍跳转 frame */
export function handleCockpitDrawerChange(item) {
  if (!item?.id) {
    return '';
  }

  if (isNativeCockpitId(item.id)) {
    return item.id;
  }

  if (item.url) {
    openCockpitFrame(item);
    return item.id;
  }

  return item.id;
}
