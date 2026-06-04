<template>
  <view class="device-alarm-page">
    <view class="alarm-header" />
    <custom-nav-bar title="设备报警" :show-back="true" bg-color="transparent" tint-color="#111111" :blur="false" />
    <view class="alarm-statistics-card">
      <view class="alarm-statistics-card__header">
        <text class="alarm-statistics-card__title">设备状态统计</text>
        <view class="alarm-statistics-card__monitor" hover-class="alarm-statistics-card__monitor--hover"
          :hover-stay-time="100" @click="openMonitorObjects">
          <text class="alarm-statistics-card__monitor-text">监测对象{{ mockStats.monitorCount }}</text>
        </view>
      </view>
      <view class="alarm-statistics-card__body">
        <view v-for="item in mockStats.items" :key="item.key" class="alarm-statistics-card__item">
          <text class="alarm-statistics-card__value" :style="{ color: item.color }">{{ item.value }}</text>
          <text class="alarm-statistics-card__label">{{ item.label }}</text>
        </view>
      </view>
    </view>

    <view class="alarm-content">
      <view class="alarm-content__header">
        <view class="alarm-content__search">
          <image class="alarm-content__search-icon" src="/static/image/device-alarm/search.png" mode="aspectFit" />
          <input v-model="query.keyword" class="alarm-content__search-input" type="text" confirm-type="search"
            placeholder="请选择工厂对象" placeholder-class="alarm-content__search-ph" @confirm="handleSearch" />
          <view class="alarm-content__search-btn" hover-class="alarm-content__search-btn--hover" :hover-stay-time="100"
            @click="handleSearch">
            <text class="alarm-content__search-btn-text">搜索</text>
          </view>
        </view>

        <view class="alarm-content__filters">
          <view class="alarm-content__filter-item" hover-class="alarm-content__filter-item--hover"
            :hover-stay-time="100" @click="openPicker('month')">
            <text class="alarm-content__filter-text">{{ query.month }}</text>
            <u-icon name="arrow-down" size="24rpx" color="#8c8c8c" />
          </view>
          <view class="alarm-content__filter-item" hover-class="alarm-content__filter-item--hover"
            :hover-stay-time="100" @click="openPicker('level')">
            <text class="alarm-content__filter-text">{{ levelText }}</text>
            <u-icon name="arrow-down" size="24rpx" color="#8c8c8c" />
          </view>
          <view class="alarm-content__include" hover-class="alarm-content__include--hover" :hover-stay-time="100"
            @click="toggleIncludeChildren">
            <view class="alarm-content__checkbox" :class="{ 'alarm-content__checkbox--on': query.includeChildren }">
              <u-icon v-if="query.includeChildren" name="checkmark" size="20rpx" color="#ffffff" />
            </view>
            <text class="alarm-content__include-text">包含下级</text>
          </view>
        </view>

        <view class="alarm-content__tabs-row">
          <view class="alarm-content__tabs">
            <view v-for="tab in statusTabs" :key="tab.key" class="alarm-content__tab"
              :class="{ 'alarm-content__tab--active': query.status === tab.key }"
              hover-class="alarm-content__tab--hover" :hover-stay-time="100" @click="query.status = tab.key">
              <text class="alarm-content__tab-text">{{ tab.label }}</text>
            </view>
          </view>
          <text class="alarm-content__batch" hover-class="alarm-content__batch--hover" :hover-stay-time="100"
            @click="batchProcess">
            批量处理
          </text>
        </view>
      </view>

      <view class="alarm-content__body">
        <view v-if="displayGroups.length === 0" class="alarm-content__empty">
          <u-empty mode="list" text="暂无报警数据" margin-top="40" />
        </view>

        <view v-for="group in displayGroups" :key="group.id" class="alarm-content__group">
          <view class="alarm-content__group-head" hover-class="alarm-content__group-head--hover" :hover-stay-time="100"
            @click="toggleGroup(group.id)">
            <text class="alarm-content__group-name">{{ group.name }}</text>
            <view class="alarm-content__group-toggle"
              :class="{ 'alarm-content__group-toggle--collapsed': !group.expanded }">
              <u-icon name="arrow-down" size="28rpx" color="#8c8c8c" />
            </view>
          </view>

          <view v-if="group.expanded" class="alarm-content__group-list">
            <view v-for="item in group.alarms" :key="item.id" class="alarm-card">
              <view class="alarm-card__head">
                <view class="alarm-card__level">
                  <image class="alarm-card__level-icon" :src="item.levelIcon" mode="aspectFit" />
                  <text class="alarm-card__level-text" :style="{ color: item.levelColor }">{{ item.level }}</text>
                </view>
                <text class="alarm-card__time">{{ item.time }}</text>
                <view class="alarm-card__status">
                  <text class="alarm-card__status-text">{{ item.statusLabel }}</text>
                </view>
              </view>

              <view class="alarm-card__divider" />

              <view class="alarm-card__body">
                <view class="alarm-card__row">
                  <text class="alarm-card__label">持续时长</text>
                  <text class="alarm-card__value">{{ item.duration }}</text>
                </view>
                <view class="alarm-card__row alarm-card__row--desc">
                  <text class="alarm-card__label">报警描述</text>
                  <text class="alarm-card__value alarm-card__value--desc">{{ item.description }}</text>
                </view>
              </view>

              <view class="alarm-card__foot">
                <text class="alarm-card__action" hover-class="alarm-card__action--hover" :hover-stay-time="100"
                  @click="processAlarm(item)">
                  处理 →
                </text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';

