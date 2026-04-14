import { createI18n } from 'vue-i18n';

import zhCNCommon from './modules/zh-CN/common.json';
import zhCNMenu from './modules/zh-CN/menu.json';
import zhCNDevice from './modules/zh-CN/device.json';
import zhCNEnergy from './modules/zh-CN/energy.json';
import zhCNEhs from './modules/zh-CN/ehs.json';
import zhCNQuality from './modules/zh-CN/quality.json';
import zhCNSystem from './modules/zh-CN/system.json';

import enUSCommon from './modules/en-US/common.json';
import enUSMenu from './modules/en-US/menu.json';
import enUSDevice from './modules/en-US/device.json';
import enUSEnergy from './modules/en-US/energy.json';
import enUSEhs from './modules/en-US/ehs.json';
import enUSQuality from './modules/en-US/quality.json';
import enUSSystem from './modules/en-US/system.json';

const zhCN = {
  ...zhCNCommon,
  ...zhCNMenu,
  ...zhCNDevice,
  ...zhCNEnergy,
  ...zhCNEhs,
  ...zhCNQuality,
  ...zhCNSystem,
};

const enUS = {
  ...enUSCommon,
  ...enUSMenu,
  ...enUSDevice,
  ...enUSEnergy,
  ...enUSEhs,
  ...enUSQuality,
  ...enUSSystem,
};

const messages = {
  'zh-CN': zhCN,
  'en-US': enUS,
};

const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  fallbackLocale: 'zh-CN',
  messages,
});

export const $t = (key, values) => {
  return i18n.global.t(key, values);
};

export default i18n;
