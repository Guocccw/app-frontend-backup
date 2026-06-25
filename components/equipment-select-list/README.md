# EquipmentSelectList 设备选择列表

按设计稿实现的**设备选择列表**：搜索框 + 分页列表（编码/名称 + 区域），选中项编码与名称高亮为主题蓝。

## 适用场景

- 选择设备全屏页（维修、安环、生产等模块）
- 嵌入自定义页面布局，仅负责搜索与列表区域

## 注册方式

**须显式 import**：

```js
import EquipmentSelectList from '@/components/equipment-select-list/equipment-select-list.vue';
```

## 基本用法

```vue
<template>
  <view class="page">
    <custom-nav-bar :title="$t('device.selectEquipmentTitle')" :show-back="true" bg-color="#ffffff" :blur="false" />
    <equipment-select-list
      ref="listRef"
      v-model:keyword="keyword"
      :selected-id="selectedId"
      @query="queryList"
      @select="onSelectItem"
    />
  </view>
</template>

<script setup>
import { nextTick, ref } from 'vue';
import EquipmentSelectList from '@/components/equipment-select-list/equipment-select-list.vue';

const listRef = ref(null);
const keyword = ref('');
const selectedId = ref('');

const queryList = async (pageNo, pageSize) => {
  try {
    const rows = await fetchEquipments({ pageNo, pageSize, keyword: keyword.value });
    listRef.value.complete(rows);
  } catch (e) {
    listRef.value.complete(false);
  }
};

const onSelectItem = item => {
  // 回写表单或 storage 后 navigateBack
};

onLoad(async () => {
  await nextTick();
  listRef.value.reload();
});
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: #ffffff;
}
</style>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| selectedId | 当前选中设备 id | `String` | `''` |
| keyword | 搜索关键字，支持 `v-model:keyword` | `String` | `''` |
| searchPlaceholder | 搜索占位符 | `String` | `$t('device.equipmentSelectSearchPlaceholder')` |
| areaLabel | 区域行左侧标签 | `String` | `$t('device.equipmentAreaLabel')` |
| emptyText | 空列表文案 | `String` | `$t('device.equipmentSelectEmpty')` |
| pageSize | 每页条数 | `Number` | `10` |
| auto | 是否自动首屏查询 | `Boolean` | `false` |
| pagingClass | z-paging 附加 class | `String` | `''` |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| update:keyword | 搜索词变更 | `string` |
| query | 分页查询（须调用 `complete`） | `pageNo`, `pageSize` |
| select | 点击列表项 | `item` |

## Expose

| 方法 | 说明 |
|------|------|
| `reload()` | 从第一页重新加载 |
| `complete(data)` | 结束本次分页，`data` 为数组或 `false` |

## 列表项数据字段

| 字段 | 说明 |
|------|------|
| `id` | 设备 id（必填，作 key 与选中判断） |
| `code` | 设备编码 |
| `name` | 设备名称 |
| `areaName` 或 `area.name` | 所属区域 |

## 注意事项

1. 父容器需为 flex 列布局并给定高度（如 `height: 100vh`），以便内嵌 `z-paging` 正确滚动
2. 搜索已内置 300ms 防抖
3. 首屏加载在 `onLoad` 后 `nextTick` 调用 `reload()`，或设置 `auto` 为 `true`
4. 文案 i18n 键见 `device.selectEquipmentTitle` 等

## 参考实现

- `pages/hidden-danger-manage/select-equitment.vue`
