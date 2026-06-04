export const DEV_H5_MOCK_STATUS_BAR_HEIGHT = 59;

export function getEffectiveStatusBarHeight(realStatusBarHeight = 0) {
  const height = Number(realStatusBarHeight) || 0;
  if (height > 0) return height;

  // #ifdef H5
  return import.meta.env.DEV ? DEV_H5_MOCK_STATUS_BAR_HEIGHT : 0;
  // #endif

  return 0;
}

export function syncStatusBarHeightCssVar() {
  // #ifdef H5
  if (typeof document === 'undefined') return;

  const sys = uni.getSystemInfoSync();
  const height = getEffectiveStatusBarHeight(sys.statusBarHeight);
  if (height > 0) {
    document.documentElement.style.setProperty('--status-bar-height', `${height}px`);
  }
  // #endif
}