const mockStats = {
  monitorCount: 104,
  items: [
    { key: 'alarm', label: '报警', value: 3, color: '#ff5555' },
    { key: 'warning', label: '预警', value: 4, color: '#ff7a1a' },
    { key: 'normal', label: '正常', value: 3, color: '#2f2f2f' },
    { key: 'stopped', label: '停机', value: 3, color: '#2f2f2f' },
  ],
};

const statusTabs = [
  { key: 'all', label: '全部' },
  { key: 'todo', label: '待处理' },
  { key: 'processing', label: '处理中' },
  { key: 'closed', label: '已关闭' },
];

const levelOptions = [
  { key: 'all', label: '报警级别' },
  { key: 'level1', label: '一级' },
  { key: 'level2', label: '二级' },
  { key: 'level3', label: '三级' },
];

const mockAlarmGroups = [
  {
    id: 'kiln-head',
    name: '4E11 烧成窑头',
    expanded: true,
    alarms: [
      {
        id: 'alarm-001',
        levelKey: 'level1',
        level: '一级',
        levelIcon: '/static/image/device-alarm/level-1.png',
        levelColor: '#ff6b6b',
        time: '2026.3.12 12:30:00',
        duration: '6天17小时',
        description: '看火温度_880.57_报警类型是高报警',
        statusKey: 'todo',
        statusLabel: '待处理',
      },
      {
        id: 'alarm-002',
        levelKey: 'level2',
        level: '二级',
        levelIcon: '/static/image/device-alarm/level-2.png',
        levelColor: '#ff8a30',
        time: '2026.3.12 12:30:00',
        duration: '6天17小时',
        description: '看火温度_880.57_报警类型是高报警',
        statusKey: 'todo',
        statusLabel: '待处理',
      },
      {
        id: 'alarm-003',
        levelKey: 'level3',
        level: '三级',
        levelIcon: '/static/image/device-alarm/level-3.png',
        levelColor: '#21d3bd',
        time: '2026.3.12 12:30:00',
        duration: '6天17小时',
        description: '看火温度_880.57_报警类型是高报警',
        statusKey: 'todo',
        statusLabel: '待处理',
      },
    ],
  },
];

const query = reactive({
  keyword: '',
  month: '2025-05',
  level: 'all',
  status: 'all',
  includeChildren: true,
});

const alarmGroups = ref(mockAlarmGroups.map(group => ({ ...group, alarms: [...group.alarms] })));

const levelText = computed(() => levelOptions.find(item => item.key === query.level)?.label || '报警级别');

const displayGroups = computed(() => {
  const keyword = query.keyword.trim().toLowerCase();
  return alarmGroups.value
    .map(group => {
      const groupMatched = !keyword || group.name.toLowerCase().includes(keyword);
      const alarms = group.alarms.filter(item => {
        const statusMatched = query.status === 'all' || item.statusKey === query.status;
        const levelMatched = query.level === 'all' || item.levelKey === query.level;
        const keywordMatched =
          groupMatched ||
          item.level.toLowerCase().includes(keyword) ||
          item.description.toLowerCase().includes(keyword);
        return statusMatched && levelMatched && keywordMatched;
      });
      return { ...group, alarms };
    })
    .filter(group => group.alarms.length > 0);
});

function openMonitorObjects() {
  uni.showToast({ title: '监测对象列表待接入', icon: 'none' });
}

function handleSearch() {
  const keyword = query.keyword.trim();
  uni.showToast({ title: keyword ? `搜索：${keyword}` : '请选择工厂对象', icon: 'none' });
}

