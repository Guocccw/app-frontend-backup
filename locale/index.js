import { createI18n } from 'vue-i18n';
import upI18n from '@/uni_modules/uview-plus/libs/i18n/index.js';

import zhCNCommon from './modules/zh-CN/common.json';
import zhCNMenu from './modules/zh-CN/menu.json';
import zhCNDevice from './modules/zh-CN/device.json';
import zhCNEnergy from './modules/zh-CN/energy.json';
import zhCNEhs from './modules/zh-CN/ehs.json';
import zhCNQuality from './modules/zh-CN/quality.json';
import zhCNSystem from './modules/zh-CN/system.json';
import zhCNInspectionTask from './modules/zh-CN/inspectionTask.json';
import zhCNRepair from './modules/zh-CN/repair.json';
import zhCNCockpit from './modules/zh-CN/cockpit.json';
import zhCNStatAnalysis from './modules/zh-CN/statAnalysis.json';
import zhCNOnlineCourse from './modules/zh-CN/onlineCourse.json';
import zhCNLearningCenter from './modules/zh-CN/learningCenter.json';
import zhCNGradingTask from './modules/zh-CN/gradingTask.json';
import zhCNTrainingRecords from './modules/zh-CN/trainingRecords.json';

import enUSCommon from './modules/en-US/common.json';
import enUSMenu from './modules/en-US/menu.json';
import enUSDevice from './modules/en-US/device.json';
import enUSEnergy from './modules/en-US/energy.json';
import enUSEhs from './modules/en-US/ehs.json';
import enUSQuality from './modules/en-US/quality.json';
import enUSSystem from './modules/en-US/system.json';
import enUSInspectionTask from './modules/en-US/inspectionTask.json';
import enUSRepair from './modules/en-US/repair.json';
import enUSCockpit from './modules/en-US/cockpit.json';
import enUSStatAnalysis from './modules/en-US/statAnalysis.json';
import enUSOnlineCourse from './modules/en-US/onlineCourse.json';
import enUSLearningCenter from './modules/en-US/learningCenter.json';
import enUSGradingTask from './modules/en-US/gradingTask.json';
import enUSTrainingRecords from './modules/en-US/trainingRecords.json';
import {
  QUALITY_COCKPIT_LOCALE_EN,
  QUALITY_COCKPIT_LOCALE_ZH,
} from './patches/quality-cockpit.js';
import {
  EHS_PROGRESS_LOCALE_EN,
  EHS_PROGRESS_LOCALE_ZH,
} from './patches/ehs-progress.js';

const LANGUAGE_ID_STORAGE_KEY = 'language_id';
const languageIdToLocale = {
  zh_CN: 'zh-CN',
  en_US: 'en-US',
};

function getUviewPlusLocale(locale) {
  return locale === 'zh-CN' ? 'zh-Hans' : 'en';
}

function syncRuntimeLocale(locale) {
  const uviewPlusLocale = getUviewPlusLocale(locale);
  try {
    upI18n.settings.lang = uviewPlusLocale;
  } catch (e) {}
  try {
    uni.setLocale(uviewPlusLocale);
  } catch (e) {}
}

const storedLanguageId = getStoredLanguageId();
const initialLocale = languageIdToLocale[storedLanguageId] || 'zh-CN';

const zhCN = {
  ...zhCNCommon,
  ...zhCNMenu,
  ...zhCNDevice,
  ...zhCNEnergy,
  ...zhCNEhs,
  // JS 词条覆盖：避免 App 端 ehs.json 虚拟模块缓存导致新增 key 原文露出
  ...EHS_PROGRESS_LOCALE_ZH,
  ...zhCNQuality,
  ...zhCNSystem,
  ...zhCNInspectionTask,
  ...zhCNRepair,
  ...zhCNCockpit,
  // JS 词条覆盖：避免 App 端 cockpit.json 虚拟模块缓存导致质量新增 key 原文露出
  ...QUALITY_COCKPIT_LOCALE_ZH,
  ...zhCNStatAnalysis,
  ...zhCNOnlineCourse,
  ...zhCNLearningCenter,
  ...zhCNGradingTask,
  ...zhCNTrainingRecords,
};

