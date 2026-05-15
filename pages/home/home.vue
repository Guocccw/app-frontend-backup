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
          <home-report-section :report-list="reportList" />
          <home-work-section :work-tabs="workTabs" :active-work-tab="activeWorkTab" :active-tasks="activeTasks"
            :is-work-tabs-fixed="isWorkTabsFixed" :work-tabs-fixed-style="workTabsFixedStyle"
            :work-tabs-bg-style="workTabsBgStyle" :load-more-status="loadMoreStatus"
            :is-first-page-loading="isTaskFirstPageLoading" @tab-click="onWorkTabClick" @load-more="onLoadMoreClick" />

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
import { resolveMenuIconPath } from '../../utils/menu-icon.js';

const { t, locale } = useI18n();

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

/**
 * 将 getDeskMenus 返回的 SysMenuDTO 转为首页宫格项；仅展示已上桌面且有效的菜单。
 */
const mapDeskMenusToFeatureItems = rows => {
  return (rows || [])
    .filter(
      item =>
        item &&
        item.isValid !== false &&
        item.isOnDesk === true &&
        (item.menuName || item.shortName)
    )
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    .map(item => ({
      key: String(item.id ?? item.uuid ?? item.menuNo ?? ''),
      label: item.menuName || item.shortName || '',
      icon: resolveMenuIconPath(item.menuIcon),
      menuHref: item.menuHref,
      menuNo: item.menuNo,
      uuid: item.uuid,
    }))
    .filter(item => item.key);
};

/** 拉取桌面常用菜单；成功且存在已上桌面项则覆盖列表，否则保留 demo */
const loadDeskMenus = async () => {
  try {
    const res = await uni.$API.login.getDeskMenus();
    const rows = Array.isArray(res?.data) ? res.data : [];
    const mapped = mapDeskMenusToFeatureItems(rows);
    if (mapped.length > 0) {
      featureList.value = mapped;
    }
  } catch (e) {
    console.warn('getDeskMenus failed', e);
    const msg = e?.message || e?.msg || t('system.homeFeatureLoadFail');
    uni.showToast({ title: msg, icon: 'none', duration: 3000 });
  }
};
const onCommonFeatureAction = () => {
  console.log('onCommonFeatureAction');
  uni.navigateTo({
    url: '/pages/home/function-list',
  });
};
const onFeatureItemClick = item => {
  console.log('onFeatureItemClick', item);
  if (item?.url) {
    uni.navigateTo({ url: item.url });
  }
};
const onHomeSearchClick = () => {
  uni.navigateTo({
    url: '/pages/ai-search/ai-search',
  });
};
const createReportDemoList = () => [
  {
    key: '1',
    label: t('system.homeReportMonthlyFinance'),
    icon: '/static/image/home-report/report-1.png',
  },
  {
    key: '2',
    label: t('system.homeReportFinanceStatement'),
    icon: '/static/image/home-report/report-2.png',
  },
  {
    key: '3',
    label: t('system.homeReportRevenueSales'),
    icon: '/static/image/home-report/report-3.png',
  },
  {
    key: '4',
    label: t('system.homeReportSalesDaily'),
    icon: '/static/image/home-report/report-4.png',
  },
  {
    key: '5',
    label: t('system.homeReportFinanceYearOnYear'),
    icon: '/static/image/home-report/report-5.png',
  },
];
const reportList = ref(createReportDemoList());
const workTabs = ref([
  {
    key: 'urgent',
    labelKey: 'system.homeWorkTabUrgent',
    label: t('system.homeWorkTabUrgent'),
    count: 10,
  },
  {
    key: 'todo',
    labelKey: 'system.homeWorkTabTodo',
    label: t('system.homeWorkTabTodo'),
    count: 5,
  },
  {
    key: 'alarm',
    labelKey: 'system.homeWorkTabAlarm',
    label: t('system.homeWorkTabAlarm'),
    count: 3,
  },
]);
const TASK_MAP_DEMO = {
  urgent: [
    {
      key: 'u1',
      titleKey: 'system.homeTaskTitleFactoryQualityRecord',
      nodeKey: 'system.homeTaskNodeFirstReview',
      owner: '徐丽',
      time: '2026.3.12 12:30:00',
    },
    {
      key: 'u2',
      titleKey: 'system.homeTaskTitleDeviceInspectionRecord',
      nodeKey: 'system.homeTaskNodeFirstReview',
      owner: '徐丽',
      time: '2026.3.12 12:30:00',
    },
    {
      key: 'u3',
      titleKey: 'system.homeTaskTitleDeviceInspectionLong',
      nodeKey: 'system.homeTaskNodeFirstReview',
      owner: '徐三三',
      time: '2026.3.12 12:30:00',
    },
    {
      key: 'u4',
      titleKey: 'system.homeTaskTitleRawMaterialReview',
      nodeKey: 'system.homeTaskNodeSecondReview',
      owner: '李敏',
      time: '2026.3.12 13:05:00',
    },
    {
      key: 'u5',
      titleKey: 'system.homeTaskTitleKilnEnergyConfirm',
      nodeKey: 'system.homeTaskNodePendingConfirm',
      owner: '周涛',
      time: '2026.3.12 13:26:00',
    },
    {
      key: 'u6',
      titleKey: 'system.homeTaskTitleInspectionExceptionClose',
      nodeKey: 'system.homeTaskNodeProcessing',
      owner: '王浩',
      time: '2026.3.12 14:10:00',
    },
    {
      key: 'u7',
      titleKey: 'system.homeTaskTitleShiftRecordSupplement',
      nodeKey: 'system.homeTaskNodeSecondReview',
      owner: '赵倩',
      time: '2026.3.12 14:32:00',
    },
    {
      key: 'u8',
      titleKey: 'system.homeTaskTitleClinkerInventoryApprove',
      nodeKey: 'system.homeTaskNodeFirstReview',
      owner: '陈超',
      time: '2026.3.12 15:08:00',
    },
  ],
  todo: [
    {
      key: 't1',
      titleKey: 'system.homeTaskTitleContractApproval',
      nodeKey: 'system.homeTaskNodeSecondReview',
      owner: '张伟',
      time: '2026.3.12 09:30:00',
    },
    {
      key: 't2',
      titleKey: 'system.homeTaskTitleLeaveApproval',
      nodeKey: 'system.homeTaskNodeDepartmentApproval',
      owner: '王敏',
      time: '2026.3.12 10:10:00',
    },
    {
      key: 't3',
      titleKey: 'system.homeTaskTitlePurchaseSealApply',
      nodeKey: 'system.homeTaskNodeLegalReview',
      owner: '刘洋',
      time: '2026.3.12 10:45:00',
    },
    {
      key: 't4',
      titleKey: 'system.homeTaskTitleMonthlyReimbursement',
      nodeKey: 'system.homeTaskNodeFinanceReview',
      owner: '孙悦',
      time: '2026.3.12 11:20:00',
    },
    {
      key: 't5',
      titleKey: 'system.homeTaskTitleProjectChangeReview',
      nodeKey: 'system.homeTaskNodePendingSign',
      owner: '马强',
      time: '2026.3.12 11:55:00',
    },
  ],
  alarm: [
    {
      key: 'a1',
      titleKey: 'system.homeTaskTitleKilnTailTempAlarm',
      nodeKey: 'system.homeTaskNodePendingConfirm',
      ownerKey: 'system.homeTaskOwnerSystem',
      time: '2026.3.12 08:20:00',
    },
    {
      key: 'a2',
      titleKey: 'system.homeTaskTitlePowerOverThresholdAlarm',
      nodeKey: 'system.homeTaskNodePendingConfirm',
      ownerKey: 'system.homeTaskOwnerSystem',
      time: '2026.3.12 07:58:00',
    },
  ],
};

