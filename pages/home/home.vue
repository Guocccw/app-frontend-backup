<template>
  <view class="home-page">
    <view class="home-top-bar-wrap"></view>
    <!-- #ifdef H5 -->
    <view class="home-dev-status-bar-mock">
      <dev-status-bar-mock />
    </view>
    <!-- #endif -->

    <home-top-bar @search-click="onHomeSearchClick" />

    <scroll-view class="page-scroll" scroll-y :scroll-into-view="scrollIntoViewId" @scroll="onPageScroll"
      :lower-threshold="80" @scrolltolower="onScrollToLower">
      <home-dashboard-card :dashboard-title="activeDashboardName" :main-metrics="mainMetrics"
        :extra-metrics="extraMetrics" @open-dashboard-drawer="onOpenDashboardDrawer" />

      <view class="lower-wrap" :style="lowerContainerStyle">
        <view class="lower-pull-handle" @click="toggleLowerOverlap">
          <image class="lower-pull-icon" :style="lowerPullIconStyle" src="/static/image/home/down.png"
            mode="aspectFit" />
        </view>
        <view class="lower-container">
          <home-feature-section :feature-list="featureList" @more="onCommonFeatureAction"
            @item-click="onFeatureItemClick" />
          <home-report-section :report-list="reportList" @item-click="onReportItemClick" />
          <home-work-section :work-tabs="workTabs" :active-work-tab="activeWorkTab" :active-tasks="activeTasks"
            :is-work-tabs-fixed="isWorkTabsFixed" :work-tabs-fixed-style="workTabsFixedStyle"
            :work-tabs-bg-style="workTabsBgStyle" :load-more-status="loadMoreStatus"
            :is-first-page-loading="isTaskFirstPageLoading" :show-message-filters="activeWorkTab === 'alarm'"
            :message-filter-tabs="messageFilterTabs" :active-message-filter="activeMessageFilter"
            :show-task-tag="activeWorkTab === 'urgent'" @tab-click="onWorkTabClick" @load-more="onLoadMoreClick"
            @message-filter-click="onMessageFilterClick" />

          <view class="page-bottom-space"></view>
        </view>
      </view>
    </scroll-view>

    <home-dashboard-drawer ref="dashboardDrawerRef" :active-dashboard-id="activeDashboardId"
      @dashboard-change="onDashboardChange" />
  </view>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import HomeTopBar from './components/home-top-bar.vue';
import HomeDashboardCard from './components/home-dashboard-card.vue';
import HomeDashboardDrawer from './components/home-dashboard-drawer.vue';
import HomeFeatureSection from './components/home-feature-section.vue';
import HomeReportSection from './components/home-report-section.vue';
import HomeWorkSection from './components/home-work-section.vue';
import { collectReportMenuNosFromAuthorizedTree } from '../../utils/desk-menu-split.js';
import {
  deskMenuRowsToFeatures,
  normalizeDeskMenusApiResult,
} from '../../utils/function-menu.js';
import {
  enrichDeskMenuFeatureItem,
  navigateAppFeaturePage,
} from '../../config/app-function-menu-registry.js';
import { hasValidSession } from '@/router/permission.js';

const { t, locale } = useI18n();

