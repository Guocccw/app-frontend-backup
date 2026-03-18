---
name: "z-paging"
description: "Provides z-paging component usage for uni-app lists with pull-to-refresh and infinite scroll. Invoke when implementing paginated lists, chat interfaces, or any scrollable content with loading states."
---

# z-paging Skill

z-paging is a powerful pagination component for uni-app that provides complete pull-to-refresh and infinite scroll functionality with minimal configuration.

## Basic Usage

### Vue 3 Composition API
```vue
<template>
  <z-paging ref="paging" v-model="dataList" @query="queryList">
    <view class="item" v-for="(item,index) in dataList" :key="index">
      <view class="item-title">{{item.title}}</view>
    </view>
  </z-paging>
</template>

<script setup>
import { ref } from 'vue';
const paging = ref(null)
const dataList = ref([])

const queryList = (pageNo, pageSize) => {
  request.queryList({ pageNo,pageSize }).then(res => {
    paging.value.complete(res.data.list);
  }).catch(res => {
    paging.value.complete(false);
  })
}
</script>
```

### Vue 2 Options API
```vue
<template>
  <z-paging ref="paging" v-model="dataList" @query="queryList">
    <view class="item" v-for="(item,index) in dataList" :key="index">
      <view class="item-title">{{item.title}}</view>
    </view>
  </z-paging>
</template>

<script>
export default {
  data() {
    return {
      dataList: []
    };
  },
  methods: {
    queryList(pageNo, pageSize) {
      this.$request.queryList({ pageNo,pageSize }).then(res => {
        this.$refs.paging.complete(res.data.list);
      }).catch(res => {
        this.$refs.paging.complete(false);
      })
    }
  }
};
</script>
```

## Key Features

- **Automatic Pagination**: Handles page management automatically
- **Pull-to-Refresh**: Built-in refresh functionality
- **Infinite Scroll**: Load more data when scrolling to bottom
- **Empty States**: Automatic empty data display
- **Virtual List**: Support for large datasets
- **Chat Mode**: Special mode for chat interfaces
- **Cross-Platform**: Works on all uni-app platforms

## Common Methods

| Method | Description |
|--------|-------------|
| `reload()` | Refresh the list data |
| `complete(data)` | Complete loading with data |
| `doLoadMore()` | Manually trigger load more |
| `scrollToTop()` | Scroll to top of list |

## Common Events

| Event | Description |
|-------|-------------|
| `@query` | Triggered when need to load data |
| `@refresh` | Triggered on pull-to-refresh |
| `@loadmore` | Triggered on scroll to bottom |

## Configuration Options

### Basic Configuration
```vue
<z-paging
  ref="paging"
  v-model="dataList"
  :auto="true"
  :fixed="true"
  :safe-area-inset-bottom="true"
  @query="queryList"
>
  <!-- content -->
</z-paging>
```

### Custom Styling
```vue
<z-paging
  ref="paging"
  v-model="dataList"
  :height="'100%'"
  :bg-color="'#ffffff'"
  :default-theme-style="'white'"
  @query="queryList"
>
  <!-- content -->
</z-paging>
```

## Advanced Usage

### Chat Record Mode
```vue
<z-paging
  ref="paging"
  v-model="messageList"
  :use-chat-record-mode="true"
  :inverted="true"
  @query="loadMessages"
>
  <view v-for="(message,index) in messageList" :key="index">
    <message-bubble :message="message" />
  </view>
</z-paging>
```

### Virtual List (Large Data)
```vue
<z-paging
  ref="paging"
  v-model="largeDataList"
  :use-virtual-list="true"
  :virtual-item-height="80"
  @query="loadLargeData"
>
  <!-- content will be virtualized -->
</z-paging>
```

## Error Handling

### Global Error Handling
```javascript
// In main.js or App.vue
uni.$on('z-paging-error-emit', () => {
  // Handle all z-paging errors globally
  uni.showToast({ title: '加载失败', icon: 'none' });
});
```

### Local Error Handling
```javascript
queryList(pageNo, pageSize) {
  request.queryList({ pageNo, pageSize })
    .then(res => {
      this.$refs.paging.complete(res.data.list);
    })
    .catch(error => {
      this.$refs.paging.complete(false);
      uni.showToast({ title: '加载失败', icon: 'none' });
    });
}
```

## Common Patterns

### Search with Pagination
```javascript
const handleSearch = (keyword) => {
  searchKeyword.value = keyword;
  paging.value.reload();
}

const queryList = (pageNo, pageSize) => {
  api.searchItems({
    keyword: searchKeyword.value,
    pageNo,
    pageSize
  }).then(res => {
    paging.value.complete(res.data.list);
  });
}
```

### Tab Switching with Pagination
```javascript
const activeTab = ref(0);

const handleTabChange = (index) => {
  activeTab.value = index;
  paging.value.reload();
}

const queryList = (pageNo, pageSize) => {
  const type = ['all', 'pending', 'completed'][activeTab.value];
  api.getItemsByType({ type, pageNo, pageSize })
    .then(res => {
      paging.value.complete(res.data.list);
    });
}
```

## Best Practices

1. **Always use `complete()`**: Never manually assign to v-model data list
2. **Use `reload()` for refresh**: Don't call `@query` method directly
3. **Handle errors properly**: Use `complete(false)` for failures
4. **Consider virtual list**: For large datasets (>1000 items)
5. **Use chat mode**: For chat/message interfaces

## Troubleshooting

### Common Issues

1. **List not updating**: Ensure you're using `complete()` not direct assignment
2. **Refresh not working**: Check if `auto="true"` is set
3. **Empty state not showing**: Verify `complete([])` is called for empty data
4. **Performance issues**: Enable virtual list for large datasets

### Debug Tips

```javascript
// Check z-paging status
console.log('Current page:', paging.value.currentPage);
console.log('Loading state:', paging.value.loading);
console.log('Has more data:', paging.value.hasMore);
```

## Resources

- [Official Documentation](https://z-paging.zxlee.cn)
- [GitHub Repository](https://github.com/SmileZXLee/uni-z-paging)
- [Plugin Market](https://ext.dcloud.net.cn/plugin?id=3935)