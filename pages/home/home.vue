<template>
  <view class='home-page'>
    <view class='fixed-topbar'>
      <view class='topbar-inner'>
        <view class='brand-wrap'>
          <image class='brand-icon' src='/static/image/topbar/company.svg' mode='aspectFit'></image>
          <text class='brand-name'>泰安中联</text>
        </view>
        <view class='search-box'>
          <image class='search-icon' src='/static/image/topbar/search.svg' mode='aspectFit'></image>
          <text class='search-placeholder'>查询</text>
          <view class='search-btn'>搜索</view>
        </view>
        <image class='scan-icon' src='/static/image/topbar/scan.svg' mode='aspectFit'></image>
      </view>
    </view>

    <scroll-view
      class='page-scroll'
      :scroll-y='!tabInnerScrollActive'
      :scroll-top='scrollTop'
      @scroll='onPageScroll'
    >
      <view class='top-hero'>
        <view
          class='dashboard-card'
          :style='dashboardStyle'
          @touchstart='onDashboardTouchStart'
          @touchend='onDashboardTouchEnd'
        >
          <view class='dashboard-header'>
            <view class='dashboard-title-group'>
              <image class='dashboard-robot' src='/static/image/rabote.png' mode='aspectFit'></image>
              <view class='title-wrap'>
                <text class='title-text'>综合管理驾驶舱</text>
                <text class='title-arrow'>▼</text>
              </view>
            </view>
            <text class='view-more'>去查看 ></text>
          </view>
          <view class='main-metrics'>
            <view class='metric-item' v-for='item in mainMetrics' :key='item.key'>
              <text class='metric-label'>{{ item.label }}</text>
              <text class='metric-value'>{{ item.value }}</text>
            </view>
          </view>

          <view class='extra-metrics-wrap' :style='extraMetricsStyle'>
            <view class='extra-metrics'>
              <view class='extra-item' v-for='item in extraMetrics' :key='item.key'>
                <text class='extra-label'>{{ item.label }}</text>
                <text class='extra-value'>{{ item.value }}</text>
              </view>
            </view>
          </view>

          <view class='expand-toggle' @click='toggleTopExpanded'>
            <text class='expand-icon' :style='expandIconStyle'>⌃</text>
          </view>
        </view>
      </view>

      <view class='lower-container'>
        <view class='section-card section-card-first section-card-plain'>
          <view class='section-title-row'>
            <text class='section-title'>常用功能</text>
            <text class='section-arrow'>></text>
          </view>
          <swiper
            class='feature-swiper'
            :indicator-dots='false'
            :circular='false'
            :autoplay='false'
            :current='currentFeaturePage'
            @change='onFeatureSwiperChange'
          >
            <swiper-item v-for='(page, pageIndex) in featurePages' :key='pageIndex'>
              <view class='feature-grid'>
                <view class='feature-item' v-for='item in page' :key='item.key'>
                  <image
                    class='feature-icon'
                    :src='item.icon'
                    :mode='getFeatureImageMode(item.key)'
                  ></image>
                  <text class='feature-text'>{{ item.label }}</text>
                </view>
              </view>
            </swiper-item>
          </swiper>
          <view class='feature-indicator' v-if='featurePages.length > 1'>
            <view
              class='feature-dot'
              :class="{ active: currentFeaturePage === idx }"
              v-for='(_, idx) in featurePages'
              :key='idx'
            ></view>
          </view>
        </view>

        <view class='section-card section-card-plain report-section-card'>
          <view class='report-tag'>
            <image class='report-tag-bg' src='/static/image/home/report-bg.png' mode='scaleToFill'></image>
            <!-- <text class='report-tag-text'>报表中心</text> -->
          </view>
          <view class='report-grid'>
            <view class='report-item' v-for='item in reportList' :key='item.key'>
              <view class='report-icon'>
                <image class='report-icon-img' :src='item.icon' mode='aspectFit'></image>
              </view>
              <text class='report-text'>{{ item.label }}</text>
            </view>
          </view>
        </view>

        <view class='work-region' ref='workRegion'>
          <view class='work-tabs-sticky' :class='{ "work-tabs-sticky-enabled": tabModeEnabled }'>
            <view class='work-tabs'>
              <view
                class='work-tab'
                :class="{ active: activeWorkTab === tab.key }"
                v-for='tab in workTabs'
                :key='tab.key'
                @click='activeWorkTab = tab.key'
              >
                <text class='work-tab-label'>{{ tab.label }}</text>
                <view class='badge'>{{ tab.count }}</view>
              </view>
            </view>
          </view>

          <scroll-view
            v-if='tabInnerScrollActive && tabModeEnabled'
            class='task-list-inner'
            scroll-y
            :style='{ height: innerTaskScrollHeightPx + "px" }'
            @scroll='onTaskInnerScroll'
            @touchstart='onTaskInnerTouchStart'
            @touchend='onTaskInnerTouchEnd'
          >
            <view class='task-card' v-for='item in activeTasks' :key='item.key'>
              <view class='task-title-row'>
                <text class='task-title'>{{ item.title }}</text>
                <view class='task-tag'>AI处理</view>
              </view>
              <view class='task-meta'>
                <text>当前节点 {{ item.node }}</text>
                <text>发起人 {{ item.owner }}</text>
              </view>
              <view class='task-time'>◷ {{ item.time }}</view>
            </view>
          </scroll-view>

          <view v-else class='task-list'>
            <view class='task-card' v-for='item in activeTasks' :key='item.key'>
              <view class='task-title-row'>
                <text class='task-title'>{{ item.title }}</text>
                <view class='task-tag'>AI处理</view>
              </view>
              <view class='task-meta'>
                <text>当前节点 {{ item.node }}</text>
                <text>发起人 {{ item.owner }}</text>
              </view>
              <view class='task-time'>◷ {{ item.time }}</view>
            </view>
          </view>
        </view>

        <view class='page-bottom-space'></view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { computed, getCurrentInstance, nextTick, onMounted, ref } from 'vue';