const FIXED_HOME_REPORT_LIST = [
  {
    key: 'production-record-report',
    labelKey: 'system.homeReportProductionRecord',
    icon: '/static/image/home-report/report-1.png',
    reportTitleKey: 'system.reportMenuProductionRecord',
    rootMenuNo: 'productionRecordReport',
    url: '',
  },
  {
    key: 'electricity-report',
    labelKey: 'system.reportMenuElectricity',
    icon: '/static/image/home-report/report-2.png',
    reportTitleKey: 'system.reportMenuElectricity',
    rootMenuNo: 'electricityReport',
    url: '',
  },
  {
    key: 'patrol-report',
    labelKey: 'system.reportMenuPatrol',
    icon: '/static/image/home-report/report-3.png',
    reportTitleKey: 'system.reportMenuPatrol',
    rootMenuNo: 'patrolReport',
    url: '',
  },
  {
    key: 'quality-report',
    labelKey: 'system.reportMenuQuality',
    icon: '/static/image/home-report/report-4.png',
    reportTitleKey: 'system.reportMenuQuality',
    rootMenuNo: 'qualityReport',
    url: '',
  },
  {
    key: 'report-query',
    labelKey: 'system.homeReportQuery',
    icon: '/static/image/home-report/report-5.png',
    url: '',
  },
  {
    key: 'native-report-demo',
    labelKey: 'system.homeReportNativeDemo',
    icon: '/static/image/home-report/report-5.png',
    nativePath: '/pages/report/production-report-demo',
  },
  {
    key: 'incoming-quality-report',
    labelKey: 'system.incomingQualityReportTitle',
    icon: '/static/image/home-report/report-4.png',
    nativePath: '/pages/report/incoming-quality-report',
  },
  {
    key: 'production-quality-report',
    labelKey: 'system.productionQualityReportTitle',
    icon: '/static/image/home-report/report-5.png',
    nativePath: '/pages/report/production-quality-report',
  },
  {
    key: 'factory-daily-report',
    labelKey: 'system.homeReportFactoryDaily',
    icon: '/static/image/home-report/report-5.png', // 临时复用，后面可换
    nativePath: '/pages/report/factory-daily-report',
  },
];

const mapHomeReportItems = () =>
  FIXED_HOME_REPORT_LIST.map(item => ({
    ...item,
    label: item.labelKey ? t(item.labelKey) : item.label,
    reportTitle: item.reportTitleKey ? t(item.reportTitleKey) : item.reportTitle,
  }));

/** lower 相对默认位置再上移，遮盖 top-hero 底部（rpx） */
const LOWER_OVERLAP_RPX = 190;
/** 与驾驶舱衔接的基准上移（rpx），与原 lower-container 一致 */
const LOWER_BASE_OFFSET_RPX = 112;

const isLowerOverlapExpanded = ref(true);

const ensureValidSession = () => {
  if (hasValidSession()) return true;
  uni.reLaunch({ url: '/pages/login/login' });
  return false;
};
const activeWorkTab = ref('urgent');
const isWorkTabsFixed = ref(false);
const workTabsTriggerTop = ref(0);
const workTabsFixedTopPx = ref(0);
const currentScrollTop = ref(0);
const scrollIntoViewId = ref('');
const isTabSwitching = ref(false);

const mainMetrics = ref([]);
const extraMetrics = ref([]);
const activeDashboardId = ref('');
const activeDashboardName = ref(t('system.homeDashboardComposite'));
const activeDashboardNameKey = ref('system.homeDashboardComposite');
const dashboardDrawerRef = ref(null);

const syncDashboardMetrics = detail => {
  mainMetrics.value = Array.isArray(detail?.mainMetrics)
    ? detail.mainMetrics.map(item => ({ ...item }))
    : [];
  extraMetrics.value = Array.isArray(detail?.extraMetrics)
    ? detail.extraMetrics.map(item => ({ ...item }))
    : [];
};

const onOpenDashboardDrawer = () => {
  dashboardDrawerRef.value?.open();
};

/**
 * 驾驶舱切换结果统一由抽屉组件回传：
 * - 抽屉组件内部负责列表/详情接口；
 * - 页面层仅接收成功结果并更新展示，避免重复管理请求细节。
 */
const onDashboardChange = payload => {
  if (!payload) return;
  activeDashboardId.value = payload.dashboardId || activeDashboardId.value;
  activeDashboardNameKey.value =
    payload.dashboardNameKey || activeDashboardNameKey.value;
  activeDashboardName.value =
    payload.dashboardNameKey
      ? t(payload.dashboardNameKey)
      : payload.dashboardName || activeDashboardName.value;
  syncDashboardMetrics(payload);
};

const featureList = ref([]);

const mapHomeCommonFeatures = (deskRows, reportNoSet) => {
  const fromDesk =
    Array.isArray(deskRows) && deskRows.length > 0
      ? deskMenuRowsToFeatures(deskRows, reportNoSet)
      : [];
  return fromDesk.map(item => enrichDeskMenuFeatureItem(item, t));
};

