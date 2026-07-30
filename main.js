import App from './App.vue';
import { createSSRApp } from 'vue';
import api, { API } from './api';

import { createPinia } from 'pinia';
import i18n from './locale/index';
import uviewPlus from '@/uni_modules/uview-plus';
// End of Selection
import './style/index.scss';

// #ifdef APP-HARMONY
// 侧链引入空 index.js，避免摇树删掉 UTS 插件包
import '@/uni_modules/harmony-runtime/index.js'; // 版本更新能力
import '@/uni_modules/harmony-orientation/index.js'; // 屏幕锁定能力
import '@/uni_modules/harmony-nfc/index.js'; // NFC 读卡（RFID）
import { ensureHarmonyScanEmbed } from '@/uni_modules/harmony-scan'; // 自定义扫码 embed（须具名 import 才编入原生）
ensureHarmonyScanEmbed();
// #endif

function markFlexGapSupport() {
  if (typeof document === 'undefined' || !document.body) return;
  const node = document.createElement('div');
  node.style.display = 'flex';
  node.style.flexDirection = 'column';
  node.style.rowGap = '1px';
  node.appendChild(document.createElement('div'));
  node.appendChild(document.createElement('div'));
  document.body.appendChild(node);
  const supportsFlexGap = node.scrollHeight === 1;
  document.body.removeChild(node);
  document.documentElement.className += supportsFlexGap ? ' flex-gap' : ' no-flex-gap';
  console.info('[flex-gap]', supportsFlexGap ? 'supported' : 'unsupported', navigator.userAgent);
}

if (typeof document !== 'undefined') {
  if (document.body) {
    markFlexGapSupport();
  } else {
    document.addEventListener('DOMContentLoaded', markFlexGapSupport, { once: true });
  }
}

/* #ifdef H5 */
if (typeof window !== 'undefined' && window.location.hash === '#/login') {
  window.location.replace(`${window.location.pathname}${window.location.search}#/pages/login/login`);
}

// H5 滚动边界阶段（cancelable=false）若仍调用 preventDefault，会触发 Intervention 警告。
// 这里做统一兜底：仅在事件可取消时才执行原生 preventDefault，避免无效调用刷警告。
if (
  typeof window !== 'undefined' &&
  typeof Event !== 'undefined' &&
  !window.__IMOM_PATCHED_PREVENT_DEFAULT__
) {
  const rawPreventDefault = Event.prototype.preventDefault;
  Event.prototype.preventDefault = function (...args) {
    if (this && this.cancelable === false) {
      return;
    }
    return rawPreventDefault.apply(this, args);
  };
  window.__IMOM_PATCHED_PREVENT_DEFAULT__ = true;
}
/* #endif */

export function createApp() {
  const app = createSSRApp(App);
  const pinia = createPinia();

  app
    .use(api)
    .use(pinia)
    .use(i18n)
    .use(uviewPlus, () => {
      return {
        options: {
          // 修改$u.config对象的属性
          config: {
            // 修改默认单位为rpx，相当于执行 uni.$u.config.unit = 'rpx'
            unit: 'rpx',
          },
        },
      };
    });

  uni.$API = API;
  return {
    app,
  };
}
