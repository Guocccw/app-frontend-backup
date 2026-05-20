<template>
  <view class="home-page">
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
import { onShow } from '@dcloudio/uni-app';
import { useI18n } from 'vue-i18n';
import HomeTopBar from './components/home-top-bar.vue';
import HomeDashboardCard from './components/home-dashboard-card.vue';
import HomeDashboardDrawer from './components/home-dashboard-drawer.vue';
import HomeFeatureSection from './components/home-feature-section.vue';
import HomeReportSection from './components/home-report-section.vue';
import HomeWorkSection from './components/home-work-section.vue';
import { collectReportMenuNosFromAuthorizedTree } from '../../utils/desk-menu-split.js';
import {
  collectAuthorizedLeafMenuDtos,
  deskMenuRowsToFeatures,
  normalizeDeskMenusApiResult,
} from '../../utils/function-menu.js';
import {
  enrichDeskMenuFeatureItem,
  navigateAppFeaturePage,
} from '../../config/app-function-menu-registry.js';

const { t, locale } = useI18n();

const FIXED_HOME_REPORT_LIST = [
  {
    key: 'production-record-report',
    label: '生产记录',
    icon: '/static/image/home-report/report-1.png',
    reportTitle: '生产记录报表',
    rootMenuNo: 'productionRecordReport',
    url: '',
  },
  {
    key: 'electricity-report',
    label: '电量报表',
    icon: '/static/image/home-report/report-2.png',
    reportTitle: '电量报表',
    rootMenuNo: 'electricityReport',
    url: '',
  },
  {
    key: 'patrol-report',
    label: '巡检报表',
    icon: '/static/image/home-report/report-3.png',
    reportTitle: '巡检报表',
    rootMenuNo: 'patrolReport',
    url: '',
  },
  {
    key: 'quality-report',
    label: '品质报表',
    icon: '/static/image/home-report/report-4.png',
    reportTitle: '品质报表',
    rootMenuNo: 'qualityReport',
    url: '',
  },
  {
    key: 'report-query',
    label: '报表查询',
    icon: '/static/image/home-report/report-5.png',
    url: '',
  },
];

/** lower 相对默认位置再上移，遮盖 top-hero 底部（rpx） */
const LOWER_OVERLAP_RPX = 230;
/** 与驾驶舱衔接的基准上移（rpx），与原 lower-container 一致 */
const LOWER_BASE_OFFSET_RPX = 112;

const isLowerOverlapExpanded = ref(false);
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
  activeDashboardName.value =
    payload.dashboardName || activeDashboardName.value;
  syncDashboardMetrics(payload);
};
/** 常用功能本地 demo：接口失败或无「已上桌面」项时继续展示，便于开发与联调前预览 */
const createFeatureDemoList = () => [
  {
    key: '1',
    label: t('system.homeFeatureDeviceBoard'),
    icon: '/static/image/menu/feature-1.png',
    isDemo: true,
  },
  {
    key: '2',
    label: t('system.homeFeatureDeviceReport'),
    icon: '/static/image/menu/feature-2.png',
    isDemo: true,
  },
  {
    key: '3',
    label: t('system.homeFeatureDeviceMaintenance'),
    icon: '/static/image/menu/feature-3.png',
    isDemo: true,
  },
  {
    key: '4',
    label: t('system.homeFeatureHazardManagement'),
    icon: '/static/image/menu/feature-4.png',
    isDemo: true,
    appRegistryMatched: true,
    appNavigateUrl: '/pages/hidden-danger-manage/hidden-danger-manage',
    url: '/pages/hidden-danger-manage/hidden-danger-manage',
  },
  {
    key: '5',
    label: t('system.homeFeatureDeviceAlarm'),
    icon: '/static/image/menu/feature-5.png',
    isDemo: true,
  },
  {
    key: '6',
    label: t('system.homeFeatureDeviceRepair'),
    icon: '/static/image/menu/feature-6.png',
    isDemo: true,
  },
  {
    key: '7',
    label: t('system.homeFeatureDeviceReport'),
    icon: '/static/image/menu/feature-7.png',
    isDemo: true,
  },
  {
    key: '8',
    label: t('system.homeFeatureDeviceCockpit'),
    icon: '/static/image/menu/feature-8.png',
    isDemo: true,
  },
  {
    key: '9',
    label: t('system.homeFeatureProductionMonitor'),
    icon: '/static/image/menu/feature-9.png',
    isDemo: true,
  },
  {
    key: '10',
    label: t('system.homeFeatureStatAnalysis'),
    icon: '/static/image/menu/feature-10.png',
    isDemo: true,
  },
  {
    key: '11',
    label: t('system.homeFeatureStatAnalysis'),
    icon: '/static/image/menu/feature-10.png',
    isDemo: true,
  },
  {
    key: 'energy',
    label: t('energy.pageTitle'),
    icon: '/static/image/menu/feature-1.png',
    isDemo: true,
    url: '/pages/energy/energy-overview',
  },
];

const featureList = ref(createFeatureDemoList().map(item => ({ ...item })));