/**
 * 拉取 getDeskMenus + getAuthorizedMenus4App：
 * - 常用：仅以 getDeskMenus 接口返回为准，不再前端补固定菜单；
 * - 报表中心：产品固定 5 个前端入口，不由后端菜单动态生成。
 */
const loadDeskMenus = async () => {
  try {
    const [deskResult, treeResult] = await Promise.allSettled([
      uni.$API.login.getDeskMenus(),
      uni.$API.login.getAuthorizedMenus4App(),
    ]);

    let reportNoSet = null;
    if (treeResult.status === 'fulfilled') {
      const treeRoots = Array.isArray(treeResult.value?.data)
        ? treeResult.value.data
        : [];
      reportNoSet = collectReportMenuNosFromAuthorizedTree(treeRoots);
    } else {
      console.warn('getAuthorizedMenus4App failed (home desk split)', treeResult.reason);
    }

    if (deskResult.status === 'fulfilled') {
      const deskRows = normalizeDeskMenusApiResult(deskResult.value);
      featureList.value = mapHomeCommonFeatures(deskRows, reportNoSet);
    } else {
      console.warn('getDeskMenus failed', deskResult.reason);
      featureList.value = mapHomeCommonFeatures([], reportNoSet);
      const msg =
        deskResult.reason?.message ||
        deskResult.reason?.msg ||
        t('system.homeFeatureLoadFail');
      uni.showToast({ title: msg, icon: 'none', duration: 3000 });
    }

    reportList.value = mapHomeReportItems();
  } catch (e) {
    console.warn('loadDeskMenus failed', e);
    featureList.value = mapHomeCommonFeatures([], null);
    reportList.value = mapHomeReportItems();
  }

  // TODO(test): 写死能源模块全部菜单用于本地测试，验证完成后删除
  const TEST_ENERGY_MENUS = [
    { menuNo: 'appEnergyOverview', label: t('system.homeFeatureEnergyOverview') },
    { menuNo: 'appEnergyCompare', label: t('system.homeFeatureEnergyCompare') },
    {
      menuNo: 'appEnergyElectricityAnalysis',
      label: t('system.homeFeatureEnergyElectricityAnalysis'),
    },
    { menuNo: 'appEnergyPeakValley', label: t('system.homeFeatureEnergyPeakValley') },
    {
      menuNo: 'appEnergyRunningReport',
      label: t('system.homeFeatureEnergyRunningReport'),
    },
    {
      menuNo: 'appEnergyClassPerformance',
      label: t('system.homeFeatureEnergyClassPerformance'),
    },
    {
      menuNo: 'appEnergyThermalAnalysis',
      label: t('system.homeFeatureEnergyThermalAnalysis'),
    },
    { menuNo: 'appletEnergyPeakAvoidance', label: t('system.homeFeatureEnergyPeakAvoidance') },
    {
      menuNo: 'appDeviceAlarm',
      label: t('system.homeFeatureDeviceAlarm'),
    },
    {
      menuNo: 'appEquipmentLedger',
      label: t('system.homeFeatureEquipmentLedger'),
    },
    // {
    //   menuNo: 'appEquipmentCockpit',
    //   label: t('system.homeFeatureDeviceCockpit'),
    // },
    // {
    //   menuNo: 'appSafetyCockpit',
    //   label: t('system.homeFeatureSafetyCockpit'),
    // },
    // TODO(test): 设备巡检快捷入口，验证完成后删除
    {
      menuNo: 'appEquipmentInspectionTask',
      label: t('device.repairFlowSourcePatrol'),
    },
  ];
  const existingMenuNos = new Set(
    featureList.value.map(item => item?.menuNo).filter(Boolean)
  );
  const testItems = TEST_ENERGY_MENUS.filter(
    item => !existingMenuNos.has(item.menuNo)
  ).map(item =>
    enrichDeskMenuFeatureItem(
      { key: `test-${item.menuNo}`, menuNo: item.menuNo, label: item.label },
      t
    )
  );
  featureList.value = [...testItems, ...featureList.value];
};
const onCommonFeatureAction = () => {
  uni.navigateTo({
    url: '/pages/home/function-list',
  });
};
/**
 * 常用 / 报表宫格：仅当 menuNo 命中 `app-function-menu-registry` 时跳转；
 * 展示名与图标亦由注册表覆盖，与「更多功能」页一致。
 */
