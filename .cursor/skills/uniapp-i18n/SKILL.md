---
name: uniapp-i18n
description: IMOM 项目内 vue-i18n + JSON 语言包、$t 在模板与脚本中的用法、pages.json 与 uni 语言 API。在新增文案、补语言包、改导航/tabBar 文案或语言切换时使用。
---

# UniApp I18n（IMOM 当前仓库）

**模块化细则**（`locale/modules`、键前缀、`common` 与业务判别）：见仓库 `.cursor/skills/locale-i18n-modules/SKILL.md`，规则见 `08-i18n-locale-modules.mdc`。

## 目录与文件

- `locale/index.js`：`createI18n`、默认导出 **i18n 实例**、命名导出 **`$t` 函数**（供脚本调用 `i18n.global.t`）。
- 语言文案来源：`locale/modules/zh-CN/*.json`、`locale/modules/en-US/*.json`（按模块拆分）。

## 应用入口（与 `main.js` 一致）

- 使用默认导出安装插件：`import $t from './locale/index'`（此处变量名为默认 i18n 实例），`app.use($t)`。
- 模板中的 `$t` 由 i18n 插件注入；**脚本**中推荐：`import { $t } from '@/locale'`（与现有页面一致，解析到 `locale/index.js`）。

## 在模板中使用

```vue
<template>
  <view>{{ $t('some.key') }}</view>
</template>
```

占位符等与 `vue-i18n` 文档一致时使用第二参数：`$t('hello.name', { name: 'IMOM' })`。

## 在脚本中使用

```javascript
import { $t } from '@/locale';

const title = $t('page.title');
```

## 新增或修改翻译

- 在 **`locale/modules/zh-CN` 与 `locale/modules/en-US`** 中同步增改同一 key。
- `system` 模块统一使用 **`system.xxx` 单层键**；`common` 使用 `common.xxx`。
- 用户可见文案**禁止**硬编码中文/英文混排，应走 `$t` 或（见下）`pages.json` 占位。

## `pages.json` 与国际化键

- 导航栏等可使用占位形式（如 `navigationBarTitleText`: `%system.indexTitle%`），对应 key 在 `locale/modules/<语言>/system.json` 中维护。
- **小程序**对 `pages.json` 这类国际化支持有限，需按平台用 API 或自定义导航处理（见官方说明）。

## 运行时切换与监听（uni）

```javascript
// 与 vue-i18n 的 messages 键一致：zh-CN、en-US（勿再使用 zh-Hans/ja 等已移除项）
uni.setLocale('en-US');
const current = uni.getLocale();
uni.onLocaleChange((e) => {
  // 根据 e.locale 同步 vue-i18n：如 i18n.global.locale.value = e.locale（需映射到 zh-CN/en-US）
});
```

切换后若页面文案未更新，需在业务层同步 `vue-i18n` 的 `locale` 或重进页面（按项目现有模式处理）。

## 与 uview-plus / 内置组件文案

- uview-plus 自带多语言在 `uni_modules` 内维护；业务文案以 `locale/modules/<语言>/*.json` 为主。
- 覆盖 uni-app 内置组件文案时，按官方能力与项目约定落盘，避免引入与现有模块化规则冲突的并行文案入口。

## 注意

- 不要照抄其他文档里旧路径；**本项目仅使用 JSON 语言包**，语言目录/键为 **`zh-CN`**、**`en-US`**。
- `locale/index.js` 不再保留旧 key 兼容映射，调用方必须直接使用现行 key（如 `system.xxx`）。
- `locale/index.js` 内 `createI18n({ locale: ... })` 须与产品期望的默认语言一致；若需跟随系统，应与 `uni.getLocale()` 等统一策略后再改，避免半套逻辑。
