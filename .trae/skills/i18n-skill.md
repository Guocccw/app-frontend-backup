# 国际化（i18n）技能

## 技能说明
- 提供国际化配置和使用的完整方案
- 支持多语言切换和翻译管理
- 适用于 UniApp + Vue 3 项目

## 目录结构（IMOM 当前）
- `locale/` - 国际化文件目录
  - `index.js` - 国际化配置文件
  - `zh-CN.json` - 简体中文（vue-i18n 语言键 `zh-CN`）
  - `en-US.json` - 英文（vue-i18n 语言键 `en-US`）
  - `modules/zh-CN/`、`modules/en-US/` - 按业务模块拆分的 JSON（细则见 Cursor `08-i18n-locale-modules.mdc`）

## 配置方法

### main.js 配置
```javascript
import { createSSRApp } from 'vue';
import App from './App.vue';
import i18n from './locale';

export function createApp() {
  const app = createSSRApp(App);
  app.use(i18n);
  return { app };
}
```

### locale/index.js 配置（与仓库一致：仅双语）
```javascript
import { createI18n } from 'vue-i18n';
import enUS from './en-US.json';
import zhCN from './zh-CN.json';

const messages = {
  'en-US': enUS,
  'zh-CN': zhCN,
};

const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  fallbackLocale: 'zh-CN',
  messages,
});

export default i18n;
```

## 使用方法

### 模板中使用
```vue
<template>
  <view>{{ $t('key') }}</view>
</template>
```

### 脚本中使用
```javascript
import { $t } from '@/locale/index';

const translatedText = $t('key');
```

### 语言切换
```javascript
// 切换语言
uni.setLocale('en');

// 获取当前语言
const currentLocale = uni.getLocale();

// 监听语言变化
uni.onLocaleChange((e) => {
  console.log('Language changed to:', e.locale);
});
```

## 最佳实践
- 翻译键名使用小写字母、数字和点号，按模块分组
- 使用占位符处理动态内容：`$t('greeting', { name: 'John' })`
- 使用复数形式：`$t('item', { count: 1 })`
- 确保所有用户可见文本都进行国际化处理
- 测试不同语言的显示效果，确保布局正常

## pages.json 国际化
- 项目根目录的 `locale` 目录下配置语言 JSON 文件：`locale/语言标签.json`
- 支持以下属性配置国际化信息：
  - `navigationBarTitleText`
  - `titleNView->titleText`
  - `titleNView->searchInput->placeholder`
  - `tabBar->list->text`
- 小程序不支持这种国际化方案，可使用 API 设置或自定义组件

## 框架内置组件和 API 国际化
- 自 3.1.5 版本起，App 和 H5 平台内置的基础组件和接口支持国际化
- 内置支持的语言：中文简体、中文繁体、英语、法语、西班牙语
- 会根据系统语言环境自动切换，未支持的语言显示为英文
- uni-ui 在 1.4.8 版本后也支持国际化

## 自定义国际化内容
- 项目根目录创建 `locale/uni-app.语言地区代码.json` 文件
- 用同名词条替换内置国际化内容
- 语言地区代码请遵循 BCP47 规范