const navigateHomeMenuItem = item => {
  const developing = () => {
    uni.showToast({
      title: t('system.homeFunctionListDeveloping', { name: item?.label || '' }),
      icon: 'none',
      duration: 2000,
    });
  };

  if (item?.appRegistryMatched && item?.appNavigateUrl) {
    navigateAppFeaturePage(item.appNavigateUrl, developing);
    return;
  }
  developing();
};

const onFeatureItemClick = item => {
  navigateHomeMenuItem(item);
};

const onReportItemClick = item => {
  if (item?.nativePath) {
    uni.navigateTo({
      url: item.nativePath,
    });
    return;
  }
  if (item?.rootMenuNo) {
    uni.navigateTo({
      url: `/pages/report/report-menu?key=${encodeURIComponent(item.key || '')}&title=${encodeURIComponent(item.reportTitle || item.label || t('system.reportMenuFallbackTitle'))}&rootMenuNo=${encodeURIComponent(item.rootMenuNo)}`,
    });
    return;
  }
  if (item?.url) {
    uni.navigateTo({
      url: `/pages/common/landscapeIframePage?title=${encodeURIComponent(item.label || t('system.reportMenuFallbackTitle'))}&url=${encodeURIComponent(item.url)}&showBall=false`,
    });
    return;
  }
  uni.showToast({
    title: t('system.reportMenuNoUrl'),
    icon: 'none',
    duration: 2000,
  });
};
const onHomeSearchClick = () => {
  uni.switchTab({
    url: '/pages/ai/ai',
    fail: () => {
      uni.navigateTo({
        url: '/pages/ai/ai',
      });
    },
  });
};
/** 报表中心：产品固定 5 个前端入口，不再由后端授权树动态生成。 */
const reportList = ref(mapHomeReportItems());
const workTabs = ref([
  {
    key: 'urgent',
    labelKey: 'system.homeWorkTabUrgent',
    label: t('system.homeWorkTabUrgent'),
    count: 0,
  },
  {
    key: 'todo',
    labelKey: 'system.homeWorkTabTodo',
    label: t('system.homeWorkTabTodo'),
    count: 0,
  },
  {
    key: 'alarm',
    labelKey: 'system.homeWorkTabAlarm',
    label: t('system.homeWorkTabAlarm'),
    count: 0,
  },
]);

const taskMap = ref({
  urgent: [],
  todo: [],
  alarm: {
    todo: [],
    alarm: [],
    notice: [],
  },
});

const workTabCountMap = ref({
  urgent: 0,
  todo: 0,
  alarm: 0,
});

const activeTasks = computed(() => {
  if (activeWorkTab.value === 'alarm') {
    return taskMap.value.alarm?.[activeMessageFilter.value] || [];
  }
  return taskMap.value[activeWorkTab.value] || [];
});
const canAutoStickyByViewport = ref(false);

const TASK_PAGE_SIZE = 5;
const MESSAGE_LEVEL_BY_FILTER = {
  todo: 'TODO',
  alarm: 'ALARM',
  notice: 'NOTICE',
};
const activeMessageFilter = ref('todo');
const messageFilterTabs = computed(() => [
  { key: 'todo', label: t('system.homeMessageFilterTodo') },
  { key: 'alarm', label: t('system.homeMessageFilterAlarm') },
  { key: 'notice', label: t('system.homeMessageFilterNotice') },
]);

const taskPagerMap = ref({
  urgent: { page: 0, total: 0, loading: false, hasMore: false, firstLoading: false },
  todo: { page: 0, total: 0, loading: false, hasMore: true, firstLoading: false },
  alarm: {
    todo: { page: 0, total: 0, loading: false, hasMore: true, firstLoading: false },
    alarm: { page: 0, total: 0, loading: false, hasMore: true, firstLoading: false },
    notice: { page: 0, total: 0, loading: false, hasMore: true, firstLoading: false },
  },
});

const getActivePager = () => {
  if (activeWorkTab.value === 'alarm') {
    return taskPagerMap.value.alarm?.[activeMessageFilter.value] || {};
  }
  return taskPagerMap.value[activeWorkTab.value] || {};
};