import customTabBarVue from '../../components/custom-tab-bar/custom-tab-bar.vue';

const COLLAPSE_RANGE = 120;
const isTopExpanded = ref(true);
const collapseProgress = ref(0);
const scrollTop = ref(0);
const touchStartY = ref(0);
const activeWorkTab = ref('urgent');
const currentFeaturePage = ref(0);
const tabModeEnabled = ref(false);
const tabInnerScrollActive = ref(false);
const innerTaskScrollHeightPx = ref(0);
const availableHeightPx = ref(0);
const tabTriggerScrollTop = ref(0);
const taskInnerScrollTop = ref(0);
const taskInnerTouchStartY = ref(0);

const taskInnerExitOffset = 20;

const instance = getCurrentInstance();

const mainMetrics = ref([
  { key: 'time', label: '生料台时 (t/h)', value: '433.92' },
  { key: 'power', label: '生料电耗 (kW/t)', value: '10.30' },
  { key: 'rate', label: '运转率 (%)', value: '100.00' }
]);
const extraMetrics = ref([
  { key: '1', label: '生料产量 (t)', value: '10137' },
  { key: '2', label: '生料产量 (t)', value: '10137' },
  { key: '3', label: '生料产量 (t)', value: '10137' },
  { key: '4', label: '生料产量 (t)', value: '10137' },
  { key: '5', label: '生料产量 (t)', value: '10137' },
  { key: '6', label: '生料产量 (t)', value: '10137' }
]);
const featureList = ref([
  { key: '1', label: '设备看板', icon: '/static/image/menu/feature-1.png' },
  { key: '2', label: '设备报表', icon: '/static/image/menu/feature-2.png' },
  { key: '3', label: '设备保养', icon: '/static/image/menu/feature-3.png' },
  { key: '4', label: '隐患管理', icon: '/static/image/menu/feature-4.png' },
  { key: '5', label: '设备报警', icon: '/static/image/menu/feature-5.png' },
  { key: '6', label: '设备维修', icon: '/static/image/menu/feature-6.png' },
  { key: '7', label: '设备报表', icon: '/static/image/menu/feature-7.png' },
  { key: '8', label: '设备驾驶舱', icon: '/static/image/menu/feature-8.png' },
  { key: '9', label: '生产监控', icon: '/static/image/menu/feature-9.png' },
  { key: '10', label: '统计分析', icon: '/static/image/menu/feature-10.png' }
]);
const featurePages = computed(() => {
  const pages = [];
  const list = featureList.value || [];
  const pageSize = 10;
  for (let i = 0; i < list.length; i += pageSize) {
    pages.push(list.slice(i, i + pageSize));
  }
  return pages;
});

