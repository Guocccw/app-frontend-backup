
/**
 * 鸿蒙兼容层：屏幕方向、应用市场更新等（仅 APP-HARMONY 走 UTS）。
 * APP-PLUS 业务仍直接使用 plus API，勿改原逻辑。
 */

// #ifdef APP-HARMONY
import { setScreenOrientation } from '@/uni_modules/harmony-orientation';
import {
  openHarmonyAppUpdate,
  openOuterUrl as harmonyOpenOuterUrl,
  restartApp as harmonyRestartApp,
} from '@/uni_modules/harmony-runtime';
import { deviceVibrate as harmonyDeviceVibrate } from '@/uni_modules/harmony-device';
import {
  getNfcStatus as harmonyGetNfcStatus,
  openNfcSettings as harmonyOpenNfcSettings,
  startNfcForegroundRead,
  stopNfcForegroundRead,
} from '@/uni_modules/harmony-nfc';
// #endif

/** 华为应用市场本应用详情页（后台未配 editionUrl 时兜底） */
export const HARMONY_APP_GALLERY_URL =
  'store://appgallery.huawei.com/app/detail?id=uni.app.58C37CC';

/**
 * 锁定屏幕方向（对齐 plus.screen.lockOrientation 语义）
 * @param {string} mode portrait-primary | landscape-primary 等
 */
export function lockAppScreenOrientation(mode) {
  // #ifdef APP-HARMONY
  const orientation =
    String(mode).indexOf('landscape') !== -1 ? 'landscape' : 'portrait';
  try {
    setScreenOrientation({
      orientation,
      success() {
        if (import.meta.env.DEV) {
          console.log('[harmony-api] setScreenOrientation ok', orientation);
        }
      },
      fail(res) {
        console.warn(
          '[harmony-api] setScreenOrientation fail',
          orientation,
          res && res.errMsg ? res.errMsg : res
        );
      },
    });
  } catch (e) {
    console.warn('[harmony-api] setScreenOrientation', e);
  }
  // #endif
}

/**
 * 鸿蒙整包/市场更新
 * @param {string} [editionUrl] 后台 editionUrl / 更新页 edition_url
 */
export function openHarmonyAppStore(editionUrl) {
  // #ifdef APP-HARMONY
  const url = editionUrl != null ? String(editionUrl).trim() : '';
  try {
    openHarmonyAppUpdate(url || HARMONY_APP_GALLERY_URL);
  } catch (e) {
    showNoticeModal({ title: '无法打开应用市场', icon: 'none' });
  }
  // #endif
}

/**
 * 冷重启应用（对齐 plus.runtime.restart）
 */
export function restartHarmonyApp() {
  // #ifdef APP-HARMONY
  try {
    harmonyRestartApp();
  } catch (e) {
    console.warn('[harmony-api] restartHarmonyApp', e);
  }
  // #endif
}

/**
 * 打开系统浏览器 / 外链（对齐 plus.runtime.openURL，非应用市场类链接）
 * @param {string} url
 */
export function openHarmonyOuterUrl(url) {
  // #ifdef APP-HARMONY
  const target = url != null ? String(url).trim() : '';
  if (!target) {
    console.warn('[harmony-api] openHarmonyOuterUrl: empty url');
    return;
  }
  try {
    harmonyOpenOuterUrl(target);
  } catch (e) {
    showNoticeModal({ title: '无法打开链接', icon: 'none' });
    console.warn('[harmony-api] openHarmonyOuterUrl', e);
  }
  // #endif
}

/**
 * 短震动反馈（对齐扫码成功时 uni.vibrateShort / plus.device.vibrate(15)）
 * @param {number} [durationMs]
 */
export function deviceVibrate(durationMs = 15) {
  // #ifdef APP-HARMONY
  const ms = Number(durationMs) > 0 ? Number(durationMs) : 15;
  try {
    harmonyDeviceVibrate(ms);
  } catch (e) {
    console.warn('[harmony-api] deviceVibrate', e);
  }
  // #endif
}

/**
 * 查询鸿蒙 NFC 是否支持/已开启（对齐安卓 NfcAdapter）
 * @returns {{ supported: boolean, enabled: boolean }}
 */
export function getHarmonyNfcStatus() {
  // #ifdef APP-HARMONY
  try {
    const status = harmonyGetNfcStatus();
    return {
      supported: !!status?.supported,
      enabled: !!status?.enabled,
    };
  } catch (e) {
    console.warn('[harmony-api] getHarmonyNfcStatus', e);
  }
  // #endif
  return { supported: false, enabled: false };
}

/**
 * 打开系统 NFC 设置页（三方应用不能直接打开 NFC 开关）
 */
export function openHarmonyNfcSettings() {
  // #ifdef APP-HARMONY
  try {
    harmonyOpenNfcSettings();
  } catch (e) {
    console.warn('[harmony-api] openHarmonyNfcSettings', e);
  }
  // #endif
}

/**
 * App 前台启用 NFC 读卡，贴卡后 uni.$emit('nfc-tag', tagId)（对齐安卓前台分发）
 */
export function ensureHarmonyNfcForeground() {
  // #ifdef APP-HARMONY
  try {
    startNfcForegroundRead(tagId => {
      if (tagId == null || tagId === '') return;
      uni.$emit('nfc-tag', String(tagId));
    });
  } catch (e) {
    console.warn('[harmony-api] ensureHarmonyNfcForeground', e);
  }
  // #endif
}

/**
 * App 退到后台时关闭 NFC 前台读卡
 */
export function disableHarmonyNfcForeground() {
  // #ifdef APP-HARMONY
  try {
    stopNfcForegroundRead();
  } catch (e) {
    console.warn('[harmony-api] disableHarmonyNfcForeground', e);
  }
  // #endif
}