const setPager = (tabKey, pager, filterKey = activeMessageFilter.value) => {
  if (tabKey === 'alarm') {
    taskPagerMap.value = {
      ...taskPagerMap.value,
      alarm: {
        ...taskPagerMap.value.alarm,
        [filterKey]: { ...pager },
      },
    };
    return;
  }
  taskPagerMap.value = { ...taskPagerMap.value, [tabKey]: { ...pager } };
};

const isTaskFirstPageLoading = computed(() => {
  return getActivePager().firstLoading === true;
});

const loadMoreStatus = computed(() => {
  const pager = getActivePager();
  if (pager.firstLoading) return 'loading';
  if (pager.loading) return 'loading';
  if (pager.hasMore === false) return 'nomore';
  return 'loadmore';
});

const syncWorkTabCount = tabKey => {
  const idx = (workTabs.value || []).findIndex(t => t.key === tabKey);
  if (idx < 0) return;
  workTabs.value[idx] = {
    ...workTabs.value[idx],
    count: Number(workTabCountMap.value[tabKey]) || 0,
  };
};

const formatTime = value => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return `${value}`;
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

const stripHtml = value => `${value || ''}`.replace(/<[^>]*>/g, '').trim();

const parseApiResponse = res => {
  if (typeof res !== 'string') return res || {};
  try {
    return JSON.parse(res);
  } catch (e) {
    return {};
  }
};

const normalizePageResult = res => {
  const result = parseApiResponse(res);
  const rows = Array.isArray(result?.data) ? result.data : [];
  const pageable = result?.pageable || {};
  const total = Number(pageable.totalElements ?? rows.length) || 0;
  const totalPages = Number(pageable.totalPages ?? 0);
  return { rows, pageable, total, totalPages };
};

const transformTodoTask = item => ({
  key: item.taskId || item.processExecutionId || item.processInstanceId || `${Date.now()}_${Math.random()}`,
  title: item.processName || item.currentBusinessStatus || '',
  node: item.taskName || item.currentBusinessStatus || '',
  owner: item.startUser || item.approveUserName || '',
  time: formatTime(item.startTime || item.createDate || item.taskToTime),
  raw: item,
});

const transformMessageTask = (item, tabKey) => {
  const msg = item?.msg || {};
  const sender = msg.sender || {};
  return {
    key: item.id || msg.id || `${tabKey}_${Date.now()}_${Math.random()}`,
    title: stripHtml(msg.subject || msg.content),
    node: msg.msgType || msg.msgSource || msg.msgLevel || '',
    owner: sender.personName || sender.accountName || t('system.homeTaskOwnerSystem'),
    time: formatTime(msg.receiveDate || item.lastModifiedDate || msg.createdDate),
    raw: item,
  };
};

const fetchTaskPage = async (tabKey, page) => {
  if (tabKey === 'urgent') {
    return { list: [], total: 0, hasMore: false };
  }

  if (tabKey === 'todo') {
    const res = await uni.$API.home.getHomeTodoTaskList({
      page,
      size: TASK_PAGE_SIZE,
      processType: 0,
    });
    const { rows, total, totalPages } = normalizePageResult(res);
    return {
      list: rows.map(transformTodoTask),
      total,
      hasMore: totalPages > 0 ? page < totalPages - 1 : rows.length >= TASK_PAGE_SIZE,
    };
  }

  const res = await uni.$API.home.getHomeMessageList({
    page,
    size: TASK_PAGE_SIZE,
    msgLevel: MESSAGE_LEVEL_BY_FILTER[activeMessageFilter.value],
  });
  const { rows, total, totalPages } = normalizePageResult(res);
  return {
    list: rows.map(item => transformMessageTask(item, tabKey)),
    total,
    hasMore: totalPages > 0 ? page < totalPages - 1 : rows.length >= TASK_PAGE_SIZE,
  };
};

