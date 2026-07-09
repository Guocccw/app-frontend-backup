/** 原生 tabBar 页路径（与 pages.json tabBar.list 保持一致） */
const NATIVE_TAB_BAR_ROUTES = new Set([
  'pages/home/home',
  'pages/todo/todo',
  'pages/cockpit/cockpit',
  'pages/mine/mine',
]);

/** 当前页是否为原生 tabBar 页 */
export function isNativeTabBarRoute() {
  const pages = getCurrentPages();
  const route = pages[pages.length - 1]?.route || '';
  return NATIVE_TAB_BAR_ROUTES.has(route);
}

/** 弹层打开时隐藏原生 tabBar，关闭后恢复 */
export function setNativeTabBarMasked(masked) {
  if (!isNativeTabBarRoute()) {
    return;
  }
  const options = { animation: false, fail: () => {} };
  if (masked) {
    uni.hideTabBar(options);
    return;
  }
  uni.showTabBar(options);
}

/** 页面卸载时兜底恢复 tabBar */
export function resetNativeTabBarMask() {
  setNativeTabBarMasked(false);
}
