# CustomScopeTrigger 生产范围触发器

统一展示产线或生产范围的当前值、占位状态与下拉箭头。

## 适用场景

- 导航栏右侧的产线入口
- 表单中的生产范围字段
- 深色驾驶舱头部的反色入口

## 注册方式

easycom 自动注册，业务页面无需 import：

```vue
<custom-scope-trigger
  :text="currentLineName"
  :placeholder="$t('common.selectProductionLine')"
  @click="showPicker = true"
/>
```

## Props

| 参数        | 类型    | 默认值      | 说明                   |
| ----------- | ------- | ----------- | ---------------------- |
| text        | String  | `''`        | 当前值                 |
| placeholder | String  | `''`        | 未选择时文案           |
| variant     | String  | `'nav'`     | `nav` 或 `field`       |
| tone        | String  | `'default'` | `default` 或 `inverse` |
| disabled    | Boolean | `false`     | 是否禁用               |

## Events

| 事件  | 说明                 |
| ----- | -------------------- |
| click | 点击可用触发器时触发 |

## 参考实现

- 驾驶舱：`pages/cockpit/components/cockpit-page-header.vue`
- 能源导航栏：`pages/energy/energy-overview.vue`
- 生产树形范围：`pages/production/shift-handover.vue`
- 表单字段：`pages/production/manufacturing-log-create.vue`