const syncMessageSummaryCounts = async () => {
  try {
    const res = await uni.$API.home.getHomeUnreadMessagesCountForApp();
    const data = parseApiResponse(res)?.data || {};
    workTabCountMap.value = {
      urgent: Number(data.priorityWorkCount) || 0,
      todo: Number(data.toDoCount) || 0,
      alarm: Number(data.messageAlertCount) || 0,
    };
    syncWorkTabCount('urgent');
    syncWorkTabCount('todo');
    syncWorkTabCount('alarm');
  } catch (e) {
    console.warn('getHomeUnreadMessagesCountForApp failed', e);
  }
};

const loadMoreTasks = async (reason = 'scrolltolower') => {
  const tabKey = activeWorkTab.value;
  const filterKey = activeMessageFilter.value;
  const pager = tabKey === 'alarm'
    ? taskPagerMap.value.alarm?.[filterKey]
    : taskPagerMap.value[tabKey];
  if (!pager || pager.firstLoading || pager.loading || pager.hasMore === false)
    return;

  // 关键：避免触底事件频繁触发导致并发加载
  pager.loading = true;
  setPager(tabKey, pager, filterKey);

  try {
    const nextPage = (pager.page || 0) + 1;
    const result = await fetchTaskPage(tabKey, nextPage);
    if (tabKey === 'alarm') {
      taskMap.value = {
        ...taskMap.value,
        alarm: {
          ...taskMap.value.alarm,
          [filterKey]: [...(taskMap.value.alarm?.[filterKey] || []), ...result.list],
        },
      };
    } else {
      taskMap.value = {
        ...taskMap.value,
        [tabKey]: [...(taskMap.value[tabKey] || []), ...result.list],
      };
    }
    pager.page = nextPage;
    pager.total = result.total;
    pager.hasMore = result.hasMore;
    if (tabKey === 'todo') {
      workTabCountMap.value = {
        ...workTabCountMap.value,
        todo: result.total,
      };
      syncWorkTabCount(tabKey);
    }
    canAutoStickyByViewport.value = await checkCanFillViewport();
  } catch (e) {
    console.warn('loadMoreTasks failed', reason, e);
    uni.showToast({ title: t('system.homeTaskLoadMoreFail'), icon: 'none', duration: 3000 });
  } finally {
    pager.loading = false;
    setPager(tabKey, pager, filterKey);
  }
};

/**
 * 重新查询当前 tab 的第一页数据：切 tab 或业务要求刷新时调用。
 * 关键：第一页用骨架屏承接加载，避免直接展示旧列表造成错觉。
 */
const reloadTasksFirstPage = async tabKey => {
  const filterKey = activeMessageFilter.value;
  const pager = tabKey === 'alarm'
    ? taskPagerMap.value.alarm?.[filterKey]
    : taskPagerMap.value[tabKey];
  if (!pager || pager.firstLoading || pager.loading) return;

  pager.firstLoading = true;
  pager.hasMore = true;
  pager.page = 0;
  setPager(tabKey, pager, filterKey);

  try {
    const result = await fetchTaskPage(tabKey, 0);
    if (tabKey === 'alarm') {
      taskMap.value = {
        ...taskMap.value,
        alarm: {
          ...taskMap.value.alarm,
          [filterKey]: result.list,
        },
      };
    } else {
      taskMap.value = { ...taskMap.value, [tabKey]: result.list };
    }
    pager.total = result.total;
    pager.hasMore = result.hasMore;
    if (tabKey === 'todo') {
      workTabCountMap.value = {
        ...workTabCountMap.value,
        todo: result.total,
      };
      syncWorkTabCount(tabKey);
    }
    canAutoStickyByViewport.value = await checkCanFillViewport();
  } catch (e) {
    console.warn('reloadTasksFirstPage failed', tabKey, e);
    uni.showToast({ title: t('system.homeTaskRefreshFail'), icon: 'none', duration: 3000 });
  } finally {
    pager.firstLoading = false;
    setPager(tabKey, pager, filterKey);
  }
};

const onScrollToLower = () => {
  loadMoreTasks('scrolltolower');
};

const onLoadMoreClick = () => {
  loadMoreTasks('click');
};

const onMessageFilterClick = async filterKey => {
  if (activeMessageFilter.value === filterKey) return;
  activeMessageFilter.value = filterKey;
  await reloadTasksFirstPage('alarm');
  await nextTick();
  canAutoStickyByViewport.value = await checkCanFillViewport();
};

