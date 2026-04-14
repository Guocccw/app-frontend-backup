---
name: z-paging
description: uni-app 列表分页组件 z-paging：下拉刷新、加载更多、空态、聊天模式与虚拟列表。在实现分页列表、会话列表或需统一加载态的滚动区域时使用。
---

# z-paging 使用技能（Vue 3 / script setup）

本项目列表规范摘要见 `02-uniapp-page-ui-i18n.mdc`；本节给出实现细节与常见模式。示例代码风格：2 空格、单引号、分号。

## 基本用法

```vue
<template>
  <z-paging ref="pagingRef" v-model="dataList" @query="queryList">
    <view v-for="(item, index) in dataList" :key="index" class="item">
      <view class="item-title">{{ item.title }}</view>
    </view>
  </z-paging>
</template>

<script setup>
import { ref } from 'vue';

const pagingRef = ref(null);
const dataList = ref([]);

const queryList = (pageNo, pageSize) => {
  // 请求须返回当前页的列表数组
  requestList({ pageNo, pageSize })
    .then((res) => {
      pagingRef.value.complete(res.data.list);
    })
    .catch(() => {
      pagingRef.value.complete(false);
    });
};
</script>
```

## 核心约定（与规则一致）

- **成功**：`pagingRef.value.complete(list)`。
- **失败**：`complete(false)`，并视需要 `uni.showToast`。
- **无数据**：`complete([])`。
- **刷新 / 条件变化**：调用 `reload()`，不要直接手动调 `@query` 处理函数冒充首屏加载。
- **禁止**在分页流程里绕过 `complete` 直接改 `v-model` 绑定的列表来「凑」数据，易导致分页状态错乱。

## 常用实例方法

| 方法 | 说明 |
|------|------|
| `reload()` | 重新从第一页拉取 |
| `complete(data)` | 结束本次加载，`data` 为数组或 `false` |
| `doLoadMore()` | 手动触发加载更多（少用） |
| `scrollToTop()` | 滚回顶部 |

## 常用事件

| 事件 | 说明 |
|------|------|
| `@query` | 需要加载数据时触发（含首屏、下拉刷新、触底） |
| `@refresh` | 下拉刷新过程（若启用） |
| `@loadmore` | 触底加载（依配置） |

## 常用属性示例

```vue
<z-paging
  ref="pagingRef"
  v-model="dataList"
  :auto="true"
  :fixed="true"
  :safe-area-inset-bottom="true"
  @query="queryList"
>
</z-paging>
```

自定义高度/背景等按官方文档与视觉稿设置，避免破坏全屏列表布局。

## 聊天/消息记录模式

```vue
<z-paging
  ref="pagingRef"
  v-model="messageList"
  :use-chat-record-mode="true"
  :inverted="true"
  @query="loadMessages"
>
  <view v-for="(msg, index) in messageList" :key="index">
    <!-- 气泡 -->
  </view>
</z-paging>
```

## 虚拟列表（大数据）

```vue
<z-paging
  ref="pagingRef"
  v-model="largeList"
  :use-virtual-list="true"
  :virtual-item-height="80"
  @query="queryLargeList"
>
</z-paging>
```

项高尽量稳定；高度剧烈变化时虚拟列表体验会下降。

## 错误处理

- **局部**：在 `queryList` 的 `catch` 中 `complete(false)` 并提示用户。
- **全局**：可按官方说明监听 `z-paging-error-emit`（若版本支持），统一 toast；不要静默失败。

## 常见组合模式

**搜索关键字变化**：更新关键字后 `pagingRef.value.reload()`。

**Tab 切换**：切换 tab 索引后更新查询参数，再 `reload()`。

## 排错提示

- 列表不更新：检查是否走了 `complete`。
- 下拉无效：确认 `auto` 等配置与父级高度约束。
- 空态不显示：空数组也应 `complete([])`。

## 参考链接

- 官方文档：https://z-paging.zxlee.cn
- 插件市场：https://ext.dcloud.net.cn/plugin?id=3935

## 说明

- 主栈为 **Vue 3 + script setup**；若维护历史 Options API 页面，可查阅 z-paging 官方文档中的 Vue2 示例自行对照迁移。