const getFeatureImageMode = (key) => {
  return 'aspectFit';
};
const reportList = ref([
  { key: '1', label: '财务月报', icon: '/static/image/home-report/report-1.png' },
  { key: '2', label: '财务报表', icon: '/static/image/home-report/report-2.png' },
  { key: '3', label: '收入销售', icon: '/static/image/home-report/report-3.png' },
  { key: '4', label: '销售日报', icon: '/static/image/home-report/report-4.png' },
  { key: '5', label: '财务同比', icon: '/static/image/home-report/report-5.png' }
]);
const workTabs = ref([
  { key: 'urgent', label: '优先工作', count: 10 },
  { key: 'todo', label: '我的待办', count: 5 },
  { key: 'alarm', label: '消息告警', count: 3 }
]);
const taskMap = ref({
  urgent: [
    { key: 'u1', title: '出厂品质记录', node: '初审', owner: '徐丽', time: '2026.3.12 12:30:00' },
    { key: 'u2', title: '设备巡检记录', node: '初审', owner: '徐丽', time: '2026.3.12 12:30:00' },
    { key: 'u3', title: '设备巡检设备巡检设备巡检', node: '初审', owner: '徐三三', time: '2026.3.12 12:30:00' }
  ],
  todo: [
    { key: 't1', title: '合同审批流程', node: '复核', owner: '张伟', time: '2026.3.12 09:30:00' },
    { key: 't2', title: '请假流程审批', node: '部门审批', owner: '王敏', time: '2026.3.12 10:10:00' }
  ],
  alarm: [
    { key: 'a1', title: '窑尾温度异常预警', node: '待确认', owner: '系统', time: '2026.3.12 08:20:00' },
    { key: 'a2', title: '电耗超阈值预警', node: '待确认', owner: '系统', time: '2026.3.12 07:58:00' }
  ]
});

const activeTasks = computed(() => {
  return taskMap.value[activeWorkTab.value] || [];
});
const dashboardStyle = computed(() => {
  const translateY = -12 * collapseProgress.value;
  return {
    transform: `translateY(${translateY}rpx)`
  };
});
const extraMetricsStyle = computed(() => {
  const maxHeight = 260 * (1 - collapseProgress.value);
  const opacity = 1 - collapseProgress.value;
  return {
    maxHeight: `${maxHeight}rpx`,
    opacity
  };
});
const expandIconStyle = computed(() => {
  const deg = 180 * collapseProgress.value;
  return {
    transform: `rotate(${deg}deg)`
  };
});

const toggleTopExpanded = () => {
  isTopExpanded.value = !isTopExpanded.value;
  collapseProgress.value = isTopExpanded.value ? 0 : 1;
};

const onDashboardTouchStart = (event) => {
  touchStartY.value = event.changedTouches?.[0]?.clientY || 0;
};

const onDashboardTouchEnd = (event) => {
  const endY = event.changedTouches?.[0]?.clientY || 0;
  const offsetY = endY - touchStartY.value;
  if (offsetY < -20 && isTopExpanded.value) {
    isTopExpanded.value = false;
    collapseProgress.value = 1;
  } else if (offsetY > 20 && !isTopExpanded.value) {
    isTopExpanded.value = true;
    collapseProgress.value = 0;
  }
};