const workTabsBgStyle = computed(() => {
  const map = {
    urgent: '/static/image/home/tab-selected-L.png',
    todo: '/static/image/home/tab-selected-M.png',
    alarm: '/static/image/home/tab-selected-R.png',
  };
  const bg = map[activeWorkTab.value] || map.urgent;
  return {
    backgroundImage: `url(${bg})`,
    backgroundSize: '100% 100%',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center',
  };
});
const lowerContainerStyle = computed(() => {
  const extra = isLowerOverlapExpanded.value ? LOWER_OVERLAP_RPX : 0;
  const y = -(LOWER_BASE_OFFSET_RPX + extra);
  return {
    marginTop: `${y}rpx`,
  };
});

const lowerPullIconStyle = computed(() => {
  const deg = isLowerOverlapExpanded.value ? 0 : 180;
  return {
    transform: `rotate(${deg}deg)`,
  };
});

const toggleLowerOverlap = async () => {
  isLowerOverlapExpanded.value = !isLowerOverlapExpanded.value;
  await nextTick();
  await measureWorkTabsPosition();
};

const onPageScroll = event => {
  // scroll-view 滚动事件主流程：
  // 1) 实时记录当前滚动值，供吸顶阈值计算与位置测量复用；
  // 2) 根据“进入阈值 / 退出阈值”决定 work tabs 是否吸顶；
  // 3) 使用滞回（enterAt 与 exitAt 之间留缓冲）避免边界抖动闪烁。
  const top = event?.detail?.scrollTop || 0;
  currentScrollTop.value = top;

  // 切 tab 正在进行数据切换时，不执行吸顶状态切换：
  // 避免骨架/数据替换瞬间高度变化，导致 fixed 状态被错误释放。
  if (isTabSwitching.value) {
    return;
  }

  // 进入吸顶阈值：tabs 锚点滚动到顶部导航下方时吸顶。
  const enterAt = workTabsTriggerTop.value;
  // 退出吸顶阈值缓冲：向上回滚时要比 enterAt 更小一段距离才释放 fixed。
  // 这个“滞回区间”可以避免 top 在临界点附近来回波动导致频繁切换。
  const exitGap = 12;
  const exitAt = Math.max(0, enterAt - exitGap);

  if (isWorkTabsFixed.value) {
    // 已吸顶状态：仅在回滚到退出阈值以内时释放，其他情况保持 fixed。
    if (top <= exitAt) {
      isWorkTabsFixed.value = false;
    }
    return;
  }

  // 未吸顶状态：达到进入阈值后切为 fixed。
  if (top >= enterAt && canAutoStickyByViewport.value) {
    isWorkTabsFixed.value = true;
  }
};

const checkCanFillViewport = () => {
  return new Promise(resolve => {
    uni
      .createSelectorQuery()
      .select('#home-fixed-topbar')
      .boundingClientRect()
      .select('#work-tabs-sticky')
      .boundingClientRect()
      .select('.task-list')
      .boundingClientRect()
      .exec(res => {
        const topbarHeight = res?.[0]?.height || 0;
        const taskListHeight = res?.[2]?.height || 0;
        const windowHeight = uni.getSystemInfoSync().windowHeight || 0;
        const availableHeight = Math.max(0, windowHeight - topbarHeight);
        // 吸顶触发口径：仅按 tablist（任务列表）高度判定，不再叠加 tabs 高度
        resolve(taskListHeight >= availableHeight);
      });
  });
};

const scrollTabsToTop = async () => {
  scrollIntoViewId.value = 'work-tabs-anchor';
  await nextTick();
  await new Promise(resolve => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
      return;
    }
    resolve();
  });
  scrollIntoViewId.value = '';
};

