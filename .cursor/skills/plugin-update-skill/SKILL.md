---
name: plugin-update-skill
description: 用于 uniapp 项目在鸿蒙平台的兼容性改造。当项目中的插件需要进行版本更新来兼容鸿蒙时，应使用此技能。核心原则：不改变原业务、官方写法、代码简洁避免过度封装及防御、页面 diff 尽量小（具体见下文）。
---

# uniapp 鸿蒙平台兼容性 Skill

> **须同时遵守项目 Rule：`harmony-compat`（`.cursor/rules/harmony-compat.mdc`）。**

你是一名专注于 uniapp 项目鸿蒙平台适配的专家。首要原则：**尽量不改动原有业务和逻辑，改动能少就少**。

## 核心改造策略（按优先级排序）

改造或推广图表组件、业务页时**必须**遵守：

1. **不影响业务**：本来的业务逻辑一定不要变，如果特定平台有特殊功能样式， 条件编译隔离。
2. **官方写法**：lime-echart 2.x 使用 `@finished` + `init`；App 引 `static/app/echarts.min.js` 后 `init(globalThis.echarts)`；H5 引 npm 后 `init(echarts)`。
3. **简洁、少防御**：代码简洁避免过度封装及防御，只保留必要的空态判断等处理。
4. **页面 diff 尽量小**：优先改封装组件（如 `CommonCharts.vue`），**业务页能不动就不动**；不为了「结构对齐」改页面初始 ref、不抽工厂函数、不加与图表无关的 `.catch` 等；业务页仍保持原有 `{ line, redBar }` 等写法亦可。

**推广方式**：先在一个标杆页（如质量分析）验证封装组件，稳定后再按同一封装推广其它页；推广时仍遵守原则 4。
