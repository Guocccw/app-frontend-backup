/** 原生 tabBar 页路径（与 pages.json tabBar.list 保持一致） */
const NATIVE_TAB_BAR_ROUTES = new Set([
  'pages/home/home',
  'pages/todo/todo',
  'pages/cockpit/cockpit',
  'pages/mine/mine',
]);

/** showTabBar 重试间隔：App 端 midButton 需多次触发才稳定恢复 */
const TAB_BAR_SHOW_RETRY_DELAYS = [0, 80, 280];

/** 当前页是否为原生 tabBar 页 */
export function isNativeTabBarRoute() {
  const pages = getCurrentPages();
  const route = pages[pages.length - 1]?.route || '';
  return NATIVE_TAB_BAR_ROUTES.has(route);
}

function invokeShowTabBar() {
  uni.showTabBar({
    animation: false,
    fail: () => {},
  });
}

/**
 * 恢复原生 TabBar（含 midButton AI 图标）
 * @param {boolean} forceRefresh App 端先 hide 再 show，强制重绘 midButton
 */
export function showNativeTabBar(forceRefresh = false) {
  if (!isNativeTabBarRoute()) {
    return;
  }

  let baseDelay = 0;
  // #ifdef APP-PLUS
  if (forceRefresh) {
    uni.hideTabBar({ animation: false, fail: () => {} });
    baseDelay = 40;
  }
  // #endif

  TAB_BAR_SHOW_RETRY_DELAYS.forEach(delay => {
    setTimeout(invokeShowTabBar, baseDelay + delay);
  });
}

/** 弹层打开时隐藏原生 tabBar，关闭后恢复 */
export function setNativeTabBarMasked(masked) {
  if (!isNativeTabBarRoute()) {
    return;
  }
  if (masked) {
    uni.hideTabBar({ animation: false, fail: () => {} });
    return;
  }
  showNativeTabBar(false);
}

/**
 * 页面显示时兜底恢复 tabBar（仅 show，不先 hide，避免真机 tab 切换后底栏内容丢失）
 * @param {boolean} forceRefresh 仅弹层关闭等曾主动 hide 的场景使用
 */
export function resetNativeTabBarMask(forceRefresh = false) {
  showNativeTabBar(forceRefresh);
}
