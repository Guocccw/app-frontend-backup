---
name: refactoring-project
description: 旧项目重构为uniapp的vue3项目时应使用此技能。核心原则见下方，该skills须同时遵守项目 Rule：refactoring-project。
---

# uniapp 重构 Skill

> **须同时遵守项目 Rule：`refactoring-project`（`.cursor/rules/refactoring-project.mdc`）。**

## 旧项目路径

旧项目与当前仓库 **同属父目录**，迁移时对照其 `pages/`、`api/` 等路径读取逻辑：

```text
<父目录>/
├── app-frontend/        # 当前 uniapp 重构项目（本仓库）
└── tsib-mobile-front/   # 旧项目（源项目，与 app-frontend 同级）
```

若某次改造的旧代码不在 `tsib-mobile-front/`，开始前由用户指定同级目录名。

## 模块改造流程

按顺序执行，细节规则见下方「关联 skill / rule」与各子技能，不在此重复：

1. **对照高保**确认页面/交互范围。
2. **读旧项目**对应页面与 API，逻辑优先照搬。
3. **落盘** `pages/<模块>/`：页面 `.vue`、模块内业务组件放 `components/`、工具放 `utils/` 或 `composables/`；通用组件不放此处，详见 `05-components-scope`。
4. **接入** `api/modules`、`locale`、`pages.json`。
5. **多端/鸿蒙**按需走 `harmony-compat`、`uniapp-delivery-release`。
6. **高保与旧项目不一致时**：先按高保实现，完成后告知差异点，由用户决定是否回退或调整逻辑。

## 核心改造策略

1. **业务依据**：实现效果以高保为准，使用时我会把高保给你或者向你说明改造目标，你一般可以参考旧项目业务，除非我向你说明业务不和旧项目一致。

2. **逻辑依据**：一般直接使用旧项目的逻辑处理。如果因框架不一致导致技术实现不一致需要用等价（不改变原业务）替换方案并且告知我。

3. **冲突处理**：一般高保和旧项目的业务是一致的；未提前说明而出现出入时，先按高保实现，完成后告知差异点，由我决定是否回退或调整逻辑。

## 鸿蒙兼容

新建或适配鸿蒙能力、UTS 插件时，查阅 **`.cursor/skills/harmony-compat/SKILL.md`**（本 skill 不重复其正文）。

## 关联 skill / rule（细节查阅）

| 场景 | 查阅 |
|------|------|
| 页面开发、接口接入、发版检查 | `.cursor/skills/uniapp-delivery-release/SKILL.md` |
| 业务/通用组件边界与 easycom | `.cursor/rules/05-components-scope.mdc`、`.cursor/skills/uniapp-components/SKILL.md` |
| 文案与 locale 分模块 | `.cursor/skills/locale-i18n-modules/SKILL.md`、`.cursor/rules/08-i18n-locale-modules.mdc` |
| 鸿蒙 / plus 兼容 | `.cursor/skills/harmony-compat/SKILL.md`、`.cursor/rules/harmony-compat.mdc` |
| 列表分页（z-paging） | 按需：扁平分页列表优先 `.cursor/skills/z-paging/SKILL.md`；树形/混合列表不做要求按需使用，可用 scroll-view 等（如 `pages/device-ledger/`） |
| 图表 | `.cursor/skills/app-echart/SKILL.md` |
| 公共组件入库与业务迁移 | `.cursor/skills/component-onboard-migrate/SKILL.md` |
