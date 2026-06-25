/** 是否运行在真机 App（排除 H5、小程序与模拟器） */
export function canUseLandscapeView() {
  // #ifdef APP-PLUS
  try {
    if (typeof plus !== 'undefined' && plus.navigator && !plus.navigator.isSimulator()) {
      return true;
    }
  } catch (error) {
    console.warn('[波形频谱] 真机检测失败:', error);
  }
  return false;
  // #endif
  // #ifndef APP-PLUS
  return false;
  // #endif
}

/** APP 真机端锁定横屏；H5/小程序/模拟器无原生能力时静默跳过 */
export function lockLandscapeOrientation() {
  if (!canUseLandscapeView()) return;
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
