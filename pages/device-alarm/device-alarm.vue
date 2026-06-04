<template>
  <view class="device-alarm-page">
    <view class="alarm-header">
      <custom-nav-bar title="设备报警" :show-back="true" bg-color="transparent" tint-color="#111111" :blur="false" />

      <view class="stat-card">
        <view class="stat-card__head">
          <text class="stat-card__title">设备状态统计</text>
          <text class="stat-card__link" hover-class="link-hover" :hover-stay-time="100" @tap="openMonitorObjects">
            监测对象{{ mockStats.monitorCount }}
          </text>
        </view>
        <view class="stat-card__grid">
          <view v-for="item in mockStats.items" :key="item.key" class="stat-card__item">
            <text class="stat-card__num" :style="{ color: item.color }">{{ item.value }}</text>
            <text class="stat-card__label">{{ item.label }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="alarm-sheet">
      <view class="search-box">
        <image class="search-box__icon" src="/static/image/device-alarm/search.png" mode="aspectFit" />
        <input v-model="query.keyword" class="search-box__input" type="text" confirm-type="search"
          placeholder="请选择工厂对象" placeholder-class="search-box__placeholder" @confirm="handleSearch" />
        <view class="search-box__button" hover-class="search-box__button--active" :hover-stay-time="100" @tap="handleSearch">
          <text class="search-box__button-text">搜索</text>
        </view>
      </view>

      <view class="filter-row">
        <view class="filter-cell" hover-class="filter-cell--hover" :hover-stay-time="100" @tap="openPicker('month')">
          <text class="filter-cell__text">{{ query.month }}</text>
          <u-icon name="arrow-down-fill" size="22rpx" color="#707070" />
        </view>
        <view class="filter-cell filter-cell--level" hover-class="filter-cell--hover" :hover-stay-time="100"
          @tap="openPicker('level')">
          <text class="filter-cell__text">{{ levelText }}</text>
          <u-icon name="arrow-down-fill" size="22rpx" color="#707070" />
        </view>
        <view class="filter-cell filter-cell--children" hover-class="filter-cell--hover" :hover-stay-time="100"
          @tap="query.includeChildren = !query.includeChildren">
          <text class="filter-cell__text">包含下级</text>
          <view class="check-box" :class="{ 'check-box--checked': query.includeChildren }">
            <u-icon v-if="query.includeChildren" name="checkbox-mark" size="24rpx" color="#ffffff" />
          </view>
        </view>
      </view>

      <view class="status-row">
        <view v-for="tab in statusTabs" :key="tab.key" class="status-tab"
          :class="{ 'status-tab--active': query.status === tab.key }" hover-class="status-tab--hover" :hover-stay-time="100"
          @tap="query.status = tab.key">
          <text class="status-tab__text">{{ tab.label }}</text>
        </view>
        <view class="batch-action" hover-class="batch-action--hover" :hover-stay-time="100" @tap="batchProcess">
          <text class="batch-action__text">批量处理</text>
        </view>
      </view>

      <scroll-view class="alarm-scroll" scroll-y :show-scrollbar="false">
        <view v-if="displayGroups.length === 0" class="empty-wrap">
          <u-empty mode="list" text="暂无报警信息" margin-top="60" />
        </view>

        <template v-else>
          <view v-for="group in displayGroups" :key="group.id" class="alarm-group">
            <view class="alarm-group__head" hover-class="alarm-group__head--hover" :hover-stay-time="100"
              @tap="toggleGroup(group.id)">
              <text class="alarm-group__title">{{ group.name }}</text>
              <view class="alarm-group__switch">
                <u-icon :name="group.expanded ? 'arrow-up' : 'arrow-down'" size="30rpx" color="#707070" />
              </view>
            </view>

            <view v-if="group.expanded" class="alarm-list">
              <view v-for="item in group.alarms" :key="item.id" class="alarm-card">
                <view class="alarm-card__top">
                  <view class="alarm-level" :style="{ color: item.levelColor }">
                    <image class="alarm-level__icon" :src="item.levelIcon" mode="aspectFit" />
                    <text class="alarm-level__text">{{ item.level }}</text>
                  </view>
                  <text class="alarm-card__time">{{ item.time }}</text>
                  <view class="alarm-card__status">
                    <text class="alarm-card__status-text">{{ item.statusLabel }}</text>
                  </view>
                </view>

                <view class="alarm-card__divider" />

                <view class="alarm-card__body">
                  <view class="alarm-info">
                    <text class="alarm-info__label">持续时长</text>
                    <text class="alarm-info__value">{{ item.duration }}</text>
                  </view>
                  <view class="alarm-info alarm-info--desc">
                    <text class="alarm-info__label">报警描述</text>
                    <text class="alarm-info__value alarm-info__value--desc">{{ item.description }}</text>
                  </view>
                </view>

                <view class="alarm-card__action" hover-class="alarm-card__action--hover" :hover-stay-time="100"
                  @tap="processAlarm(item)">
                  <text class="alarm-card__action-text">处理</text>
                  <u-icon name="arrow-right" size="26rpx" color="#1677ff" />
                </view>
              </view>
            </view>
          </view>
        </template>
        <view class="safe-bottom" />
      </scroll-view>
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
}

.alarm-header {
  flex-shrink: 0;
  padding-bottom: 92rpx;
  background: linear-gradient(180deg, #35a5ff 0%, #7ac9ff 70%, #cbeeff 100%);
  box-sizing: border-box;
}

.stat-card {
  height: 230rpx;
  margin: 38rpx 24rpx 0;
  padding: 26rpx 32rpx 28rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.92);
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.34);
  box-sizing: border-box;
}

