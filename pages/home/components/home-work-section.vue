<template>
  <view id="work-tabs-anchor"></view>
  <view v-if="isWorkTabsFixed" class="work-tabs-placeholder"></view>
  <view id="work-tabs-sticky" class="work-tabs-sticky" :class="{ 'work-tabs-fixed': isWorkTabsFixed }"
    :style="workTabsFixedStyle">
    <view class="work-tabs" :style="workTabsBgStyle">
      <view class="work-tab" :class="{ active: activeWorkTab === tab.key }" v-for="tab in workTabs" :key="tab.key"
        @click="onTabClick(tab.key)">
        <text class="work-tab-label">{{ tab.label }}</text>
        <view v-if="shouldShowTabCount(tab.count)" class="badge">{{ formatCount(tab.count) }}</view>
      </view>
    </view>
  </view>
  <view class="work-region">
    <view v-if="showMessageFilters" class="message-filter-tabs">
      <view class="message-filter-tab" :class="{ active: activeMessageFilter === item.key }"
        v-for="item in messageFilterTabs" :key="item.key" @click="onMessageFilterClick(item.key)">
        <text>{{ item.label }}</text>
      </view>
    </view>
    <view class="task-list">
      <view class="task-card" v-for="item in activeTasks" :key="item.key">
        <view v-if="showTaskTag" class="task-tag"></view>
        <view class="task-title-row">
          <text class="task-title">{{ item.title }}</text>
        </view>
        <view class="task-meta">
          <view class="task-meta-item">
            <text class="task-meta-label">{{ $t('system.homeTaskCurrentNode') }} </text>
            <text class="task-meta-value">{{ item.node }}</text>
          </view>
          <view class="task-meta-item">
            <text class="task-meta-label">{{ $t('system.homeTaskInitiator') }} </text>
            <text class="task-meta-value">{{ item.owner }}</text>
          </view>
        </view>
        <view class="task-divider"></view>
        <view class="task-time">
          <view class="task-time-text">
            <view class="task-time-icon">
              <u-icon name="clock" size="24rpx" color="#333333"></u-icon>
            </view>
            <text class="task-time-text-value">{{ item.time }}</text>
          </view>
          <view class="task-time-arrow">
            <up-icon name="arrow-right" color="#666666" size="12"></up-icon>
          </view>
        </view>
      </view>
    </view>
    <view class="task-loadmore" v-if="!isFirstPageLoading">
      <u-loadmore :status="loadMoreStatus" :loadmore-text="$t('system.homeTaskLoadMore')"
        :loading-text="$t('system.homeTaskLoading')" :nomore-text="$t('system.homeTaskNoMore')"
        @loadmore="onLoadMore" />
    </view>
    <view v-if="isFirstPageLoading" class="task-skeleton-mask">
      <view class="task-list task-list-mask">
        <view class="task-card task-card-skeleton" v-for="i in skeletonCount" :key="i">
          <u-skeleton :loading="true" :title="true" :rows="3" :animate="true" />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { $t } from '@/locale';

defineProps({
  workTabs: {
    type: Array,
    default: () => [],
  },
  activeWorkTab: {
    type: String,
    default: '',
  },
  activeTasks: {
    type: Array,
    default: () => [],
  },
  isWorkTabsFixed: {
    type: Boolean,
    default: false,
  },
  workTabsFixedStyle: {
    type: Object,
    default: () => ({}),
  },
  workTabsBgStyle: {
    type: Object,
    default: () => ({}),
  },
  loadMoreStatus: {
    type: String,
    default: 'loadmore',
  },
  isFirstPageLoading: {
    type: Boolean,
    default: false,
  },
  skeletonCount: {
    type: [String, Number],
    default: 3,
  },
  showMessageFilters: {
    type: Boolean,
    default: false,
  },
  messageFilterTabs: {
    type: Array,
    default: () => [],
  },
  activeMessageFilter: {
    type: String,
    default: '',
  },
  showTaskTag: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['tabClick', 'loadMore', 'messageFilterClick']);

const onTabClick = key => {
  emit('tabClick', key);
};

const onLoadMore = () => {
  emit('loadMore');
};

const onMessageFilterClick = key => {
  emit('messageFilterClick', key);
};

const formatCount = value => {
  const count = Number(value) || 0;
  if (count > 99) return '99+';
  return String(count);
};

/** 数量为 0 时不展示角标，避免占位与视觉噪音 */
const shouldShowTabCount = value => {
  const n = Number(value) || 0;
  return n > 0;
};
</script>

<style lang="scss" scoped>
.work-tabs-sticky {
  position: relative;
  padding: 0;
  background: #eef3f7;
}

.work-tabs-fixed {
  position: fixed;
  left: 0rpx;
  right: 0rpx;
  z-index: 1000;
}

.work-tabs-placeholder {
  height: 80rpx;
}

.work-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8rpx 12rpx;
  height: 80rpx;
  background-color: transparent;
  width: 100%;
  box-sizing: border-box;
}