const toTaskDisplayItem = item => ({
  ...item,
  title: item.titleKey ? t(item.titleKey) : item.title,
  node: item.nodeKey ? t(item.nodeKey) : item.node,
  owner: item.ownerKey ? t(item.ownerKey) : item.owner,
});

const createTaskMapDemo = () => ({
  urgent: (TASK_MAP_DEMO.urgent || []).map(item => ({ ...item })),
  todo: (TASK_MAP_DEMO.todo || []).map(item => ({ ...item })),
  alarm: (TASK_MAP_DEMO.alarm || []).map(item => ({ ...item })),
});

const taskMap = ref({
  ...createTaskMapDemo(),
});

const activeTasks = computed(() => {
  const rows = taskMap.value[activeWorkTab.value] || [];
  return rows.map(toTaskDisplayItem);
});
const canAutoStickyByViewport = ref(false);

/**
 * Tab 列表触底上拉加载更多（当前为 mock 追加；后续接 API 只替换 loadMoreTasks 内部取数）
 */
const TASK_PAGE_SIZE = 10;
const TASK_MAX_TOTAL = 30;
const taskPagerMap = ref({
  urgent: { loading: false, hasMore: true, firstLoading: false },
  todo: { loading: false, hasMore: true, firstLoading: false },
  alarm: { loading: false, hasMore: true, firstLoading: false },
});

const isTaskFirstPageLoading = computed(() => {
  const pager = taskPagerMap.value[activeWorkTab.value] || {};
  return pager.firstLoading === true;
});

const loadMoreStatus = computed(() => {
  const pager = taskPagerMap.value[activeWorkTab.value] || {};
  if (pager.firstLoading) return 'loading';
  if (pager.loading) return 'loading';
  if (pager.hasMore === false) return 'nomore';
  return 'loadmore';
});

