---
name: harmony-compat-skill
description: 用于 uniapp 项目在鸿蒙平台的兼容性改造。当需要适配鸿蒙、处理 plus API 兼容性或编写 UTS 插件时，应使用此技能。支持一句话「建 harmony-xxx UTS」脚手架。须与项目 Rule harmony-compat 配套。核心原则：优先条件编译ifdef APP-HARMONY命中鸿蒙后直接兼容鸿蒙，如使用uni. API替代，无可替代的uni. API再考虑 UTS 插件等方案
---

# uniapp 鸿蒙平台兼容性 Skill

> **须同时遵守项目 Rule：`harmony-compat`（`.cursor/rules/harmony-compat.mdc`）。**

## 核心改造策略（按优先级排序）

1. **官方可靠**：以 [uni-app 鸿蒙专题]及华为官方文档为准；可参考网上相关社区等文档。非官方方案须向用户说明来源。
2. **满足业务，尽量少改动**：不改变原本业务，兼容需对齐安卓/iOS 语义。例：`plus.runtime.restart` 为冷重启；`uni.exit` 不能替代 restart；鸿蒙冷重启用 **`ApplicationContext.restartApp(want)`**（API 12+），勿仅用 `terminateSelf`。原业务改动、行为不一致须说明。
3. **直接替换**：优先 `uni.` API搭配条件编译直接替换。例：鸿蒙用 `uni.hideKeyboard` 替代 `plus.key.hideSoftKeybord`。
4. **harmony-api 公共层**：**API 型 UTS** 能力，业务统一 `import` `@/utils/harmony-api.js`，禁止业务页直引 `@/uni_modules/harmony-*`；`harmony-api` 内再封装 UTS。embed 型走 `<embed>` + `main.js` 注册，不经 harmony-api。仅 `#ifdef APP-HARMONY` 且无需 UTS 的少量逻辑可写在单页。
5. **条件编译**：无法直接替换的 `plus.` API 用 `#ifdef APP-HARMONY` / `#ifdef APP-PLUS` 隔离。**`APP-PLUS` 不匹配鸿蒙。**


```javascript
// 正确示例（deviceVibrate 来自 @/utils/harmony-api.js）
function _doVibrateShort() {
    // #ifdef APP-PLUS
    plus.device.vibrate(15);
    // #endif
    // #ifdef APP-HARMONY
    deviceVibrate(15);
    // #endif
}
```

## 适用场景

| 路径 | 说明 |
|------|------|
| **A. 重构过程中** | 可以由 `refactoring-project` 引入本 skill，这时页面业务与组件选型已在重构阶段确定；也可以直接引用本 skill，如未确定页面业务与组件选型可参考 `refactoring-project` |
| **B. 模块已做完** | 双端（`APP-PLUS`）已实现，直接 @ 本 skill 补鸿蒙；对标旧项目语义与当前双端代码，不重做产品设计 |

## 业务边界

- **管**：`uni.` / `#ifdef APP-HARMONY` / `harmony-api` / UTS / 权限；平台能力在业务上的等价表现（对齐旧项目、`plus.`、**已实现 Android/iOS**）。
- **不管**：高保（compat 阶段业务已确定，**不参考高保**）；列表用 z-paging 还是 scroll-view、图表组件、页面布局等实现选型。
- **冲突**：与旧项目或双端现实现不一致时，**以已实现 Android/iOS 为准**，完成后说明差异，由使用者决定是否回退或调整。

## harmony-configs 与 module.json5（禁止整文件乱覆盖）

`harmony-configs` 在运行/发行鸿蒙时会**原样覆盖**到 `unpackage/dist/.../app-harmony`。详细步骤以 **`harmony-configs/README.md`** 为准。

### 为何会报错

若 `entry/src/main/module.json5` 仅有 `requestPermissions`、缺少 `type: "entry"`、`abilities` 等，会报 **`Unable to obtain the module type`**。  
`requestPermissions.fragment.json5` **不能**单独当作 `module.json5` 使用。

### 正确流程（先完整工程，再合并权限）

1. 删除旧产物：`dist/build/app-harmony`（或整个 `dist/build`），必要时清 `unpackage/dist`。
2. HBuilderX **先「运行到鸿蒙」**，生成完整文件：  
   `unpackage/dist/dev/app-harmony/entry/src/main/module.json5`
