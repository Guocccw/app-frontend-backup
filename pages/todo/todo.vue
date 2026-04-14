<template>
  <view class="todo-page">
    <view class="header-bg">
      <view class="header-title">{{ $t('system.todoTitle') }}</view>

      <view class="tabs">
        <view class="tab-item" v-for="(tab, index) in tabs" :key="tab.key" :class="{ active: currentTab === index }"
          hover-class="tab-item-hover" :hover-start-time="0" :hover-stay-time="100" @click="handleTabChange(index)">
          <text class="tab-text">{{ tab.name }}</text>
          <view v-if="tab.badge" class="tab-badge">{{ tab.badge }}</view>
        </view>
      </view>
    </view>

    <scroll-view scroll-y class="list-container" @scrolltolower="loadMore">
      <!-- 加载态 -->
      <view v-if="loading" class="loading-wrap">
        <u-loading-icon mode="circle" size="40"></u-loading-icon>
      </view>

      <!-- 空态 -->
      <u-empty v-else-if="todoList.length === 0" mode="list" :text="$t('system.todoNoTodo')" margin-top="100"></u-empty>

      <!-- 列表内容 -->
      <template v-else>
        <view class="card" v-for="item in todoList" :key="item.id" hover-class="card-hover" :hover-start-time="0"
          :hover-stay-time="100" @click="handleCardClick(item)">
          <view class="card-header">
            <text class="card-title">{{ item.title }}</text>
          </view>

          <view class="card-info">
            <text class="info-text">{{ $t('system.todoNode') }} {{ item.node }}</text>
            <text class="info-text initiator">{{ $t('system.todoInitiator') }} {{ item.initiator }}</text>
          </view>

          <view class="divider"></view>

          <view class="card-footer">
            <view class="time-wrapper">
              <u-icon name="clock" size="24rpx" color="#999"></u-icon>
              <text class="time-text">{{ item.time }}</text>
            </view>
            <u-icon name="arrow-right" size="28rpx" color="#ccc"></u-icon>
          </view>
        </view>

        <!-- 加载更多 -->
        <view v-if="todoList.length > 0" class="load-more-wrap">
          <text v-if="noMore" class="load-more-text">{{ $t('system.todoPagingLoadingMoreNoMore') }}</text>
          <text v-else-if="loadMoreLoading" class="load-more-text">{{ $t('system.todoPagingLoadingMoreLoading') }}</text>
        </view>
      </template>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { $t } from '@/locale/index.js';

// 当前选中的 tab
const currentTab = ref(0);

// 加载状态
const loading = ref(false);
const loadMoreLoading = ref(false);
const noMore = ref(false);

// Tab 配置
const tabs = computed(() => [
  { key: 'pending', name: $t('system.todoTabsPending'), badge: '99+' },
  { key: 'created', name: $t('system.todoTabsCreated') },
  { key: 'processed', name: $t('system.todoTabsProcessed') },
  { key: 'copied', name: $t('system.todoTabsCopied') }
]);

// 待办列表数据
const todoList = ref([]);

// 模拟数据
const mockData = {
  pending: [
    { id: '1', title: '设备巡检设备巡检设备巡检设备巡检', node: '初审', initiator: '徐三三', time: '2026.3.12 12:30:00', tag: 'AI处理' },
    { id: '2', title: '出厂品质记录审核', node: '初审', initiator: '徐丽', time: '2026.3.12 11:20:00', tag: 'AI处理' },
    { id: '3', title: '合同审批流程', node: '复核', initiator: '张伟', time: '2026.3.12 09:30:00' }
  ],
  created: [
    { id: '4', title: '请假申请流程', node: '部门审批', initiator: '我', time: '2026.3.11 16:00:00' },
    { id: '5', title: '报销单据提交', node: '财务审核', initiator: '我', time: '2026.3.10 14:30:00' }
  ],
  processed: [
    { id: '6', title: '设备维修申请', node: '已完成', initiator: '李明', time: '2026.3.09 10:00:00' }
  ],
  copied: [
    { id: '7', title: '采购申请审批', node: '已完成', initiator: '王芳', time: '2026.3.08 09:00:00' }
  ]
};

