# CustomAppTabBar 自定义底部 Tab（遗留）

自定义底部 Tab 栏 UI：首页、待办、中间占位、驾驶舱、我的。使用选项式 API，Tab 文案为硬编码中文。

## 状态说明

> **未接入项目**。当前 Tab 导航由 `pages.json` 的 `tabBar` + `midButton`（AI 中枢）承担，本组件无引用。

## 若将来启用

```vue
<custom-app-tab-bar />
```

需与 `pages.json` tabBar 配置、国际化（`locale` 的 `syncTabBarLocale`）统一，避免双 Tab 冲突。

## 注意事项

1. 建议迁移为 `<script setup>` 并 i18n Tab 文案后再考虑使用
2. 新功能不要依赖本组件，沿用原生 `tabBar` 配置

## 相关配置

- `pages.json` → `tabBar` / `midButton`
- `locale/index.js` → `syncTabBarLocale`