.work-tab {
  position: relative;
  flex: 1 1 0;
  height: 60rpx;
  border-radius: 32rpx;
  background: transparent;
  color: $selectColor;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  font-size: 28rpx;
  margin-left: 0;
  z-index: 1;
}

.work-tab:first-child {
  margin-left: 0;
}

.work-tab.active {
  background: transparent;
  color: $textColor;
  font-weight: 500;
  z-index: 3;
}

.work-tab::after {
  content: '';
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 30rpx;
  bottom: -8rpx;
  height: 6rpx;
  border-radius: 8rpx;
  background: transparent;
}

.work-tab.active::after {
  background: $mainColor;
}

.badge {
  position: relative;
  min-width: 48rpx;
  padding: 0 8rpx;
  height: 36rpx;
  border-radius: 18rpx;
  background: $errorColor;
  color: $appLightBgColor;
  font-size: 22rpx;
  line-height: 1;
  display: inline-flex;
  /* baseline 会导致数字在胶囊内视觉上偏上，与 Tab 行内对齐时改用居中 */
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.work-tab-label {
  line-height: 32rpx;
  white-space: nowrap;
}

.work-region {
  position: relative;
}

.message-filter-tabs {
  display: flex;
  align-items: center;
  gap: 46rpx;
  padding: 20rpx 48rpx 0;
  background: #eef3f7;
}

.message-filter-tab {
  min-width: 96rpx;
  height: 44rpx;
  padding: 0 18rpx;
  border: 2rpx solid transparent;
  border-radius: 24rpx;
  color: #333333;
  font-size: 24rpx;
  line-height: 44rpx;
  text-align: center;
  box-sizing: border-box;

  span {
    transform: translateY(-1rpx);
  }
}

.message-filter-tab.active {
  border-color: #2f7ff7;
  color: #2f7ff7;
  background: #ffffff;
}

.task-list {
  padding: 20rpx 20rpx 0;
}

.task-loadmore {
  padding: 16rpx 20rpx 0;
}

.task-skeleton-mask {
  position: absolute;
  inset: 0;
  background: #eef3f7;
  z-index: 5;
}

.task-list-mask {
  padding-top: 20rpx;
}

.task-card-skeleton {
  height: auto;
  min-height: 224rpx;
}

.task-card {
  margin-bottom: 20rpx;
  min-height: 198rpx;
  border-radius: 16rpx;
  padding: 32rpx 32rpx 20rpx;
  position: relative;
  background-image: url('/static/image/home/card-item-bg.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  box-shadow: 0 8rpx 20rpx 0 #0000000a;
  box-sizing: border-box;
}

.task-title-row {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.task-title {
  width: 100%;
  display: block;
  color: $textColor;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 38rpx;
}

.task-tag {
  position: absolute;
  top: 0;
  right: 0;
  width: 110rpx;
  height: 46rpx;
  border-radius: 0 12rpx 0 12rpx;
  background-image: url('/static/image/home/ai-deal.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
}

.task-meta {
  margin-top: 14rpx;
  font-size: 24rpx;
  line-height: 32rpx;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 24rpx;
  align-items: center;
}

.task-meta-item {
  min-width: 0;
  display: flex;
  align-items: center;
  white-space: nowrap;
  gap: 8rpx;
}

.task-meta-label {
  color: #666666;
  flex-shrink: 0;
}

.task-meta-value {
  color: #333333;
  flex: 1;
  display: block;
  width: 0;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.task-divider {
  margin-top: 18rpx;
  margin-bottom: 14rpx;
  width: 100%;
  height: 2rpx;
  background: #eeeeee80;
}

.task-time {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8rpx;
  color: #666666;
  font-size: 24rpx;
  line-height: 32rpx;
}

.task-time-text {
  flex: 1;
  min-width: 0;
  height: 32rpx;
  line-height: 32rpx;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10rpx;
}

.task-time-icon,
.task-time-arrow {
  width: 32rpx;
  height: 32rpx;
  line-height: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.task-time-text-value {
  color: #666666;
  flex: 1;
  display: block;
  min-width: 0;
  font-size: 24rpx;
  line-height: 32rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
