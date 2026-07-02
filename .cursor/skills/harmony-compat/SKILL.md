---
name: harmony-compat-skill
description: 用于 uniapp 项目在鸿蒙平台的兼容性改造。当需要适配鸿蒙、处理 plus API 兼容性或编写 UTS 插件时，应使用此技能。须与项目 Rule harmony-compat 配套。核心原则：优先条件编译ifdef APP-HARMONY命中鸿蒙后直接兼容鸿蒙，如使用uni. API替代，无可替代的uni. API再考虑 UTS 插件等方案
---

# uniapp 鸿蒙平台兼容性 Skill

> **须同时遵守项目 Rule：`harmony-compat`（`.cursor/rules/harmony-compat.mdc`）。**

## 核心改造策略（按优先级排序）

1. **官方可靠**：以 [uni-app 鸿蒙专题]及华为官方文档为准；可参考网上相关社区等文档。非官方方案须向用户说明来源。
2. **满足业务，尽量少改动**：不改变原本业务，兼容需对齐安卓/iOS 语义。例：`plus.runtime.restart` 为冷重启；`uni.exit` 不能替代 restart；鸿蒙冷重启用 **`ApplicationContext.restartApp(want)`**（API 12+），勿仅用 `terminateSelf`。原业务改动、行为不一致须说明。
3. **直接替换**：优先 `uni.` API搭配条件编译直接替换。例：鸿蒙用 `uni.hideKeyboard` 替代 `plus.key.hideSoftKeybord`。
4. **plusCompat 何时用**：多处复用或必须 UTS（震动、屏幕方向、冷重启、外链）→ `harmony-api` / `uni_modules`；
    单页且已有惯例 → 写在页面，勿为统一强行抽公共层。
5. **条件编译**：无法直接替换的 `plus.` API 用 `#ifdef APP-HARMONY` / `#ifdef APP-PLUS` 隔离。**`APP-PLUS` 不匹配鸿蒙。**


```javascript
// 正确示例
function _doVibrateShort() {
    // #ifdef APP-PLUS
    plus.device.vibrate(15);
    // #endif
    // #ifdef APP-HARMONY
    deviceVibrate(15);
    // #endif
}
```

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
| `tsib-harmony-device/utssdk/app-harmony/module.json5` | UTS 内 `VIBRATE`，勿重复写入主工程 |

### 权限说明（回复用户时须写清）

- 主工程常用：`INTERNET`、`GET_NETWORK_INFO`、`CAMERA`、`MICROPHONE`（需 `reason` + `usedScene`，与 `string.json` 一致）。
- `uni.chooseImage` 相册 Picker 一般**不需要** `READ_IMAGEVIDEO`（见 [鸿蒙 FAQ](https://uniapp.dcloud.net.cn/tutorial/harmony/runbuild.html#permission)）。
- 已有 UTS：`tsib-harmony-orientation`（屏幕方向）、`tsib-harmony-runtime`（重启、外链）等，改权限时勿与主工程重复声明。

## 项目已有兼容层（优先复用）

- `src/utils/harmony-api.js`：外链、屏幕方向、震动、冷重启（鸿蒙走 UTS / 内页 webview）。
- 勿在鸿蒙假装实现无官方等价的能力（如 `plus.runtime.install` wgt 安装）。

## 新建 UTS 插件 checklist（仅 `uni.` / 条件编译无法满足时）

1. **先确认是否真要 UTS**（按顺序过一遍，任一步能过则不做 UTS）：
   - 官方 `uni.` 能否直接替代该 `plus.` 能力？
   - 能否只在业务页 `#ifdef APP-HARMONY` 写几行，且仅这一处用到？
   - 能否扩 **`harmony-api.js`** 或已有插件（`tsib-harmony-orientation` 屏幕方向 / `runtime` 重启·外链 / `device` 震动）？
   - 以上都不行、且必须调鸿蒙原生 API → 再考虑新建 `uni_modules`；**禁止**为只用一次的能力单独建包。
2. **目录**：`src/uni_modules/<id>/` → `utssdk/app-harmony/index.uts` + `config.json`；需系统权限时加 `utssdk/app-harmony/module.json5`，**勿与主工程 `harmony-configs` 重复声明同一权限**。
3. **导出**：UTS 内 `export`；根目录 `index.js` 可 `{}` 占位；`main.js` 在 `#ifdef APP-HARMONY` 侧链 `import '@/uni_modules/<id>/index.js'`，防摇树删掉插件。
4. **业务接入**：多处调用 → `plusCompat.js` 包一层 + `#ifdef APP-HARMONY`；单页且已有惯例可页面直引 UTS。
5. **验证**：HBuilderX「运行到鸿蒙」真机测；若动主工程权限，按上文 **harmony-configs 6 步**合并，禁止用 fragment 覆盖完整 `module.json5`。
6. **告知用户**：说明新增权限名、`reason` 文案、与 iOS/Android 行为是否一致；做不到兼容时须明确降级（见 Rule「不可兼容的 API」「敏感权限」两条）。