const onWorkTabClick = async tabKey => {
  if (activeWorkTab.value === tabKey) return;
  const wasFixedBeforeSwitch = isWorkTabsFixed.value;
  isTabSwitching.value = true;
  activeWorkTab.value = tabKey;
  try {
    // 切 tab 时列表不清空，骨架覆盖加载，加载完成后再做吸顶/位置校正
    await reloadTasksFirstPage(tabKey);

    await nextTick();
    await new Promise(resolve => {
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => resolve());
        return;
      }
      resolve();
    });

    if (wasFixedBeforeSwitch) {
      const canFillViewport = await checkCanFillViewport();
      if (!canFillViewport) {
        isWorkTabsFixed.value = false;
        await measureWorkTabsPosition();
        return;
      }
      // 切换前已吸顶：保持吸顶语义，确保锚点仍位于顶部
      await scrollTabsToTop();
      isWorkTabsFixed.value = true;
      await measureWorkTabsPosition();
      return;
    }

    // 切换前未吸顶：保持当前位置，仅更新后续滚动判定阈值
    if (!isWorkTabsFixed.value) {
      await measureWorkTabsPosition();
      const canFillViewport = await checkCanFillViewport();
      if (canFillViewport) {
        await scrollTabsToTop();
      }
    }
  } finally {
    isTabSwitching.value = false;
  }
};

const measureWorkTabsPosition = () => {
  return new Promise(resolve => {
    if (isWorkTabsFixed.value) {
      resolve();
      return;
    }
    uni
      .createSelectorQuery()
      .select('#home-fixed-topbar')
      .boundingClientRect()
      .select('#work-tabs-anchor')
      .boundingClientRect()
      .exec(res => {
        const topbarHeight = res?.[0]?.height || 0;
        const anchorTop = res?.[1]?.top || 0;
        workTabsFixedTopPx.value = topbarHeight;
        workTabsTriggerTop.value = Math.max(
          0,
          currentScrollTop.value + anchorTop - topbarHeight
        );
        resolve();
      });
  });
};

const workTabsFixedStyle = computed(() => {
  if (!isWorkTabsFixed.value) return {};
  return {
    top: `${workTabsFixedTopPx.value}px`,
  };
});

/**
 * 语言切换时，重建首页 tab 文案。
 */
watch(
  () => locale.value,
  () => {
    activeDashboardName.value = activeDashboardNameKey.value
      ? t(activeDashboardNameKey.value)
      : activeDashboardName.value;
    workTabs.value = (workTabs.value || []).map(tab => ({
      ...tab,
      label: tab.labelKey ? t(tab.labelKey) : tab.label,
    }));
    reportList.value = mapHomeReportItems();
  }
);

// 每次进入/回到首页都拉一次常用菜单（从更多功能保存后 navigateBack 不会走 onMounted）
onShow(() => {
  if (!ensureValidSession()) return;
  loadDeskMenus();
  syncMessageSummaryCounts();
});

// 首页待办首屏数据使用页面生命周期；布局测量仍保留在 mounted 阶段。
onLoad(async () => {
  if (!ensureValidSession()) return;
  await reloadTasksFirstPage(activeWorkTab.value);
});

onMounted(() => {
  measureWorkTabsPosition();
});
</script>

<style lang="scss" scoped>
.home-page {
  position: relative;
  height: calc(100vh - var(--window-bottom));
  background-repeat: no-repeat;
  background-size: 100% 400px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.home-top-bar-wrap {
  background: linear-gradient(180deg, #1779FF 0%, #35E7FC 50%, #ffffff 100%);
  width: 100%;
  height: 600rpx;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  overflow: hidden;
  pointer-events: none;
}

.home-dev-status-bar-mock {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 30;
  height: var(--status-bar-height, 0px);
  overflow: hidden;
  pointer-events: none;
}

.page-scroll {
  flex: 1;
  overflow: hidden;
  overscroll-behavior: contain;
  touch-action: pan-y;
}

.lower-wrap {
  position: relative;
  z-index: 2;
}

.lower-pull-handle {
  width: 36rpx;
  height: 36rpx;
  margin: 0 auto 10rpx;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.lower-pull-icon {
  width: 36rpx;
  height: 36rpx;
  transition: transform 0.2s ease;
}

.lower-container {
  position: relative;
  border-radius: 32rpx 32rpx 0 0;
  background: $appBgColor;
  min-height: calc(100vh - var(--status-bar-height, 0px) - 56px - 40px);
}

.page-bottom-space {
  height: calc(20rpx + env(safe-area-inset-bottom));
}

:deep(.u-popup) {
  flex: none;
}
</style>
