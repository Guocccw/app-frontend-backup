# CustomSelectorPopup 列表选择弹层

居中/底部升起的**选项列表弹层**：标题、可选搜索框、滚动列表、触底事件、底部操作区。

## 适用场景

- 单选/多选列表（隐患、设备、产线、人员等）
- 需要关键字过滤的下拉选择
- 列表需 `@scrolltolower` 加载更多

## 注册方式

easycom 自动注册：

```vue
<custom-selector-popup
  v-model:show="showPicker"
  v-model:keyword="keyword"
  title="请选择"
  searchable
  @search="onSearch"
>
  <!-- 列表项 -->
</custom-selector-popup>
```

## 基本用法

```vue
<template>
  <custom-selector-popup
    v-model:show="showEquipmentPicker"
    v-model:keyword="equipmentKeyword"
    :title="t('system.abnormalCreateSelectEquipment')"
    searchable
    @search="loadEquipments"
    @scrolltolower="loadMore"
  >
    <view
      v-for="item in equipments"
      :key="item.id"
      class="selector-item"
      @tap="onSelect(item)"
    >
      {{ item.name }}
    </view>
  </custom-selector-popup>
</template>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| show | 是否显示，支持 `v-model:show` | `Boolean` | `false` |
| title | 标题 | `String` | `''` |
| searchable | 是否显示搜索框 | `Boolean` | `false` |
| searchPlaceholder | 搜索占位符 | `String` | `'请输入关键字'` |
| keyword | 搜索关键字，支持 `v-model:keyword` | `String` | `''` |
| contentFit | 面板高度是否随内容收缩 | `Boolean` | `false` |
| lowerThreshold | 距底触发 `scrolltolower` 的距离（px） | `Number` | `80` |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| update:show | 显示状态变更 | `boolean` |
| update:keyword | 搜索词变更 | `string` |
| close | 关闭时 | — |
| search | 键盘确认搜索 | — |
| scrolltolower | 列表滚动到底 | — |

## Slots

| 插槽名 | 说明 |
|--------|------|
| default | 列表项内容 |
| head-left | 标题栏左侧 |
| search-extra | 搜索框右侧扩展 |
| prefix | 搜索框与列表之间 |
| footer | 底部按钮区 |

## 注意事项

1. 搜索建议配合防抖（项目规范要求），在父组件 `@input` / `@search` 中处理
2. `searchPlaceholder`、列表项文案应 i18n
3. 点击遮罩关闭；面板内 `@tap.stop` 防止冒泡

## 参考实现

- `pages/production/abnormal-report-create.vue`
- `pages/maintenance/components/MaintenanceItemSelectorPopup.vue`