const onPageScroll = (event) => {
  const nextTop = event.detail.scrollTop || 0;
  scrollTop.value = nextTop;

  if (!tabModeEnabled.value) return;
  if (tabInnerScrollActive.value) {
    const tolerancePx = uni.upx2px(10);
    if (nextTop < tabTriggerScrollTop.value - tolerancePx) {
      tabInnerScrollActive.value = false;
    }
    return;
  }
  if (nextTop >= tabTriggerScrollTop.value) {
    tabInnerScrollActive.value = true;
    taskInnerScrollTop.value = 0;
  }
};

const onFeatureSwiperChange = (event) => {
  currentFeaturePage.value = event?.detail?.current || 0;
};

const onTaskInnerScroll = (event) => {
  taskInnerScrollTop.value = event.detail.scrollTop || 0;
};

const onTaskInnerTouchStart = (event) => {
  taskInnerTouchStartY.value = event.changedTouches?.[0]?.clientY || 0;
};

const onTaskInnerTouchEnd = (event) => {
  if (!tabInnerScrollActive.value) return;
  if (taskInnerScrollTop.value > 0) return;

  const endY = event.changedTouches?.[0]?.clientY || 0;
  const offsetY = endY - taskInnerTouchStartY.value;
  if (offsetY > taskInnerExitOffset) {
    tabInnerScrollActive.value = false;
  }
};

const measureTabLayout = async () => {
  await nextTick();
  const sys = uni.getSystemInfoSync();
  const windowHeightPx = sys.windowHeight || 0;
  const statusBarHeightPx = sys.statusBarHeight || 0;

  const searchBoxHeightPx = uni.upx2px(56);
  availableHeightPx.value = Math.max(0, windowHeightPx - searchBoxHeightPx);

  const stickyTopPx = uni.upx2px(6) + statusBarHeightPx + uni.upx2px(56) + uni.upx2px(10);

  uni.createSelectorQuery()
    .in(instance)
    .select('.work-region')
    .fields({ size: true })
    .select('.work-tabs-sticky')
    .fields({ size: true })
    .select('.work-tabs-sticky')
    .fields({ scrollOffset: true })
    .exec((res) => {
      const workRegionHeightPx = res?.[0]?.height || 0;
      const stickyRowHeightPx = res?.[1]?.height || uni.upx2px(80);
      const stickyRegionOffsetTopPx = res?.[2]?.top || 0;

      tabModeEnabled.value = workRegionHeightPx >= availableHeightPx.value;
      innerTaskScrollHeightPx.value = Math.max(0, availableHeightPx.value - stickyRowHeightPx);
      tabTriggerScrollTop.value = Math.max(0, stickyRegionOffsetTopPx - stickyTopPx);
    });
};

onMounted(() => {
  measureTabLayout();
});
</script>

