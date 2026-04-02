import en from "./en.json";
import zhHans from "./zh-Hans.json";
import zhHant from "./zh-Hant.json";
import ja from "./ja.json";
import { createI18n } from "vue-i18n";

const messages = {
  en,
  "zh-Hans": zhHans,
  "zh-Hant": zhHant,
  ja,
};

// 创建 i18n 实例
const i18n = createI18n({
  legacy: false,
  locale: en, //uni.getLocale() || "zh-Hans",
  messages,
});

// 导出 $t 方法
export const $t = (key, values) => {
  return i18n.global.t(key, values);
};

export default i18n;
