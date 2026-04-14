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

## 操作清单（新增一条文案）

1. 判断业务域：设备 / 能源 / 安环 / 质量 / 菜单 / 系统壳层 / 是否真·通用。
2. 打开 **`zh-CN` 与 `en-US`** 目录中**同一** `xxx.json`。
3. 使用同一子 key 路径写入字符串（如 `device.list.title` 作为嵌套对象路径，对应 `$t('device.list.title')`）。
4. **双语一次补全**，避免只改 `zh-CN`。
5. 若 `index.js` 尚未合并 `modules`，在 MR 中说明依赖后续合并任务；过渡期可临时写根级 JSON（不推荐长期混用）。

## `common` 快速判别

- **可放**：确认、取消、加载中、暂无数据、必填、格式错误等**无业务主语**的短句。
- **不可放**：带「设备/能耗/隐患/质检」等实体或流程词的句子 → 对应 `device` / `energy` / `ehs` / `quality` 等。
- **犹豫**：归业务模块或拉产品/负责人确认后再写。

## 后续：`locale/index.js` 深度合并（实施阶段参考）

在保持 `createI18n` 与默认导出不变的前提下，将各语言下 7 个模块 JSON 合并为**一层命名空间**，再与根级遗留 JSON 合并（根级键勿与模块顶层名冲突：`common`、`menu` 等保留给模块）。

伪代码示例（**非当前仓库必跑代码**，仅示意）：

```javascript
import zhCNCommon from './modules/zh-CN/common.json';
import zhCNMenu from './modules/zh-CN/menu.json';
// ... 其余模块
import zhCNLegacy from './zh-CN.json';

const zhCNMessages = {
  ...zhCNLegacy,
  common: zhCNCommon,
  menu: zhCNMenu,
  // device, energy, ehs, quality, system 同理
};

const messages = {
  'zh-CN': zhCNMessages,
  'en-US': { /* 同理 */ },
};
```

合并顺序建议：**先展开 legacy 再覆盖模块命名空间**，或**先模块后 legacy** 且保证 legacy 不再使用 `common` 等保留顶层 key；具体以迁键方案为准。

## 验收自检

- 能否说出该条 `$t` 的完整 key（含模块前缀）？
- **`zh-CN` 与 `en-US` 是否都已改**？
- `common` 是否未混入业务专有名词？
