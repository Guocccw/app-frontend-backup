import enLocale from './en/locale.json';
import enIndex from './en/index.json';
import enApi from './en/api.json';
import enSchema from './en/schema.json';
import enCommon from './en/common.json';
import enLogin from './en/login.json';
import enServiceConfig from './en/serviceConfig.json';
import enMine from './en/mine.json';
import enTodo from './en/todo.json';
import zhHansLocale from './zh-Hans/locale.json';
import zhHansIndex from './zh-Hans/index.json';
import zhHansLogin from './zh-Hans/login.json';
import zhHansServiceConfig from './zh-Hans/serviceConfig.json';
import zhHansApi from './zh-Hans/api.json';
import zhHansSchema from './zh-Hans/schema.json';
import zhHansCommon from './zh-Hans/common.json';
import zhHansHome from './zh-Hans/home.json';
import zhHansTodo from './zh-Hans/todo.json';
import zhHansMessage from './zh-Hans/message.json';
import zhHansOther from './zh-Hans/other.json';
import zhHant from './zh-Hant.json';
import zhHantTodo from './zh-Hant/todo.json';
import ja from './ja.json';
import jaTodo from './ja/todo.json';
import { createI18n } from 'vue-i18n';
import uviewI18n from '@/uni_modules/uview-plus/libs/i18n/index.js';

const messages = {
  en: {
    ...enLocale,
    ...enIndex,
    ...enApi,
    ...enSchema,
    ...enCommon,
    ...enLogin,
    ...enServiceConfig,
    ...enMine,
    ...enTodo,
  },
  'zh-Hans': {
    ...zhHansLocale,
    ...zhHansIndex,
    ...zhHansLogin,
    ...zhHansServiceConfig,
    ...zhHansApi,
    ...zhHansSchema,
    ...zhHansCommon,
    ...zhHansHome,
    ...zhHansTodo,
    ...zhHansMessage,
    ...zhHansOther,
  },
  'zh-Hant': {
    ...zhHant,
    ...zhHantTodo,
  },
  ja: {
    ...ja,
    ...jaTodo,
  },
};

/** 与页面语言选项 value 对应，用于写入缓存并切换 vue-i18n locale */
export const LANGUAGE_ID_STORAGE_KEY = 'app_language_id';

const languageIdToLocale = {
  zh_CN: 'zh-Hans',
  en: 'en',
  zh_Hant: 'zh-Hant',
  ja: 'ja',
};

function getInitialLocale() {
  try {
    const id = uni.getStorageSync(LANGUAGE_ID_STORAGE_KEY);
    const locale = id ? languageIdToLocale[id] : null;
    if (locale && messages[locale]) {
      return locale;
    }
  } catch (e) {
    console.log(e);
  }
  return 'zh-Hans';
}

// 创建 i18n 实例（locale 须为 messages 的 key 字符串）
const i18n = createI18n({
  legacy: false,
  locale: getInitialLocale(),
  messages,
  globalInjection: true,
});

// 导出 $t 方法
export const $t = (key, values) => {
  return i18n.global.t(key, values);
};

/**
 * 根据语言选项 value（如 zh_CN / en）切换界面语言并写入本地缓存
 */
export function applyLanguageId(languageId) {
  const locale = languageIdToLocale[languageId];
  if (!locale || !messages[locale]) {
    return;
  }
  i18n.global.locale.value = locale;
  try {
    uni.setStorageSync(LANGUAGE_ID_STORAGE_KEY, languageId);
  } catch (e) {
    console.log(e);
  }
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

export default i18n;

