---
name: locale-i18n-modules
description: IMOM 国际化规范：key 命名（严格两级、禁止哈希）、$t 调用方式统一（useI18n + 全局注入）、14 模块归属判别、common 复用优先、双语同步。在新增翻译键、评审文案、review i18n 代码时使用。
---

# Locale I18n Modules（IMOM）

## 与 `uniapp-i18n` 技能的分工

| 主题 | 使用本技能 | 使用 `uniapp-i18n` |
|------|------------|-------------------|
| key 命名规范、模块归属、common 判别 | 是 | 否 |
| `$t` 调用方式、禁止写法 | 是 | 否 |
| `main.js` 安装、`uni` 语言 API 基础 | 可对照 | 是 |

硬约束以 Cursor 规则 **`08-i18n-locale-modules.mdc`** 为准。

## 目录速查（14 模块 × 2 语言）

```text
locale/modules/zh-CN/               locale/modules/en-US/
├── common.json         (通用)       ├── common.json
├── menu.json           (菜单)       ├── menu.json
├── device.json         (设备)       ├── device.json
├── energy.json         (能源)       ├── energy.json
├── ehs.json            (安环)       ├── ehs.json
├── quality.json        (质量)       ├── quality.json
├── system.json         (系统壳层)   ├── system.json
├── inspectionTask.json (巡检)       ├── inspectionTask.json
├── repair.json         (维修)       ├── repair.json
├── cockpit.json        (驾驶舱)     ├── cockpit.json
├── statAnalysis.json   (统计)       ├── statAnalysis.json
├── onlineCourse.json   (网课)       ├── onlineCourse.json
├── learningCenter.json (学习中心)   ├── learningCenter.json
├── gradingTask.json    (阅卷)       ├── gradingTask.json
└── trainingRecords.json(培训档案)   └── trainingRecords.json
```

## Key 命名规范

```
模块名.camelCase语义名     （严格两级，一个点）
```

| 正确 | 错误 | 原因 |
|------|------|------|
| `device.alarmTitle` | `device.alarm.deviceAlarmDeviceAlarm.8ddbb5` | 禁止哈希后缀 |
| `common.confirm` | `device.alarm.deviceAlarm.confirm` | 禁止三级 |
| `energy.peakValleyTotalCost` | `energy.pvTC` | 语义名应可读 |
| `common.reset` | `device.reset` + `repair.reset` | 通用文案应复用 common |

## `$t` 调用方式

### 模板中（全局注入，无需 import）

```vue
<text>{{ $t('device.alarmTitle') }}</text>
<custom-nav-bar :title="$t('common.confirm')" />
```

### script 中（.vue 文件，统一 useI18n）

```vue
<script setup>
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

const label = t('device.alarmTitle');
</script>
```

### 纯工具函数（.js 文件，不在 setup 中调用）

```js
import { $t } from '@/locale';
export const formatStatus = (s) => $t(`common.${s}`);
```

### 禁止写法

```js
// 禁止：重命名
const { t: $t } = useI18n();

// 禁止：在 .vue 文件中 import $t
import { $t } from '@/locale';  // ← .vue 中不允许
```

## `common` 快速判别

**放入 common 的 key（示例）：**

| 类别 | key |
|------|-----|
| 动作词 | `common.confirm` `common.cancel` `common.submit` `common.save` `common.delete` `common.reset` `common.search` |
| 状态 | `common.loading` `common.loadingMore` `common.noData` `common.noMore` `common.completed` `common.processed` `common.processing` |
| 结果 | `common.saveSuccess` `common.saveFail` `common.submitSuccess` `common.submitFail` `common.deleteSuccess` `common.loadFailed` |
| 描述 | `common.notFilled` `common.unknown` `common.normal` `common.abnormal` `common.pleaseSelect` `common.orgMissing` `common.tip` |

**判别原则**：同一中文值在 2+ 模块出现 → 必须放 `common.*`。

## 操作清单（新增一条文案）

1. **判断归属**：通用 → `common`；否则按业务域选模块（device / energy / ehs / repair / ...）。
2. **拟定 key**：`模块名.camelCase语义名`，两级，禁止哈希。
3. **双语同步**：在 `zh-CN` 与 `en-US` 的同一 JSON 文件中同时添加。
4. **检查复用**：该中文值是否已存在于 `common.json`？若是，直接复用，不新增模块级 key。
5. **调用方式**：模板用 `$t('key')`，script 用 `const { t } = useI18n()` + `t('key')`。

## 验收自检

- [ ] key 是严格两级（`module.camelCase`）？
- [ ] 无哈希后缀？
- [ ] zh-CN 与 en-US 都已同步？
- [ ] 通用文案已复用 `common.*` 而非重复定义？
- [ ] .vue 文件中 script 使用 `useI18n()` 而非 `import { $t }`？
- [ ] 无 `const { t: $t }` 写法？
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
