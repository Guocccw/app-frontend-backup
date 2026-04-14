---
name: locale-i18n-modules
description: IMOM 国际化分模块：locale/modules 下按语言与业务域拆分 JSON、$t 键前缀、common 与 system/menu/device 等归属判别。在新增/迁移翻译键、拆分语言包、评审文案落盘模块时使用。
---

# Locale I18n Modules（IMOM）

## 与 `uniapp-i18n` 技能的分工

| 主题 | 使用本技能 | 使用 `uniapp-i18n` |
|------|------------|-------------------|
| 选哪个模块文件、`common` 是否可放 | 是 | 否 |
| `locale/modules/<语言>/*.json` 路径与键前缀 | 是 | 否 |
| `main.js` 安装、`$t` 模板/脚本写法、`uni.setLocale` | 可对照 | 是 |
| 根级 `locale/*.json`、vue-i18n 基础 | 过渡期说明在本技能 | 是 |

硬约束以 Cursor 规则 **`08-i18n-locale-modules.mdc`** 为准。

## 目录速查（仅 zh-CN、en-US）

```text
locale/modules/zh-CN/common.json
locale/modules/zh-CN/menu.json
locale/modules/zh-CN/device.json
locale/modules/zh-CN/energy.json
locale/modules/zh-CN/ehs.json
locale/modules/zh-CN/quality.json
locale/modules/zh-CN/system.json
locale/modules/en-US/（同上 7 个文件）
```

- **文件名（无 `.json`）= `$t` 第一层前缀**：`common.json` → `common.xxx`。
- **system**：登录、首页、我的、消息、服务器设置等壳层与全局导航类文案。
- **ehs**：安环业务；若团队改用 `anhuan.json`，则前缀为 `anhuan.*`，须 **zh-CN / en-US** 同步改名。

## 当前键形态（重要）

- `common.json`：使用 `common.xxx`。
- `system.json`：统一使用 **`system.xxx` 单层键**（示例：`system.loginPleaseEnterAccount`、`system.todoTabsPending`、`system.serviceConfigTestSuccess`）。
- `system.json` 内禁止新增 `system.a.b` 这类多层级 key。

## 操作清单（新增一条文案）

1. 判断业务域：设备 / 能源 / 安环 / 质量 / 菜单 / 系统壳层 / 是否真·通用。
2. 打开 **`zh-CN` 与 `en-US`** 目录中**同一** `xxx.json`。
3. 按模块约定写 key：`common` 用 `common.xxx`；`system` 用 `system.xxx`（单层）。
4. **双语一次补全**，避免只改 `zh-CN`。
5. `locale/index.js` 当前不做 legacy 映射；新增 key 后页面应直接使用新 key，不依赖旧 key 兼容。

## `common` 快速判别

- **可放**：确认、取消、加载中、暂无数据、必填、格式错误等**无业务主语**的短句。
- **不可放**：带「设备/能耗/隐患/质检」等实体或流程词的句子 → 对应 `device` / `energy` / `ehs` / `quality` 等。
- **犹豫**：归业务模块或拉产品/负责人确认后再写。

## `locale/index.js` 现状

- 现状是直接合并 `locale/modules/zh-CN/*.json` 与 `locale/modules/en-US/*.json`。
- 不再维护“旧 key -> 新 key”的兼容映射层；调用方必须使用现行 key。

## 验收自检

- 能否说出该条 `$t` 的完整 key（含模块前缀）？
- **`zh-CN` 与 `en-US` 是否都已改**？
- `common` 是否未混入业务专有名词？