function openPicker(type) {
  const title = type === 'month' ? '月份筛选待接入' : '报警级别筛选待接入';
  uni.showToast({ title, icon: 'none' });
}

function toggleIncludeChildren() {
  query.includeChildren = !query.includeChildren;
}

function toggleGroup(groupId) {
  alarmGroups.value = alarmGroups.value.map(group => (
    group.id === groupId ? { ...group, expanded: !group.expanded } : group
  ));
}

function batchProcess() {
  uni.showToast({ title: '批量处理待接入', icon: 'none' });
}

function processAlarm(item) {
  uni.showToast({ title: `${item.level}报警处理待接入`, icon: 'none' });
}
</script>

<style lang="scss" scoped>
.device-alarm-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  font-family: "PingFang SC", sans-serif;
  box-sizing: border-box;

  .alarm-header {
    width: 100%;
    height: calc(var(--status-bar-height) + 404rpx);
    flex-shrink: 0;
    background: linear-gradient(188deg, #1DA2FF -2.12%, #a4deff99 43.58%, #ffffff00 83.03%);
    box-sizing: border-box;
    position: absolute;
    z-index: 1;
    top: 0;
    left: 0;
  }

  .alarm-statistics-card {
    position: relative;
    z-index: 2;
    display: flex;
    padding: 24rpx 32rpx;
    flex-direction: column;
    border-radius: 24rpx;
    border: 1px solid #FFF;
    background: linear-gradient(95deg, #ffffff99 31.53%, #ebf1ff99 88.27%);
    box-shadow: 0 4rpx 20rpx 0 #00000014;
    height: 232rpx;
    flex-shrink: 0;
    margin: 12rpx 24rpx;

    &__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 28rpx;
    }

    &__title {
      font-size: 32rpx;
      font-weight: 600;
      color: #111111;
      line-height: 44rpx;
    }

    &__monitor {
      padding: 4rpx 0;
    }

    &__monitor--hover {
      opacity: 0.72;
    }

    &__monitor-text {
      font-size: 26rpx;
      font-weight: 500;
      color: #1da2ff;
      line-height: 36rpx;
    }

    &__body {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
    }

    &__item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 0;
    }

    &__value {
      font-size: 48rpx;
      font-weight: 600;
      line-height: 56rpx;
    }

    &__label {
      margin-top: 8rpx;
      font-size: 24rpx;
      color: #8c8c8c;
      line-height: 34rpx;
    }
  }

  .alarm-content {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: 0;
    top: -64rpx;
    padding: 14px 12px;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    border-radius: 16px 16px 0 0;
    background: #FFF;
    /* 卡片上移叠在统计区下方，阴影只投向上方，避免压住列表区域 */
    box-shadow: 0 -4rpx 20rpx 0 #00000014;

    &__header,
    &__body {
      width: 100%;
      box-sizing: border-box;
    }

    &__header {
      display: flex;
      flex-direction: column;
      gap: 24rpx;
    }

    &__search {
      display: flex;
      align-items: center;
      width: 100%;
      padding: 8rpx 8rpx 8rpx 24rpx;
      border-radius: 999rpx;
      background: #f5f7fa;
      box-sizing: border-box;
    }

    &__search-icon {
      width: 32rpx;
      height: 32rpx;
      flex-shrink: 0;
      margin-right: 12rpx;
    }

    &__search-input {
      flex: 1;
      min-width: 0;
      height: 56rpx;
      font-size: 28rpx;
      color: #111111;
    }

    &__search-ph {
      color: #bbbbbb;
    }

    &__search-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      height: 56rpx;
      padding: 0 28rpx;
      border-radius: 999rpx;
      background: linear-gradient(280deg, #185bff 1.47%, #179eff 89.84%);
    }

    &__search-btn--hover {
      opacity: 0.88;
    }

    &__search-btn-text {
      font-size: 26rpx;
      font-weight: 500;
      color: #ffffff;
      line-height: 36rpx;
    }

    &__filters {
      display: flex;
      align-items: center;
      gap: 16rpx;
      width: 100%;
    }

    &__filter-item {
      display: flex;
      align-items: center;
      gap: 8rpx;
      min-width: 0;
      padding: 8rpx 16rpx;
      border-radius: 12rpx;
      background: #f5f7fa;
      box-sizing: border-box;
    }

    &__filter-item--hover {
      opacity: 0.82;
    }

    &__filter-text {
      font-size: 26rpx;
      color: #333333;
      line-height: 36rpx;
      white-space: nowrap;
    }

    &__include {
      display: flex;
      align-items: center;
      gap: 8rpx;
      margin-left: auto;
      flex-shrink: 0;
    }

    &__include--hover {
      opacity: 0.82;
    }

    &__checkbox {
      width: 32rpx;
      height: 32rpx;
      border-radius: 8rpx;
      border: 2rpx solid #c8c8c8;
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      background: #ffffff;
    }

    &__checkbox--on {
      border-color: #1da2ff;
      background: #1da2ff;
    }

    &__include-text {
      font-size: 26rpx;
      color: #333333;
      line-height: 36rpx;
      white-space: nowrap;
    }

    &__tabs-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      gap: 16rpx;
    }

    &__tabs {
      display: flex;
      align-items: center;
      gap: 12rpx;
      flex: 1;
      min-width: 0;
    }

    &__tab {
      flex-shrink: 0;
      padding: 10rpx 24rpx;
      border-radius: 999rpx;
      background: transparent;
    }

    &__tab--active {
      background: #e8f4ff;
    }

    &__tab--hover {
      opacity: 0.82;
    }

    &__tab-text {
      font-size: 28rpx;
      color: #666666;
      line-height: 40rpx;
      white-space: nowrap;
    }

    &__tab--active &__tab-text {
      color: #1da2ff;
      font-weight: 600;
    }

    &__batch {
      flex-shrink: 0;
      font-size: 28rpx;
      color: #1da2ff;
      line-height: 40rpx;
      white-space: nowrap;
    }

    &__batch--hover {
      opacity: 0.82;
    }

    &__body {
      display: flex;
      flex-direction: column;
      gap: 24rpx;
      padding-bottom: 32rpx;
    }

    &__empty {
      padding: 40rpx 0;
    }

    &__group {
      display: flex;
      flex-direction: column;
      gap: 16rpx;
    }

    &__group-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16rpx;
    }

    &__group-head--hover {
      opacity: 0.82;
    }

    &__group-name {
      flex: 1;
      min-width: 0;
      font-size: 30rpx;
      font-weight: 600;
      color: #111111;
      line-height: 42rpx;
    }

    &__group-toggle {
      width: 48rpx;
      height: 48rpx;
      border-radius: 50%;
      background: #f5f7fa;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: transform 0.2s ease;
    }

    &__group-toggle--collapsed {
      transform: rotate(-90deg);
    }

    &__group-list {
      display: flex;
      flex-direction: column;
      gap: 16rpx;
    }
  }

  .alarm-card {
    padding: 24rpx;
    border-radius: 16rpx;
    background: #f7f8fa;
    box-sizing: border-box;

    &__head {
      display: flex;
      align-items: center;
      gap: 12rpx;
    }

    &__level {
      display: flex;
      align-items: center;
      gap: 8rpx;
      flex-shrink: 0;
    }

    &__level-icon {
      width: 36rpx;
      height: 36rpx;
      flex-shrink: 0;
      display: block;
      /* 与 28rpx 加粗字对齐：图标略上移，抵消素材/字形的视觉下沉 */
      transform: translateY(-3rpx);
    }

    &__level-text {
      font-size: 28rpx;
      font-weight: 600;
      line-height: 36rpx;
      height: 36rpx;
      white-space: nowrap;
    }

    &__time {
      flex: 1;
      min-width: 0;
      font-size: 24rpx;
      color: #8c8c8c;
      line-height: 34rpx;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    &__status {
      flex-shrink: 0;
      padding: 4rpx 12rpx;
      border-radius: 8rpx;
      background: #e8f4ff;
    }

    &__status-text {
      font-size: 24rpx;
      color: #1da2ff;
      line-height: 34rpx;
      white-space: nowrap;
    }

    &__divider {
      height: 1rpx;
      margin: 20rpx 0;
      background: #e8e8e8;
    }

    &__body {
      display: flex;
      flex-direction: column;
      gap: 16rpx;
    }

    &__row {
      display: flex;
      align-items: flex-start;
      gap: 16rpx;
      font-size: 26rpx;
      line-height: 36rpx;
    }

    &__row--desc {
      align-items: flex-start;
    }

    &__label {
      flex-shrink: 0;
      color: #8c8c8c;
      white-space: nowrap;
    }

    &__value {
      flex: 1;
      min-width: 0;
      color: #333333;
      word-break: break-all;
    }

    &__value--desc {
      line-height: 38rpx;
    }

    &__foot {
      display: flex;
      justify-content: flex-end;
      margin-top: 20rpx;
    }

    &__action {
      font-size: 28rpx;
      color: #1da2ff;
      line-height: 40rpx;
    }

    &__action--hover {
      opacity: 0.82;
    }
  }
}
</style>