// 获取当前 tab 的数据
const fetchTodoList = async () => {
  loading.value = true;
  try {
    // 模拟 API 请求延迟
    await new Promise(resolve => setTimeout(resolve, 500));
    const currentKey = tabs.value[currentTab.value]?.key || 'pending';
    todoList.value = mockData[currentKey] || [];
    console.log(todoList)
    noMore.value = true;
  } finally {
    loading.value = false;
  }
};

// 切换 tab
const handleTabChange = (index) => {
  if (currentTab.value === index) return;
  currentTab.value = index;
  fetchTodoList();
};

// 加载更多
const loadMore = () => {
  if (noMore.value || loadMoreLoading.value) return;
  loadMoreLoading.value = true;
  // 模拟加载更多
  setTimeout(() => {
    loadMoreLoading.value = false;
    noMore.value = true;
  }, 500);
};

// 卡片点击
const handleCardClick = (item) => {
  console.log('Card clicked:', item);
  // TODO: 跳转到详情页
};

onMounted(() => {
  fetchTodoList();
});
</script>

<style lang="scss" scoped>
.todo-page {
  min-height: 100vh;
  background-color: $appBgColor;
  display: flex;
  flex-direction: column;
}

/* 顶部区域 */
.header-bg {
  background: linear-gradient(180deg, #E6F0FF 0%, $appBgColor 100%);
  padding-top: calc(var(--status-bar-height) + 24rpx);
  padding-bottom: 8rpx;
  flex-shrink: 0;
  height: 128px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  background: url("/static/image/todo/title_bg.png") no-repeat center center;
  background-size: cover;
}

.header-title {
  text-align: center;
  color: $textColor;
  font-size: 36rpx;
  font-weight: 600;
  margin-bottom: 24rpx;
  letter-spacing: 2rpx;
}

/* Tab 栏 */
.tabs {
  display: flex;
  justify-content: space-between;
  padding: 0 32rpx;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 32rpx;
    right: 32rpx;
    height: 1rpx;
    background-color: rgba(0, 0, 0, 0.06);
  }
}

.tab-item {
  position: relative;
  padding: 20rpx 16rpx;
  color: $selectColor;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  background-size: cover;

  &.active {
    color: $mainColor;
    font-weight: 600;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 40rpx;
      height: 6rpx;
      background: linear-gradient(90deg, $mainColor 0%, #40a9ff 100%);
      border-radius: 6rpx;
    }
  }
}

.tab-item-hover {
  opacity: 0.7;
}

.tab-text {
  line-height: 40rpx;
  white-space: nowrap;
}

.tab-badge {
  position: absolute;
  top: 1rpx;
  right: -20rpx;
  min-width: 36rpx;
  height: 36rpx;
  padding: 0 10rpx;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
  color: $appLightBgColor;
  font-size: 20rpx;
  border-radius: 18rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2rpx 8rpx rgba(255, 77, 79, 0.3);
}

/* 列表容器 */
.list-container {
  flex: 1;
  padding: 20rpx 32rpx calc(40rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.loading-wrap {
  display: flex;
  justify-content: center;
  padding-top: 200rpx;
}

/* 卡片样式 */
.card {
  border-radius: 20rpx;
  box-shadow: 0 4rpx 24rpx 0 rgba(0, 0, 0, 0.04);
  margin-bottom: 24rpx;
  padding: 28rpx;
  box-sizing: border-box;
  transition: transform 0.1s ease;
  background-color: $appLightBgColor;
  background-image: url("~@/static/image/todo/item_bg.png");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-position: center 2px;
  box-shadow: 4rpx rgba(0, 0, 0, 0.04);
}

.card-hover {
  background-color: #fafafa;
  transform: scale(0.995);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20rpx;
}

.card-title {
  color: $textColor;
  font-size: 30rpx;
  font-weight: 500;
  line-height: 44rpx;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 20rpx;
}

.card-info {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx 32rpx;
}

.info-text {
  color: $selectColor;
  font-size: 26rpx;
  line-height: 40rpx;
}

.divider {
  height: 1rpx;
  background: linear-gradient(90deg, transparent 0%, $borderLightColor 50%, transparent 100%);
  margin: 24rpx 0;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.time-wrapper {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.time-text {
  color: $textLighterColor;
  font-size: 24rpx;
  line-height: 36rpx;
}

.load-more-wrap {
  display: flex;
  justify-content: center;
  padding: 40rpx 0;
}

.load-more-text {
  color: $textLighterColor;
  font-size: 24rpx;
}
</style>