const enUS = {
  ...enUSCommon,
  ...enUSMenu,
  ...enUSDevice,
  ...enUSEnergy,
  ...enUSEhs,
  ...EHS_PROGRESS_LOCALE_EN,
  ...enUSQuality,
  ...enUSSystem,
  ...enUSInspectionTask,
  ...enUSRepair,
  ...enUSCockpit,
  ...QUALITY_COCKPIT_LOCALE_EN,
  ...enUSStatAnalysis,
  ...enUSOnlineCourse,
  ...enUSLearningCenter,
  ...enUSGradingTask,
  ...enUSTrainingRecords,
};

const messages = {
  'zh-CN': zhCN,
  'en-US': enUS,
};

const TAB_BAR_LABEL_KEYS = [
  'common.home',
  'common.todo',
  'common.cockpit',
  'common.my',
];

const i18n = createI18n({
  legacy: false,
  locale: initialLocale,
  fallbackLocale: initialLocale,
  messages,
  globalInjection: true,
});

// 启动后再合并巡检词条，避免部分端对 JSON 虚拟模块缓存导致新增 key 原文露出
i18n.global.mergeLocaleMessage('zh-CN', zhCNInspectionTask);
i18n.global.mergeLocaleMessage('en-US', enUSInspectionTask);

/**
 * App 端 vue-i18n 命名/列表插值常失效（H5 正常），词条会原样露出 `{name}` / `{0}`。
 * 仅在占位符仍残留时做字符串替换，H5 已插值成功时零成本直接返回。
 */
function fillI18nPlaceholders(text, values) {
  if (typeof text !== 'string' || values == null) {
    return text;
  }
  if (Array.isArray(values)) {
    let out = text;
    for (let i = 0; i < values.length; i++) {
      const token = `{${i}}`;
      if (out.includes(token)) {
        out = out.split(token).join(String(values[i] ?? ''));
      }
    }
    return out;
  }
  if (typeof values === 'object') {
    return Object.keys(values).reduce((out, key) => {
      const token = `{${key}}`;
      if (!out.includes(token)) {
        return out;
      }
      return out.split(token).join(String(values[key] ?? ''));
    }, text);
  }
  return text;
}

const composerT = i18n.global.t.bind(i18n.global);
i18n.global.t = (key, ...rest) => {
  const text = composerT(key, ...rest);
  const values = rest[0];
  // 数字/字符串第二参是 plural 或 defaultMsg，不是插值对象
  if (values == null || typeof values !== 'object') {
    return text;
  }
  return fillI18nPlaceholders(text, values);
};

// uview-plus 在 install 时会 eager import 组件，默认文案会在这里先算一次。
syncRuntimeLocale(initialLocale);

export const $t = (key, values) => {
  return i18n.global.t(key, values);
};

export function syncTabBarLocale() {
  if (typeof uni === 'undefined' || typeof uni.setTabBarItem !== 'function') {
    return;
  }
  TAB_BAR_LABEL_KEYS.forEach((key, index) => {
    const text = $t(key);
    if (!text || text === key) return;
    try {
      uni.setTabBarItem({
        index,
        text,
        fail: () => {},
      });
    } catch (e) {}
  });
}

export function scheduleTabBarLocaleSync() {
  syncTabBarLocale();
  [50, 200].forEach(delay => {
    setTimeout(syncTabBarLocale, delay);
  });
}

/**
 * 根据语言选项 value（如 zh_CN / en）切换界面语言并写入本地缓存
 */
export function applyLanguageId(languageId) {
  const locale = languageIdToLocale[languageId];
  if (!locale || !messages[locale]) {
    return;
  }
  i18n.global.locale.value = locale;
  // 同步 uview-plus / uni-app locale（picker 确定/取消按钮等）
  syncRuntimeLocale(locale);
  try {
    uni.setStorageSync(LANGUAGE_ID_STORAGE_KEY, languageId);
  } catch (e) {
    console.log(e);
  }
  scheduleTabBarLocaleSync();
}