.stat-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-card__title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  line-height: 42rpx;
}

.stat-card__link {
  font-size: 24rpx;
  color: #1677ff;
  line-height: 34rpx;
}

.link-hover {
  opacity: 0.78;
}

.stat-card__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-top: 28rpx;
}

.stat-card__item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-card__num {
  font-size: 46rpx;
  font-weight: 700;
  line-height: 56rpx;
}

.stat-card__label {
  margin-top: 10rpx;
  font-size: 26rpx;
  color: #666666;
  line-height: 36rpx;
}

.alarm-sheet {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  margin-top: -56rpx;
  padding: 28rpx 24rpx 0;
  border-radius: 30rpx 30rpx 0 0;
  background-color: #ffffff;
  box-sizing: border-box;
}

.search-box {
  height: 68rpx;
  display: flex;
  align-items: center;
  padding: 0 14rpx 0 24rpx;
  border: 2rpx solid #eeeeee;
  border-radius: 40rpx;
  background-color: #ffffff;
  box-shadow: inset 0 0 0 1rpx rgba(0, 0, 0, 0.015);
  box-sizing: border-box;
}

.search-box__input {
  flex: 1;
  min-width: 0;
  height: 64rpx;
  margin-left: 12rpx;
  font-size: 28rpx;
  color: #333333;
}

.search-box__icon {
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
}

.search-box__placeholder {
  color: #999999;
}

.search-box__button {
  width: 108rpx;
  height: 50rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 28rpx;
  background: linear-gradient(280deg, #185bff 1.47%, #1d9cff 89.84%);
}

.search-box__button--active {
  opacity: 0.88;
}

.search-box__button-text {
  font-size: 26rpx;
  color: #ffffff;
  line-height: 36rpx;
}

.filter-row {
  height: 102rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
}

.filter-cell {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 12rpx;
  min-width: 176rpx;
}

.filter-cell--level {
  min-width: 198rpx;
  justify-content: center;
}

.filter-cell--children {
  min-width: 190rpx;
  justify-content: flex-end;
}

.filter-cell--hover {
  opacity: 0.78;
}

.filter-cell__text {
  font-size: 30rpx;
  color: #666666;
  line-height: 42rpx;
  white-space: nowrap;
}

.check-box {
  width: 32rpx;
  height: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #c9d2dc;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.check-box--checked {
  border-color: #1677ff;
  background-color: #1677ff;
}

.status-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding-bottom: 26rpx;
}

.status-tab {
  width: 130rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 8rpx;
  background-color: #f5f6f8;
  box-sizing: border-box;
}

.status-tab--active {
  background-color: #f2f6ff;
}

.status-tab--active .status-tab__text {
  color: #1677ff;
  font-weight: 600;
}

.status-tab--hover {
  opacity: 0.86;
}

.status-tab__text {
  font-size: 28rpx;
  color: #999999;
  line-height: 38rpx;
}

.batch-action {
  flex: 1;
  min-width: 110rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.batch-action--hover {
  opacity: 0.78;
}

.batch-action__text {
  font-size: 26rpx;
  color: #1677ff;
  font-weight: 600;
  line-height: 36rpx;
  white-space: nowrap;
}

.alarm-scroll {
  flex: 1;
  min-height: 0;
  height: 0;
}

.empty-wrap {
  padding-top: 40rpx;
}

.alarm-group {
  margin-bottom: 16rpx;
}

.alarm-group__head {
  height: 62rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.alarm-group__head--hover {
  opacity: 0.88;
}

.alarm-group__title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  line-height: 42rpx;
}

.alarm-group__switch {
  width: 36rpx;
  height: 36rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid #707070;
  border-radius: 50%;
  box-sizing: border-box;
}

.alarm-card {
  margin-bottom: 16rpx;
  padding: 16rpx 24rpx 18rpx;
  border-radius: 14rpx;
  background-color: #f5f8fc;
  box-sizing: border-box;
}

.alarm-card__top {
  height: 64rpx;
  display: flex;
  align-items: center;
}

.alarm-level {
  width: 118rpx;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.alarm-level__icon {
  width: 36rpx;
  height: 36rpx;
  flex-shrink: 0;
}

.alarm-level__text {
  margin-left: 6rpx;
  font-size: 26rpx;
  line-height: 36rpx;
}

.alarm-card__time {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: #666666;
  line-height: 36rpx;
}

.alarm-card__status {
  width: 104rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 4rpx;
  background-color: #d8f4ff;
}

.alarm-card__status-text {
  font-size: 26rpx;
  color: #00b9f2;
  line-height: 36rpx;
}

.alarm-card__divider {
  height: 1rpx;
  background-color: #e5e7eb;
}

.alarm-card__body {
  padding-top: 18rpx;
}

.alarm-info {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}

.alarm-info--desc {
  align-items: flex-start;
  margin-bottom: 0;
}

.alarm-info__label {
  width: 132rpx;
  flex-shrink: 0;
  font-size: 28rpx;
  color: #666666;
  line-height: 40rpx;
}

.alarm-info__value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: #333333;
  line-height: 40rpx;
}

.alarm-info__value--desc {
  word-break: break-all;
}

.alarm-card__action {
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.alarm-card__action--hover {
  opacity: 0.78;
}

.alarm-card__action-text {
  font-size: 26rpx;
  color: #1677ff;
  line-height: 36rpx;
}

.safe-bottom {
  height: calc(34rpx + env(safe-area-inset-bottom));
}
</style>
