# CustomScopePicker 生产范围选择器

统一处理平铺产线和组织/区域/设备树的底部选择交互，业务接口与刷新逻辑仍由页面负责。

## 适用场景

- 平铺产线单选
- 组织、产线、工艺段层级选择
- 组织、区域、设备范围选择
- 需要暂存选择并确认后生效的查询条件

## 注册方式

easycom 自动注册，业务页面无需 import：

```vue
<custom-scope-picker
  v-model:show="showPicker"
  :title="$t('common.selectProductionScope')"
  :options="scopeOptions"
  :selected-id="selectedId"
  @confirm="onScopeConfirm"
/>
```

## 节点结构

```js
{
  id: String,
  name: String,
  type: String,
  description: String,
  selectable: Boolean,
  disabled: Boolean,
  root: Boolean,
  children: Array,
  raw: Object
}
```

## Props

| 参数              | 类型            | 默认值   | 说明                          |
| ----------------- | --------------- | -------- | ----------------------------- |
| show              | Boolean         | `false`  | 是否显示，支持 `v-model:show` |
| title             | String          | `''`     | 弹层标题                      |
| options           | Array           | `[]`     | 标准节点列表                  |
| selectedId        | String / Number | `''`     | 当前选中 ID                   |
| loading           | Boolean         | `false`  | 加载态                        |
| errorText         | String          | `''`     | 加载失败文案                  |
| emptyText         | String          | `''`     | 空态文案                      |
| searchMode        | String          | `'auto'` | `auto`、`always` 或 `never`   |
| searchPlaceholder | String          | `''`     | 搜索占位文案                  |

`auto` 模式下，树形数据始终显示搜索；平铺可选项达到 8 条时显示。

## Events

| 事件        | 参数             | 说明                               |
| ----------- | ---------------- | ---------------------------------- |
| update:show | Boolean          | 显示状态变化                       |
| confirm     | `{ node, path }` | 确认新节点时触发；确认原节点不触发 |
| retry       | —                | 点击重试                           |
| close       | —                | 取消或遮罩关闭                     |

## 注意事项

1. 组件不调用业务 API，不保存跨页面状态。
2. 业务页面必须按稳定 ID 处理确认结果，禁止再按名称反查。
3. 树节点能否选择由 `selectable` 明确控制。
4. 标题、搜索、空态和错误文案使用 i18n。

## 参考实现

- 平铺 Mock：`pages/cockpit/cockpit.vue`
- 平铺接口：`pages/energy/energy-overview.vue`
- 平铺生产区域：`pages/energy/energy-class.vue`
- 模板产线：`pages/energy/energy-compare.vue`
- 组织/区域/设备树：`pages/energy/energy-electricity-analysis.vue`
- 叶子工艺段：`pages/production/shift-handover.vue`