const appendProductionEntries = items => {
  const rows = Array.isArray(items) ? [...items] : [];
  const productionEntries = [
    {
      key: 'appProductionPanel',
      label: t('system.homeFeatureProductionPanel'),
      menuNo: 'appProductionPanel',
    },
    {
      key: 'appProductionMonitor',
      label: t('system.homeFeatureProductionMonitor'),
      menuNo: 'appProductionMonitor',
    },
  ];
  for (const entry of [...productionEntries].reverse()) {
    const aliases =
      entry.menuNo === 'appProductionPanel'
        ? ['appProductionPanel', 'productionPanel']
        : [entry.menuNo];
    const exists = rows.some(item => aliases.includes(String(item?.menuNo || '')));
    if (!exists) {
      rows.unshift(enrichDeskMenuFeatureItem(entry, t));
    }
  }
  return rows;
};

/**
 * 拉取 getDeskMenus + getAuthorizedMenus4App：
 * - 常用：桌面偏好为主，空时用授权树叶子兜底；
 * - 报表中心：产品固定 5 个前端入口，不由后端菜单动态生成。
 */
const loadDeskMenus = async () => {
  try {
    const [deskResult, treeResult] = await Promise.allSettled([
      uni.$API.login.getDeskMenus(),
      uni.$API.login.getAuthorizedMenus4App(),
    ]);

    let reportNoSet = null;
    let treeRoots = [];
    if (treeResult.status === 'fulfilled') {
      treeRoots = Array.isArray(treeResult.value?.data)
        ? treeResult.value.data
        : [];
      reportNoSet = collectReportMenuNosFromAuthorizedTree(treeRoots);
    } else {
      console.warn('getAuthorizedMenus4App failed (home desk split)', treeResult.reason);
    }

    let deskRows = [];
    if (deskResult.status === 'fulfilled') {
      deskRows = normalizeDeskMenusApiResult(deskResult.value);
      // 桌面偏好未保存时接口常返回空数组；此时用授权树叶子兜底，保证首页能看到后端授权菜单
      if (
        deskRows.length === 0 &&
        treeResult.status === 'fulfilled' &&
        treeRoots.length > 0
      ) {
        deskRows = collectAuthorizedLeafMenuDtos(treeRoots);
      }
      featureList.value = appendProductionEntries(
        deskRows.length > 0
          ? deskMenuRowsToFeatures(deskRows, reportNoSet).map(item =>
              enrichDeskMenuFeatureItem(item, t)
            )
          : createFeatureDemoList()
      );
    } else {
      console.warn('getDeskMenus failed', deskResult.reason);
      featureList.value = appendProductionEntries(createFeatureDemoList());
      const msg =
        deskResult.reason?.message ||
        deskResult.reason?.msg ||
        t('system.homeFeatureLoadFail');
      uni.showToast({ title: msg, icon: 'none', duration: 3000 });
    }

    reportList.value = FIXED_HOME_REPORT_LIST.map(item => ({ ...item }));
  } catch (e) {
    console.warn('loadDeskMenus failed', e);
    featureList.value = appendProductionEntries(createFeatureDemoList());
    reportList.value = FIXED_HOME_REPORT_LIST.map(item => ({ ...item }));
  }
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
  if (item?.rootMenuNo) {
    uni.navigateTo({
      url: `/pages/report/report-menu?key=${encodeURIComponent(item.key || '')}&title=${encodeURIComponent(item.reportTitle || item.label || '报表')}&rootMenuNo=${encodeURIComponent(item.rootMenuNo)}`,
    });
    return;
  }
  if (item?.url) {
    uni.navigateTo({
      url: `/pages/common/landscapeIframePage?title=${encodeURIComponent(item.label || '报表')}&url=${encodeURIComponent(item.url)}&showBall=false`,
    });
    return;
  }
  uni.showToast({
    title: `${item?.label || '报表'}地址未配置`,
    icon: 'none',
    duration: 2000,
  });
};
const onHomeSearchClick = () => {
  uni.switchTab({
    url: '/pages/ai/ai',
  });
};
/** 报表中心：产品固定 5 个前端入口，不再由后端授权树动态生成。 */
const reportList = ref(FIXED_HOME_REPORT_LIST.map(item => ({ ...item })));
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
    activeDashboardName.value = t('system.homeDashboardComposite');
    workTabs.value = (workTabs.value || []).map(tab => ({
      ...tab,
      label: tab.labelKey ? t(tab.labelKey) : tab.label,
    }));
  }
);

// 每次进入/回到首页都拉一次常用菜单（从更多功能保存后 navigateBack 不会走 onMounted）
onShow(() => {
  loadDeskMenus();
  syncMessageSummaryCounts();
});

onMounted(async () => {
  measureWorkTabsPosition();
  await reloadTasksFirstPage(activeWorkTab.value);
});
</script>

<style lang="scss" scoped>
.home-page {
  height: calc(100vh - var(--window-bottom));
  background: linear-gradient(180deg, #1f86f4 0%, #2f7ff7 18%, #eef3f7 34%, #eef3f7 100%);
  overflow: hidden;
  display: flex;
  flex-direction: column;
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
  background: #eef3f7;
}

.page-bottom-space {
  height: calc(20rpx + env(safe-area-inset-bottom));
}

:deep(.u-popup) {
  flex: none;
}
</style>
