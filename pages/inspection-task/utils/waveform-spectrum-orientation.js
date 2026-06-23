/** APP 端锁定横屏；H5/小程序无原生能力时静默跳过 */
export function lockLandscapeOrientation() {
  // #ifdef APP-PLUS
  try {
    plus.screen.lockOrientation('landscape-primary');
  } catch (error) {
    console.warn('[波形频谱] 横屏锁定失败:', error);
  }
  // #endif
}

/** 退出横屏并恢复竖屏 */
export function unlockPortraitOrientation() {
  // #ifdef APP-PLUS
  try {
    plus.screen.unlockOrientation();
    plus.screen.lockOrientation('portrait-primary');
  } catch (error) {
    console.warn('[波形频谱] 竖屏恢复失败:', error);
  }
  // #endif
}