3. 将该 **完整** `module.json5` 复制为 `harmony-configs/entry/src/main/module.json5`。
4. **`string.json` 合并**（勿整文件 blindly 覆盖）：以 dev 产物为底，并入本仓库 `harmony-configs/entry/src/main/resources/base/element/string.json` 中的 `permission_*_reason` 等项。
5. 在 `module.requestPermissions` 中**手工并入** `requestPermissions.fragment.json5` 条目（按 `name` 去重）。
6. 再「发行 → App-Harmony-本地打包」。uni/HBuilderX 升级后重复 2→5 同步。

### 本仓库相关文件

| 文件 | 用途 |
|------|------|
| `harmony-configs/README.md` | 权限配置主文档 |
| `requestPermissions.fragment.json5` | 仅权限片段，供合并 |
| `entry/.../string.json` | 相机/麦克风 reason 文案 |
| `harmony-device/utssdk/app-harmony/module.json5` | UTS 内 `VIBRATE`，勿重复写入主工程 |

### 权限说明（回复用户时须写清）

- 主工程常用：`INTERNET`、`GET_NETWORK_INFO`、`CAMERA`、`MICROPHONE`（需 `reason` + `usedScene`，与 `string.json` 一致）。
- `uni.chooseImage` 相册 Picker 一般**不需要** `READ_IMAGEVIDEO`（见 [鸿蒙 FAQ](https://uniapp.dcloud.net.cn/tutorial/harmony/runbuild.html#permission)）。
- 已有 UTS：`harmony-orientation`（屏幕方向）、`harmony-runtime`（重启、外链）等，改权限时勿与主工程重复声明。

## 项目已有兼容层（优先复用）

- `utils/harmony-api.JS`：外链、屏幕方向、震动、冷重启（鸿蒙走 UTS / 内页 webview）。
- 勿在鸿蒙假装实现无官方等价的能力（如 `plus.runtime.install` wgt 安装）。

## 一句话新建鸿蒙 UTS（脚手架）

当用户说 **「建一个 xxx 鸿蒙 UTS」「新建 harmony-xxx」「我想做一个某某能力的 UTS 插件」** 等，且 `uni.` / 条件编译无法满足时，**按本节顺序自动落盘**（先确认真要 UTS、权限、不改原业务）。

### 命名规范

**`uni_modules/harmony-<功能名>`**（kebab-case），`package.json` 的 `id` 与目录名一致；禁止 `imom-`/`tsib-` 前缀；embed 的 `tag` 为 `harmony-<功能名>-layout`；日志 `[harmony-<功能名>]`。用户只给中文能力名时，先提议英文名（如「蓝牙」→ `harmony-ble`）并确认。

### 落盘前先判断

按顺序过一遍，**任一步能过则不要新建 UTS**：

1. 官方 `uni.` 能否替代？
2. 是否仅单页、可 `#ifdef APP-HARMONY` 写几行？
3. **现有 UTS 插件或 `harmony-api` 是否已覆盖？**
4. 以上都不行且必须调鸿蒙原生 API → 再执行下方建立步骤；**禁止**为只用一次的能力单独建包。

### 插件类型（二选一）

| 类型 | 适用 | 参考插件 |
|------|------|----------|
| **A. API 型** | 导出函数，经 `harmony-api` 封装后供业务调用 | `harmony-device`、`harmony-runtime`、`harmony-orientation` |
| **B. embed 型** | 页内嵌原生 UI（相机预览等），模板 `<embed tag="...">` | `harmony-scan` |

### embed 型新建规则（必读）

仅当能力需要**在页面内渲染原生 UI**（相机预览、原生控件叠层等）且 `uni.` 无法满足时，才建 embed 型 UTS。**纯函数调用**（震动、重启、锁屏）一律走 **API 型 + `harmony-api`**，禁止误用 embed。

#### 何时选 embed

| 选 embed | 选 API 型 |
|----------|-----------|
| 需要 ArkUI / XComponent 等原生视图嵌在 Vue 页里 | 只调系统能力、无自定义原生 UI |
| 典型：扫码预览、地图纹理、复杂原生控件 | 典型：震动、外链、冷重启、锁方向 |

#### 四步生效链路（缺任一步 embed 会空白或找不到实现）

```text
① scan.ets 末尾 defineNativeEmbed('harmony-<功能名>-layout', { builder, nodeRenderType })
   → 向 uni-app 鸿蒙运行时注册「tag → ArkUI Builder」

② index.uts：import './scan.ets' + export ensureHarmonyXxxEmbed(): void {}
   → 模块加载时执行 defineNativeEmbed；空函数仅供 main.js 具名 import 触发编链

③ main.js（#ifdef APP-HARMONY）：
   import { ensureHarmonyXxxEmbed } from '@/uni_modules/harmony-<功能名>'
   ensureHarmonyXxxEmbed()
   → 仅侧链 import index.js 不够，必须具名 import UTS 导出，HBuilderX 才会编入原生工程

④ 业务页：<embed tag="harmony-<功能名>-layout" :options="..." @事件名 />
   → 运行时按 tag 调 Builder，把 options / 事件传入 ArkTS 组件
```

#### tag 三处必须完全一致

| 位置 | 示例（harmony-scan） |
|------|----------------------|
| `defineNativeEmbed('…')` 第一个参数 | `harmony-scan-layout` |
| 业务页 `<embed tag="…">` | `harmony-scan-layout` |
| 插件 `index.js` 头部注释契约 | `harmony-scan-layout` |

命名：`harmony-<功能名>-layout`（kebab-case），与插件目录 `harmony-<功能名>` 对应。

#### 关键 ArkTS / 运行时 API（写在 `scan.ets` 或同类 `.ets` 文件头注释里）

| 符号 | 含义 |
|------|------|
| `defineNativeEmbed`（`@dcloudio/uni-app-runtime`） | **注册函数**：把 ArkUI `@Builder` 绑定到 Vue `<embed>` 的 `tag` |
| `NativeEmbedBuilderOptions` | Vue `:options` 在原生侧的**基类**（含 `width`、`height`、`on` 事件 Map 等）；可 `extends` 加业务字段 |
| `NodeRenderType.RENDER_TYPE_TEXTURE` | 原生节点以**纹理**合成进页面；相机预览常用 |
| `@Builder function XxxLayoutBuilder(options)` | embed 挂载入口；运行时根据 tag 调用 |
| `options.on.get('scanresult')` | 对应 Vue `@scanresult`：**事件名小写、无 `on` 前缀** |

事件回传：ArkTS 内组装 `detail` 后调用 `options.on.get('事件名')`，Vue 侧用 `@事件名` 接收（如 `e.detail.text`）。

#### embed 型目录与职责

```text
uni_modules/harmony-<功能名>/
├── package.json
├── index.js                  # 注释写清 tag / 事件 / main.js 契约；export {} 或 re-export ensure 函数
└── utssdk/app-harmony/
    ├── index.uts             # import './xxx.ets' + export ensureHarmonyXxxEmbed()
    ├── xxx.ets               # defineNativeEmbed + @Component 实现 + @Builder
    └── config.json
```

- **`xxx.ets`**：文件头用中文注释写清「四步链路」与上述关键 import；核心路径（权限、生命周期、与 Android/iOS 对齐）须有中文注释。
- **`index.uts`**：注释说明「为何只 import + 空函数」。
- **不走 `harmony-api`**：embed 由业务页直接使用 `<embed>`，勿在 `harmony-api.JS` 再包一层。

#### embed 型禁止事项

- 禁止业务页 `import` UTS 函数代替 `<embed>`（除非仅为触发编链的 `main.js`）。
- 禁止 tag 与 `defineNativeEmbed` 不一致。
- 禁止为 embed 在 `harmony-api` 再封装（与 API 型区分）。
- 持续型能力（扫码）：识别成功后**勿轻易 `stop()` 拆相机**；`aboutToDisappear` 时 `release`；对齐 `plus.barcode` 语义见 `harmony-scan`。

#### 参考实现

以 **`uni_modules/harmony-scan`** 为范本：`scan.ets`（`defineNativeEmbed`）、`index.uts`（`ensureHarmonyScanEmbed`）、`main.js` 注册、`pages/mine/scan/code.vue`（`<embed>`）。新建 embed 插件时先对照该四文件再落盘。

### 建立步骤（Agent 按序执行）

**第 0 步：对齐需求**

- 对应旧项目 / `plus.` 的哪段能力？Android/iOS 语义是什么？
- 需要哪些鸿蒙权限？是否与主工程 `harmony-configs` 重复？（重复则只在一处声明）

**第 1 步：创建目录骨架**

```text
uni_modules/harmony-<功能名>/
├── package.json              # id 与目录名一致，dcloudext.type = uts
├── index.js                  # 侧链占位 export {}（embed 型可 export 具名函数触发编入）
└── utssdk/
    ├── interface.uts         # 可选：挂 uni-ext-api 时写类型契约
    └── app-harmony/
        ├── index.uts         # 主入口：export 函数或 import './xxx.ets'
        ├── config.json       # { "dependencies": {} }
        └── module.json5      # 可选：仅 UTS 独占权限（如 VIBRATE），参考 harmony-device
```

- **API 型**：逻辑写在 `utssdk/app-harmony/index.uts`，`export function xxx()`。
- **embed 型**：`scan.ets` 等 + `defineNativeEmbed('harmony-<功能名>-layout', ...)`；`index.uts` 仅 `import './scan.ets'` 并 `export function ensureHarmonyXxxEmbed(): void {}`。**完整契约见上文「embed 型新建规则」。**

**第 2 步：编写 `package.json`**

- `id`、`displayName`、`description` 写清对应 `plus.` / 业务能力。
- `dcloudext.type`: `"uts"`；`declaration.permissions` 写明权限或「无」。
- `engines.HBuilderX` 与仓库现有插件对齐（如 `^4.24`）。

**第 3 步：编写 `index.js`**

- 注释说明：侧链占位；API 型业务请走 `harmony-api`，勿从本文件 import API。
- API 型：`export {}`。
- embed 型：导出 `ensureHarmonyXxxEmbed` 供 `main.js` 具名 import。

**第 4 步：编写 UTS / ArkTS**

- 核心路径加**中文注释**（权限、生命周期、与 Android/iOS 对齐点）。
- `console` / `hilog` 使用 `[harmony-<功能名>]` 前缀。
- 持续型能力（如扫码）：识别成功后**勿轻易 `stop()` 拆相机**；离页时 `release`；对齐 `plus.barcode` 语义见 `harmony-scan`。

**第 5 步：接入工程**

| 接入点 | API 型 | embed 型 |
|--------|--------|----------|
| `main.js` | `#ifdef APP-HARMONY` 侧链 `import '@/uni_modules/harmony-<功能名>/index.js'` | 具名 `import { ensureHarmonyXxxEmbed } from '@/uni_modules/harmony-<功能名>'` 并调用 |
| `utils/harmony-api.JS` | 封装 UTS 并 export，供业务统一 import | 不需要，页面直用 `<embed>` |
| 业务页 | 经 `harmony-api` 调用封装后的 API | `<embed tag="harmony-<功能名>-layout" :options="..." @事件>` |

**第 6 步：权限与 harmony-configs**

- UTS 独占权限 → `utssdk/app-harmony/module.json5`（参考 `harmony-device`）。
- 主工程权限 → 按 `harmony-configs/README.md` 六步合并，**禁止**用 fragment 覆盖完整 `module.json5`。
- 完成后**告知用户**：权限名、reason、与 iOS/Android 是否一致。

**第 7 步：验证与交付说明**

- 清 `unpackage/dist` 后 HBuilderX「运行到鸿蒙」真机测。
- 交付时列出：新建路径、import 方式、是否改 `main.js` / `harmony-api`、权限、已知与双端差异。

### 仓库内可参考插件

| 插件 | 类型 | 要点 |
|------|------|------|
| `harmony-device` | API | `module.json5` 声明 VIBRATE；经 `harmony-api` 暴露 `deviceVibrate` |
| `harmony-runtime` | API | 冷重启、应用市场、外链 |
| `harmony-orientation` | API + `interface.uts` | 屏幕方向；可选 uni-ext-api |
| `harmony-scan` | embed | `defineNativeEmbed`、相机权限、持续扫码不重建 embed |

### 用户一句话示例 → Agent 动作

| 用户说 | Agent 做 |
|--------|----------|
| 「建一个鸿蒙 NFC 的 UTS」 | 确认无 `uni.` 替代 → 定名 `harmony-nfc` → 走建立步骤 → 说明 NFC 权限 |
| 「新建 harmony-clipboard」 | 直接脚手架 → 实现剪贴板 API → 接入 `harmony-api`（若多处用） |
| 「扫码那种 embed 组件」 | 定名 `harmony-xxx` → 走 **embed 型新建规则** → 对照 `harmony-scan` 四文件落盘 |