<style lang='scss' scoped>
.home-page {
  height: calc(100vh - var(--window-bottom));
  // background-color: $appBgColor;
  background-image: url('/static/image/home/bg.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.fixed-topbar {
  position: relative;
  left: 0;
  top: 0;
  right: 0;
  z-index: 20;
  padding: calc(6rpx + var(--status-bar-height)) 10rpx 10rpx;
  background: linear-gradient(180deg, #1675ff 0%, #1ba9ff 80%, rgba(27, 169, 255, 0.5) 100%);
}
.topbar-inner {
  display: flex;
  align-items: center;
  gap: 10rpx;
  flex-wrap: nowrap;
}
.brand-wrap {
  width: auto;
  display: flex;
  align-items: center;
  gap: 4rpx;
  flex-shrink: 0;
}
.brand-icon {
  width: 40rpx;
  height: 40rpx;
}
.scan-icon {
  width: 42rpx;
  height: 42rpx;
}
.page-scroll {
  flex: 1;
  overflow: hidden;
}
.top-hero {
  // padding: calc(92rpx + var(--status-bar-height)) 20rpx 14rpx;
  padding: 22rpx 30rpx 14rpx;
  // background: linear-gradient(180deg, #1675ff 0%, #1ba9ff 44%, #35e9fc 100%);
}
.brand-name {
  color: $appLightBgColor;
  font-size: 32rpx;
  font-weight: 600;
  white-space: nowrap;
  line-height: 32rpx;
}
.search-box {
  flex: 1;
  height: 56rpx;
  border-radius: 30rpx;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  padding: 0 8rpx 0 16rpx;
  gap: 6rpx;
  min-width: 0;
}
.search-icon {
  width: 24rpx;
  height: 24rpx;
}
.search-placeholder {
  color: $textLighterColor;
  font-size: 24rpx;
  flex: 1;
  white-space: nowrap;
  min-width: 0;
}
.search-btn {
  min-width: 78rpx;
  height: 44rpx;
  border-radius: 30rpx;
  background: linear-gradient(-70deg, #185bff 1.4%, #179eff 89.8%);
  color: $appLightBgColor;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.dashboard-card {
  border-radius: 24rpx;
  width: 100%;
  min-height: 0;
  margin: 0 auto;
  padding: 20rpx 24rpx 20rpx;
  background: linear-gradient(90deg, #227cff 0%, #2576ff 38%, #2e8dff 100%);
  transition: transform 0.15s linear;
  overflow: hidden;
  box-sizing: border-box;
}
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.dashboard-title-group {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
.dashboard-robot {
  width: 112rpx;
  height: 102rpx;
  flex-shrink: 0;
}
.title-wrap {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
.title-text {
  color: $appLightBgColor;
  font-size: 30rpx;
  font-weight: 500;
}
.title-arrow {
  color: $appLightBgColor;
  font-size: 24rpx;
}
.view-more {
  color: rgba(255, 255, 255, 0.9);
  font-size: 24rpx;
}
.main-metrics {
  margin-top: 20rpx;
  display: flex;
  align-items: flex-start;
}
.metric-item {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.metric-item:nth-child(1) {
  text-align: left;
}
.metric-item:nth-child(2) {
  text-align: center;
}
.metric-item:nth-child(3) {
  text-align: right;
}
.metric-label {
  color: rgba(255, 255, 255, 0.85);
  font-size: 24rpx;
  white-space: nowrap;
  line-height: 28rpx;
  display: block;
}
.metric-value {
  margin-top: 6rpx;
  color: $appLightBgColor;
  font-size: 46rpx;
  font-weight: 600;
  white-space: nowrap;
  line-height: 44rpx;
  display: block;
}
.extra-metrics-wrap {
  max-height: 320rpx;
  overflow: hidden;
  opacity: 1;
  transition: max-height 0.12s linear, opacity 0.12s linear;
}
.extra-metrics {
  margin-top: 18rpx;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 36rpx;
  row-gap: 10rpx;
}

.extra-label {
  color: rgba(255, 255, 255, 0.75);
  font-size: 24rpx;
  line-height: 30rpx;
  white-space: nowrap;
  display: block;
}
.extra-value {
  margin-top: 2rpx;
  color: $appLightBgColor;
  font-size: 28rpx;
  line-height: 32rpx;
  font-weight: 500;
  display: block;
}
.expand-toggle {
  margin-top: 6rpx;
  display: flex;
  justify-content: center;
}
.expand-icon {
  color: rgba(255, 255, 255, 0.95);
  font-size: 24rpx;
  transition: transform 0.12s linear;
}
.section-card {
  margin: 14rpx 20rpx 0;
  padding: 22rpx 20rpx;
  background: $appLightBgColor;
  border-radius: 18rpx;
}

.lower-container {
  border-radius: 32rpx 32rpx 0 0;
  overflow: hidden;
  transform: translateY(-32rpx);
  background: #EEF3F7;
  z-index: 2;
}

.section-card-plain {
  margin: 0;
  padding: 22rpx 20rpx;
  background: transparent;
  border-radius: 0;
}

.section-card-first {
  margin-top: 0;
  padding-top: 20rpx;
}
.section-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.section-title {
  color: $textColor;
  font-size: 32rpx;
  font-weight: 600;
}
.section-arrow {
  color: $textLighterColor;
}
.feature-grid {
  margin-top: 18rpx;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  row-gap: 22rpx;
}

.feature-swiper {
  width: 100%;
  height: 240rpx;
}
.feature-indicator {
  margin-top: 6rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
}
.feature-dot {
  width: 22rpx;
  height: 6rpx;
  border-radius: 8rpx;
  background: rgba(153, 153, 153, 0.54);
}
.feature-dot.active {
  background: #1456f0;
}
.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.feature-icon {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.feature-text {
  margin-top: 12rpx;
  color: $textColor;
  font-size: 24rpx;
  line-height: 28rpx;
}
.report-section-card {
  background: #FFF;
  margin: 0 20rpx;
  padding: 0;
  padding-bottom: 26rpx;
  border-radius: 16rpx;
  box-shadow: 0 8rpx 20rpx 0 #0000000a;
}
.report-tag {
  position: relative;
  width: 144rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.report-tag-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.report-tag-text {
  position: relative;
  color: $mainColor;
  font-size: 24rpx;
  font-weight: 400;
  padding-left: 4rpx;
  transform: skewX(6deg);
}
.report-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
}
.report-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.report-icon {
  width: 40rpx;
  height: 40rpx;
  border-radius: 8rpx;
  border: 1rpx solid $borderLightColor;
  color: $textColor;
  display: flex;
  align-items: center;
  justify-content: center;
}
.report-icon-img {
  width: 100%;
  height: 100%;
  display: block;
}
.report-text {
  margin-top: 10rpx;
  color: $selectColor;
  font-size: 24rpx;
}
.work-tabs-sticky {
  position: relative;
  margin-top: 12rpx;
  padding: 0;
  background: transparent;
}
.work-tabs-sticky-enabled {
  position: sticky;
  top: calc(6rpx + var(--status-bar-height) + 56rpx + 10rpx);
  z-index: 10;
}
.work-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8rpx 12rpx;
  height: 80rpx;
  border-radius: 40rpx;
  background: rgba(0, 111, 255, 0.12);
  width: 100%;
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
  font-size: 32rpx;
  z-index: 3;
}
.work-tab::after {
  content: '';
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 30rpx;
  bottom: 3rpx;
  height: 6rpx;
  border-radius: 8rpx;
  background: transparent;
}
.work-tab.active::after {
  background: $mainColor;
}
.badge {
  position: relative;
  min-width: 44rpx;
  padding: 0 6rpx;
  height: 36rpx;
  border-radius: 18rpx;
  background: $errorColor;
  color: $appLightBgColor;
  font-size: 22rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 36rpx;
  flex-shrink: 0;
}
.work-tab-label {
  line-height: 32rpx;
  white-space: nowrap;
}
.task-list {
  padding: 14rpx 20rpx 0;
}
.task-list-inner {
  padding: 14rpx 20rpx 0;
  box-sizing: border-box;
}
.task-card {
  margin-bottom: 14rpx;
  border-radius: 16rpx;
  background: $appLightBgColor;
  padding: 20rpx;
}
.task-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.task-title {
  color: $textColor;
  font-size: 30rpx;
  font-weight: 600;
}
.task-tag {
  border-radius: 12rpx;
  padding: 4rpx 14rpx;
  font-size: 24rpx;
  color: $appLightBgColor;
  background: #40a9ff;
}
.task-meta {
  margin-top: 16rpx;
  color: $selectColor;
  font-size: 24rpx;
  display: flex;
  gap: 26rpx;
}
.task-time {
  margin-top: 16rpx;
  color: $selectColor;
  font-size: 24rpx;
}
.page-bottom-space {
  height: calc(140rpx + env(safe-area-inset-bottom));
}
</style>