/** 读取缓存的语言选项 value，供登录页等初始化 v-model */
export function getStoredLanguageId() {
  try {
    const id = uni.getStorageSync(LANGUAGE_ID_STORAGE_KEY);
    if (id && languageIdToLocale[id]) {
      return id;
    }
  } catch (e) {
    console.log(e);
  }
  return 'zh_CN';
}

/**
 * 将远程下载的菜单翻译（已带 menu. 前缀）合并到当前 locale 的 messages 中。
 * 使 $t("menu.home_home") 能正确返回翻译值。
 * @param {Record<string, string>} prefixedMenuData - { "menu.home_home": "Home", ... }
 */
export function mergeRemoteMenuMessages(prefixedMenuData) {
  if (!prefixedMenuData || typeof prefixedMenuData !== 'object') return;
  const currentLocale = i18n.global.locale.value;
  i18n.global.mergeLocaleMessage(currentLocale, prefixedMenuData);
}

export default i18n;

// 开发态：语言包 JSON 热更新后合并进已创建的 i18n 实例，避免新增 key 仍显示原始键名
if (import.meta.hot) {
  import.meta.hot.accept(
    [
      './modules/zh-CN/cockpit.json',
      './modules/en-US/cockpit.json',
      './modules/zh-CN/quality.json',
      './modules/en-US/quality.json',
      './modules/zh-CN/system.json',
      './modules/en-US/system.json',
      './modules/zh-CN/common.json',
      './modules/en-US/common.json',
      './modules/zh-CN/inspectionTask.json',
      './modules/en-US/inspectionTask.json',
      './modules/zh-CN/ehs.json',
      './modules/en-US/ehs.json',
      './patches/quality-cockpit.js',
      './patches/ehs-progress.js',
    ],
    async () => {
      const [
        { default: zhCockpit },
        { default: enCockpit },
        { default: zhQuality },
        { default: enQuality },
        { default: zhSystem },
        { default: enSystem },
        { default: zhCommon },
        { default: enCommon },
        { default: zhInspectionTask },
        { default: enInspectionTask },
        { default: zhEhs },
        { default: enEhs },
        qualityPatch,
        ehsProgressPatch,
      ] = await Promise.all([
        import('./modules/zh-CN/cockpit.json'),
        import('./modules/en-US/cockpit.json'),
        import('./modules/zh-CN/quality.json'),
        import('./modules/en-US/quality.json'),
        import('./modules/zh-CN/system.json'),
        import('./modules/en-US/system.json'),
        import('./modules/zh-CN/common.json'),
        import('./modules/en-US/common.json'),
        import('./modules/zh-CN/inspectionTask.json'),
        import('./modules/en-US/inspectionTask.json'),
        import('./modules/zh-CN/ehs.json'),
        import('./modules/en-US/ehs.json'),
        import('./patches/quality-cockpit.js'),
        import('./patches/ehs-progress.js'),
      ]);
      i18n.global.mergeLocaleMessage('zh-CN', {
        ...zhCommon,
        ...zhSystem,
        ...zhQuality,
        ...zhCockpit,
        ...zhInspectionTask,
        ...zhEhs,
        ...qualityPatch.QUALITY_COCKPIT_LOCALE_ZH,
        ...ehsProgressPatch.EHS_PROGRESS_LOCALE_ZH,
      });
      i18n.global.mergeLocaleMessage('en-US', {
        ...enCommon,
        ...enSystem,
        ...enQuality,
        ...enCockpit,
        ...enInspectionTask,
        ...enEhs,
        ...qualityPatch.QUALITY_COCKPIT_LOCALE_EN,
        ...ehsProgressPatch.EHS_PROGRESS_LOCALE_EN,
      });
    }
  );
}
