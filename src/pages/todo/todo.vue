<template>
  <view class="page-container">
    <paging-tabs-layout
      ref="pagingLayoutRef"
      v-model:list="dataList"
      v-model:active-tab="activeTab"
      :tabs="tabs"
      @query="queryList"
    >
      <template #default>
        <view class="todo-list">
          <view v-for="item in dataList" :key="item.id" class="todo-item">
            <view class="todo-top">
              <text class="todo-title">{{ item.title }}</text>
              <text class="todo-time">{{ item.time }}</text>
            </view>
            <view class="todo-meta-row">
              <view class="todo-meta-item">
                <image class="todo-meta-icon" src="/static/image/node.svg" mode="aspectFit" />
                <text class="todo-meta-label">当前节点：</text>
                <text class="todo-meta-value">{{ item.nodeName }}</text>
              </view>
              <view class="todo-meta-item">
                <image class="todo-meta-icon" src="/static/image/initiator.svg" mode="aspectFit" />
                <text class="todo-meta-label">发起人：</text>
                <text class="todo-meta-value">{{ item.initiator }}</text>
              </view>
            </view>
          </view>
        </view>
      </template>
      <template #empty>
        <view class="empty">
          <view class="empty-icon"></view>
          <text class="empty-text">{{ $t('todo.noTodo') }}</text>
        </view>
      </template>
    </paging-tabs-layout>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import PagingTabsLayout from '@/components/paging-tabs-layout/paging-tabs-layout.vue';

const { t } = useI18n();
const tabs = computed(() => [
  { key: 'pending', label: t('todo.tabs.pending'), badge: { value: '99+' } },
  { key: 'created', label: t('todo.tabs.created') },
  { key: 'processed', label: t('todo.tabs.processed') },
  { key: 'copied', label: t('todo.tabs.copied') }
]);

const activeTab = ref(0);
const pagingLayoutRef = ref(null);
const dataList = ref([]);

const buildList = (prefix, count, startId, nodeName, initiator) =>
  Array.from({ length: count }, (_, index) => ({
    id: startId + index,
    title: index % 5 === 0 ? `${prefix}${prefix}${prefix}${prefix}` : prefix,
    time: `2026.03.${(index % 12) + 10} ${8 + (index % 10)}:${(index * 7) % 60}:${(index * 13) % 60}`,
    nodeName,
    initiator
  }));

const todoMap = {
  pending: buildList('设备巡检', 18, 1, '初审', '三金金'),
  created: buildList('采购申请审批', 10, 101, '财务审批', '王大伟'),
  processed: buildList('合同盖章申请', 9, 201, '归档', '李晓峰'),
  copied: buildList('项目结项流程', 12, 301, '复核', '赵晓雨')
};

const queryList = (pageNo, pageSize) => {
  const key = tabs.value[activeTab.value]?.key;
  const sourceList = todoMap[key] || [];
  const start = (pageNo - 1) * pageSize;
  const end = start + pageSize;
  const pageList = sourceList.slice(start, end);
  pagingLayoutRef.value?.complete(pageList);
};

</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background-color: #f7f8fc;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-icon {
  width: 120rpx;
  height: 120rpx;
  background-color: #f0f0f0;
  border-radius: 50%;
  margin-bottom: 32rpx;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23999'%3E%3Cpath d='M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z'/%3E%3C/svg%3E");
  background-size: 60%;
  background-position: center;
  background-repeat: no-repeat;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.todo-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.todo-item {
  background-color: #fff;
  border-radius: 12rpx;
  padding: 26rpx 32rpx;
}

.todo-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}

.todo-title {
  flex: 1;
  min-width: 0;
  max-width: 360rpx;
  font-size: 32rpx;
  line-height: 1.3;
  color: #2e323b;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.todo-time {
  flex-shrink: 0;
  font-size: 28rpx;
  color: #333;
  font-weight: 400;
}

.todo-meta-row {
  margin-top: 26rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.todo-meta-item {
  // flex: 0 0 calc(50% - 10rpx);
  display: flex;
  align-items: center;
  min-width: 0;
}

.todo-meta-icon {
  width: 44rpx;
  height: 44rpx;
  flex-shrink: 0;
}

.todo-meta-label {
  margin-left: 14rpx;
  color: #666;
  font-size: 28rpx;
  white-space: nowrap;
}

.todo-meta-value {
  color: #333;
  font-size: 28rpx;
  margin-left: 8rpx;
  font-weight: 400;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
