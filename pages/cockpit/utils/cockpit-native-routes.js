/** 驾驶舱内置页路由与 ID，用于抽屉切换 */
export const NATIVE_COCKPIT_IDS = {
  composite: '__native_composite__',
  energy: '__native_energy__',
  environmental: '__native_environmental__',
};

export const NATIVE_COCKPIT_ROUTES = {
  [NATIVE_COCKPIT_IDS.composite]: '/pages/cockpit/cockpit',
  [NATIVE_COCKPIT_IDS.energy]: '/pages/cockpit/cockpit-energy',
  [NATIVE_COCKPIT_IDS.environmental]: '/pages/cockpit/cockpit-environmental',
};

/** 合并内置驾驶舱与接口菜单，按名称去重避免列表重复 */
export function mergeDrawerCockpitList(nativeItems = [], apiList = []) {
  const natives = (nativeItems || []).filter(Boolean);
  const occupied = new Set(natives.map(item => String(item.name || '').trim()));
  const extras = (apiList || []).filter(item => {
    const name = String(item?.name || '').trim();
    return name && !occupied.has(name);
  });
  return [...natives, ...extras];
}

/** 根据内置驾驶舱 ID 执行页面跳转 */
export function navigateNativeCockpit(id) {
  const route = NATIVE_COCKPIT_ROUTES[id];
  if (!route) return false;

  const pages = getCurrentPages();
  const currentRoute = `/${pages[pages.length - 1]?.route || ''}`;

  if (currentRoute === route) {
    return true;
  }

  // 综合管理驾驶舱为 tabBar 页，需 switchTab
  if (id === NATIVE_COCKPIT_IDS.composite) {
    uni.switchTab({ url: route });
    return true;
  }

  uni.navigateTo({ url: route });
  return true;
}

/** 打开 H5/外链驾驶舱 */
export function openCockpitFrame(item) {
  if (!item?.url) return false;
  const title = encodeURIComponent(item.name || '');
  const url = encodeURIComponent(item.url);
  uni.navigateTo({
    url: `/pages/cockpit/cockpit-frame?title=${title}&url=${url}`,
  });
  return true;
}

/** 抽屉选中后统一跳转，返回选中项 id 供页面同步高亮 */
export function handleCockpitDrawerChange(item) {
  if (!item?.id) return '';

  if (NATIVE_COCKPIT_ROUTES[item.id]) {
    navigateNativeCockpit(item.id);
    return item.id;
  }

  if (item.url) {
    openCockpitFrame(item);
    return item.id;
  }

  return item.id;
}