const syncWorkTabCount = tabKey => {
  const list = taskMap.value[tabKey] || [];
  const idx = (workTabs.value || []).findIndex(t => t.key === tabKey);
  if (idx < 0) return;
  workTabs.value[idx] = { ...workTabs.value[idx], count: list.length };
};

const genMoreTasks = (tabKey, count) => {
  const now = Date.now();
  const src = (taskMap.value[tabKey] || []).slice(0, 3);
  const base = src.length > 0 ? src : [];
  const out = [];
  for (let i = 0; i < count; i++) {
    const t = base[i % Math.max(1, base.length)] || {};
    out.push({
      ...t,
      key: `${tabKey}_${now}_${i}`,
      title: t.title ? `${t.title}` : t('system.homeTaskNewTask'),
    });
  }
  return out;
};

const loadMoreTasks = async (reason = 'scrolltolower') => {
  const tabKey = activeWorkTab.value;
  const pager = taskPagerMap.value[tabKey];
  if (!pager || pager.firstLoading || pager.loading || pager.hasMore === false)
    return;

  // 关键：避免触底事件频繁触发导致并发加载
  pager.loading = true;
  taskPagerMap.value = { ...taskPagerMap.value, [tabKey]: { ...pager } };

  try {
    await new Promise(resolve => setTimeout(resolve, 350));
    const list = taskMap.value[tabKey] || [];
    const remaining = Math.max(0, TASK_MAX_TOTAL - list.length);
    const addCount = Math.min(TASK_PAGE_SIZE, remaining);
    if (addCount <= 0) {
      pager.hasMore = false;
      return;
    }
    const more = genMoreTasks(tabKey, addCount);
    taskMap.value = {
      ...taskMap.value,
      [tabKey]: [...list, ...more],
    };
    syncWorkTabCount(tabKey);
    if ((taskMap.value[tabKey] || []).length >= TASK_MAX_TOTAL) {
      pager.hasMore = false;
    }
    canAutoStickyByViewport.value = await checkCanFillViewport();
  } catch (e) {
    console.warn('loadMoreTasks failed', reason, e);
    uni.showToast({ title: t('system.homeTaskLoadMoreFail'), icon: 'none', duration: 3000 });
  } finally {
    pager.loading = false;
    taskPagerMap.value = { ...taskPagerMap.value, [tabKey]: { ...pager } };
  }
};

/**
 * 重新查询当前 tab 的第一页数据：切 tab 或业务要求刷新时调用。
 * 关键：第一页用骨架屏承接加载，避免直接展示旧列表造成错觉。
 */
const reloadTasksFirstPage = async tabKey => {
  const pager = taskPagerMap.value[tabKey];
  if (!pager || pager.firstLoading || pager.loading) return;

  pager.firstLoading = true;
  pager.hasMore = true;
  taskPagerMap.value = { ...taskPagerMap.value, [tabKey]: { ...pager } };

  try {
    await new Promise(resolve => setTimeout(resolve, 450));
    const demo = (TASK_MAP_DEMO[tabKey] || []).map(item => ({ ...item }));
    const first = demo.slice(0, TASK_PAGE_SIZE);
    taskMap.value = { ...taskMap.value, [tabKey]: first };
    syncWorkTabCount(tabKey);
    pager.hasMore = demo.length > first.length;
    canAutoStickyByViewport.value = await checkCanFillViewport();
  } catch (e) {
    console.warn('reloadTasksFirstPage failed', tabKey, e);
    uni.showToast({ title: t('system.homeTaskRefreshFail'), icon: 'none', duration: 3000 });
  } finally {
    pager.firstLoading = false;
    taskPagerMap.value = { ...taskPagerMap.value, [tabKey]: { ...pager } };
  }
};

const onScrollToLower = () => {
  loadMoreTasks('scrolltolower');
};

const onLoadMoreClick = () => {
  loadMoreTasks('click');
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
 * 语言切换时，重建首页本地演示文案：
 * 1) 常用功能仅在仍为 demo 列表时重建，避免覆盖接口返回；
 * 2) 报表、tab、默认任务模板使用最新语言重新生成。
 */
watch(
  () => locale.value,
  () => {
    activeDashboardName.value = t('system.homeDashboardComposite');
    const isFeatureDemo = (featureList.value || []).every(item => item?.isDemo);
    if (isFeatureDemo) {
      featureList.value = createFeatureDemoList().map(item => ({ ...item }));
    }
    reportList.value = createReportDemoList();
    workTabs.value = (workTabs.value || []).map(tab => ({
      ...tab,
      label: tab.labelKey ? t(tab.labelKey) : tab.label,
    }));
    taskMap.value = createTaskMapDemo();
  }
);

onMounted(async () => {
  measureWorkTabsPosition();
  loadDeskMenus();
  reloadTasksFirstPage(activeWorkTab.value);
});
</script>

<style lang="scss" scoped>
.home-page {
  height: calc(100vh - var(--window-bottom));
  background-image: url('/static/image/home/bg.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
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
