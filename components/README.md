# 通用组件（components/）

本目录存放**与具体业务弱绑定、可跨模块复用**的通用组件，遵循 `.cursor/rules/05-components-scope.mdc`。

当前共 **17** 个组件目录（含 1 个遗留未接入、1 个仅内部使用）。业务专属组件放在 `pages/<模块>/components/`，由页面**显式 import**，不放入本目录。

## easycom 与 import

`pages.json` 已配置：

```json
"^custom-(.*)": "@/components/custom-$1/custom-$1.vue"
```

| 注册方式 | 组件 |
|----------|------|
| **easycom**（模板直接写标签） | `custom-nav-bar`、`custom-page-wrapper`、`custom-bottom-popup`、`custom-selector-popup`、`custom-scope-trigger`、`custom-scope-picker`、`custom-global-modal`、`custom-app-tab-bar`、`custom-voice-input-popup` |
| **须显式 import** | `common/date-picker`、`app-echart`、`app-page-shell`、`float-image`、`equipment-select-list`、`org-account-picker` |
| **勿在业务页 import** | `dev-status-bar-mock`（由 `custom-nav-bar` 内部挂载） |

`custom-global-modal` 虽可走 easycom，但已在 `App.vue` 全局挂载一次；业务侧通过 `utils/modal.js` 调用，无需再引入组件。

## 组件索引

| 组件 | 文档 | 职责摘要 | 接入情况 |
|------|------|----------|----------|
| app-echart | [app-echart/README.md](./app-echart/README.md) | ECharts 统一渲染入口（renderjs） | 能源、点检、统计等 |
| app-page-shell | [app-page-shell/README.md](./app-page-shell/README.md) | 标准页面壳：渐变顶栏 + 导航 + 内容区 | 能源、保养模块 |
| custom-nav-bar | [custom-nav-bar/README.md](./custom-nav-bar/README.md) | 自定义顶栏（状态栏/胶囊/返回/插槽） | 全项目主力导航 |
| custom-page-wrapper | [custom-page-wrapper/README.md](./custom-page-wrapper/README.md) | 全功能页面包裹（滚动/刷新/空态等） | 暂无业务引用 |
| custom-bottom-popup | [custom-bottom-popup/README.md](./custom-bottom-popup/README.md) | 底部弹出层（基于 u-popup） | 告警、保养、能源等 |
| custom-voice-input-popup | [custom-voice-input-popup/README.md](./custom-voice-input-popup/README.md) | 语音录入弹窗（文字 + 录音 + 试听） | 隐患登记、巡检任务、维修 |
| custom-selector-popup | [custom-selector-popup/README.md](./custom-selector-popup/README.md) | 列表选择弹层（可搜索、触底） | 生产、保养等 |
| custom-scope-trigger | [custom-scope-trigger/README.md](./custom-scope-trigger/README.md) | 产线与生产范围统一入口 | 驾驶舱、能源、生产 |
| custom-scope-picker | [custom-scope-picker/README.md](./custom-scope-picker/README.md) | 平铺与树形生产范围选择 | 驾驶舱、能源、生产 |
| custom-global-modal | [custom-global-modal/README.md](./custom-global-modal/README.md) | 全局确认/信息弹窗 UI | `App.vue` + `modal.js` |
| common/date-picker | [common/date-picker/README.md](./common/date-picker/README.md) | 单日期、统计粒度、日期范围、日期时间统一入口 | 能源、统计、生产、巡检、维修等 |
| float-image | [float-image/README.md](./float-image/README.md) | 可拖动悬浮入口图 | 能源模块 |
| equipment-select-list | [equipment-select-list/README.md](./equipment-select-list/README.md) | 设备选择列表（搜索 + z-paging 分页） | 安环选择设备页 |
| org-account-picker | [org-account-picker/README.md](./org-account-picker/README.md) | 组织人员选择（部门侧栏 + 搜索 + 单/多选） | 维修、隐患管理等 |
| dev-status-bar-mock | [dev-status-bar-mock/README.md](./dev-status-bar-mock/README.md) | H5 开发态状态栏示意 | 仅 `custom-nav-bar` 内部 |
| custom-app-tab-bar | [custom-app-tab-bar/README.md](./custom-app-tab-bar/README.md) | 自定义 TabBar | **遗留，未接入** |

## 选用建议

| 场景 | 推荐 |
|------|------|
| 能源/保养风格业务页（渐变顶栏） | `app-page-shell` |
| 白底页 + 仅顶栏 | `custom-nav-bar` |
| 底部列表/表单弹层 | `custom-bottom-popup` |
| 语音录入（文字描述 + 录音试听） | `custom-voice-input-popup` |
| 带搜索的选项列表弹层 | `custom-selector-popup` |
| 产线或生产范围选择 | `custom-scope-trigger` + `custom-scope-picker` |
| 全屏设备选择（编码/名称 + 区域 + 分页） | `equipment-select-list` |
| 按组织/部门选人员（维修人、负责人等） | `org-account-picker` |
| 单日期、统计周期、日期范围或日期时间 | `common/date-picker`（必须从公共入口显式导入） |
| 删除/操作二次确认 | `showConfirmModal` / `showInfoModal`（见 [custom-global-modal](./custom-global-modal/README.md)） |
| 图表 | `app-echart`（见 `.cursor/skills/app-echart/SKILL.md`） |
| 列表分页 | `z-paging`（见 `.cursor/skills/z-paging/SKILL.md`） |
| 简单页面包裹（导航+滚动+空态一体） | `custom-page-wrapper`（存量能力，新页优先 `app-page-shell` + `z-paging`） |

## 新增公共组件

入库后按 `.cursor/skills/component-onboard-migrate/SKILL.md` 执行：

1. 补全 `components/<name>/README.md`
2. 更新本索引与 import 表
3. 扫描 `pages/**` 候选替换点，经确认后迁移并回写「参考实现」

组件边界与 easycom 约定见 `.cursor/skills/uniapp-components/SKILL.md`。

## 相关文档

- 全局弹窗 API：[docs/custom-modal-usage.md](../docs/custom-modal-usage.md)
- 样式 token：根目录 `uni.scss`、`.cursor/rules/09-uni-scss-tokens.mdc`
