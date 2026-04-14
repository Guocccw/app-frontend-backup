---
name: uniapp-delivery-release
description: 在 IMOM uniapp+vue3+uview-plus 项目中执行功能开发到发版加固的一体化流程。用于页面开发、接口接入、鉴权改造、国际化补齐、多端配置变更与发版前回归检查。
---

# UniApp Delivery Release

## 子技能（细节查阅）

- 分页列表、聊天列表、虚拟列表：见仓库 `.cursor/skills/z-paging/SKILL.md`。
- 通用 easycom / 业务组件拆分与 uview-plus：见 `.cursor/skills/uniapp-components/SKILL.md`（须同时遵守 `05-components-scope.mdc`）。
- 语言包、`$t`、`pages.json` 文案与 `uni` 语言 API：见 `.cursor/skills/uniapp-i18n/SKILL.md`。

## 触发场景

- 新增/改造页面、组件、交互。
- 接入或调整 `api`、`stores`、`router/permission.js`。
- 修改 `locale`、`pages.json`、`manifest.json`、`.env.*`、`vite.config.js`。
- 涉及 `z-paging` 分页、更新流程、多端兼容（android/ios/harmony）。

## 实施流程

1. 识别改动范围：`pages/components/api/stores/router/locale/pages.json/manifest/env`。
2. 先套用页面模式（列表/详情/表单/搜索筛选），再填业务字段和交互。
3. UI 优先复用 easycom 与 `uview-plus`，分页优先 `z-paging` 标准用法。
4. 页面请求优先调用 `API` 聚合，覆盖成功/失败/空态分支。
5. 列表页默认包含：查询条件、防抖搜索、分页刷新、空态与加载态。
6. 表单页默认包含：前端校验、提交 loading、防重复提交、失败提示。
7. 样式优先复用根目录 `uni.scss` 通用 token，减少硬编码颜色间距。
8. 鉴权复用既有封装（`whiteList/needAuth/checkAuth`），不重复造轮子。
9. 所有用户可见文案国际化，补齐 **`zh-CN` 与 `en-US`**。
10. 涉及平台能力时使用条件编译，明确安卓/iOS/鸿蒙差异或降级策略。
11. 发版前执行最小回归：启动、登录、核心页面、接口失败、语言切换、更新页。

## 必须遵守

- 保持项目既有代码风格（2 空格、单引号、分号、命名规范）。
- 仅修改需求相关文件，不做无关重构。
- 禁止在页面散落底层 `uni.request` 重复逻辑。
- 代理与环境差异仅在 `.env.*` 与 `vite.config.js` 维护。
- 不使用 TypeScript 风格写法（`.ts`、`lang="ts"`、interface/type）。
- 不引入 `@dcloudio/uni-app` 导入式 hooks，沿用项目现有 uni-app 页面生命周期写法。

## 输出要求

- 列出改动文件与改动目的。
- 标注影响面：鉴权、国际化、接口契约、发版配置。
- 给出风险分级（高/中/低）和待人工验证项（如有）。

## 固定输出模板

每次完成任务后，按以下结构输出（保持标题不变）：

```markdown
## 改动清单
- 文件：`path/to/file`；目的：一句话说明
- 文件：`path/to/file`；目的：一句话说明

## 风险等级
- 总体风险：高/中/低（给出 1 句理由）
- 鉴权影响：有/无（说明影响点）
- 国际化影响：有/无（说明新增或变更 key）
- 接口契约影响：有/无（说明字段或错误处理变化）
- 发版配置影响：有/无（说明 manifest/pages/env/vite 变化）
- 待人工验证：若干条（无则写“无”）

## 回归结果
- 启动流程：通过/失败（简述）
- 登录流程：通过/失败（简述）
- 核心页面：通过/失败（简述）
- 接口失败态：通过/失败（简述）
- 语言切换：通过/失败（简述）
- 更新页面：通过/失败（简述）
```
