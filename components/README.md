# 通用组件（components/）

本目录存放**与具体业务弱绑定、可跨模块复用**的通用组件，遵循 `05-components-scope.mdc`。

## easycom 注册

`pages.json` 中已配置：

```json
"^custom-(.*)": "@/components/custom-$1/custom-$1.vue"
```

因此 `custom-nav-bar`、`custom-bottom-popup` 等可在模板中**直接写标签**，无需手写 import。

以下组件**不在**上述规则内，需**显式 import**：

| 组件 | 路径 |
|------|------|
| app-echart | `@/components/app-echart/app-echart.vue` |
| app-page-shell | `@/components/app-page-shell/app-page-shell.vue` |
| float-image | `@/components/float-image/float-image.vue` |
| equipment-select-list | `@/components/equipment-select-list/equipment-select-list.vue` |

## 组件索引

| 组件 | 文档 | 职责摘要 |
|------|------|----------|
| app-echart | [app-echart/README.md](./app-echart/README.md) | ECharts 统一渲染入口（renderjs） |
| app-page-shell | [app-page-shell/README.md](./app-page-shell/README.md) | 标准页面壳：渐变顶栏 + 导航 + 内容区 |
| custom-nav-bar | [custom-nav-bar/README.md](./custom-nav-bar/README.md) | 自定义顶栏（状态栏/胶囊/返回/插槽） |
| custom-page-wrapper | [custom-page-wrapper/README.md](./custom-page-wrapper/README.md) | 全功能页面包裹（滚动/刷新/空态等） |
| custom-bottom-popup | [custom-bottom-popup/README.md](./custom-bottom-popup/README.md) | 底部弹出层 |
| custom-selector-popup | [custom-selector-popup/README.md](./custom-selector-popup/README.md) | 列表选择弹层（可搜索） |
| custom-global-modal | [custom-global-modal/README.md](./custom-global-modal/README.md) | 全局确认/信息弹窗 UI |
| custom-date-single-picker | [custom-date-single-picker/README.md](./custom-date-single-picker/README.md) | 单日期/按年/按月选择 |
| custom-date-range-picker | [custom-date-range-picker/README.md](./custom-date-range-picker/README.md) | 日期范围选择 |
| float-image | [float-image/README.md](./float-image/README.md) | 可拖动悬浮入口图 |
| equipment-select-list | [equipment-select-list/README.md](./equipment-select-list/README.md) | 设备选择列表（搜索 + 分页） |
| dev-status-bar-mock | [dev-status-bar-mock/README.md](./dev-status-bar-mock/README.md) | H5 开发态状态栏示意（内部） |
| custom-app-tab-bar | [custom-app-tab-bar/README.md](./custom-app-tab-bar/README.md) | 自定义 TabBar（未接入，遗留） |
| custom-confirm | [custom-confirm/README.md](./custom-confirm/README.md) | 局部确认框（已废弃，遗留） |

## 选用建议

| 场景 | 推荐 |
|------|------|
| 能源/保养风格业务页 | `app-page-shell` |
| 仅需顶栏 + 自由布局 | `custom-nav-bar` |
| 底部列表/表单弹层 | `custom-bottom-popup` |
| 带搜索的选项列表 | `custom-selector-popup` |
| 删除/操作二次确认 | `showConfirmModal`（见 custom-global-modal） |
| 图表 | `app-echart` |
| 选择设备列表 | `equipment-select-list` |
| 列表分页 | `z-paging`（见 `.cursor/skills/z-paging/SKILL.md`） |

## 业务组件

业务专属组件放在 `pages/<模块>/components/`，由页面**显式 import**，不放入本目录。详见 `05-components-scope.mdc` 与 `.cursor/skills/uniapp-components/SKILL.md`。
