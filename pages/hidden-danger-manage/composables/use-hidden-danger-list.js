import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { HIDDEN_DANGER_LIST_REFRESH_KEY } from '../utils/add-hidden-danger-constants.js';
import {
  TAB_PROCESS_TODO_MAP,
  createDefaultHiddenDangerTabs,
  createHiddenDangerStatusFilterOptions,
} from '../utils/hidden-danger-list-constants.js';
import {
  formatTabBadge,
  getStatusLabel,
  normalizeBugReportItem,
  parseBugReportRows,
} from '../utils/hidden-danger-list-format.js';
import {
  buildBugReportCountParams,
  buildBugReportListParams,
} from '../utils/hidden-danger-list-query.js';
import {
  navigateToBugReportDetail,
  navigateToCreateBugReport,
} from '../utils/hidden-danger-list-nav.js';

/** 隐患列表页：Tab、搜索、筛选、分页与列表加载 */
export function useHiddenDangerList(orgId) {
  const { t: $t } = useI18n();

  const searchKeyword = ref('');
  const activeTabIndex = ref(0);
  const activeTabKey = ref('waitForMeNum');
  const refresherTriggered = ref(false);
  const filterVisible = ref(false);
  const draftStatuses = ref([]);
  const appliedStatuses = ref([]);

  const tabs = ref(createDefaultHiddenDangerTabs());
  const recordList = ref([]);
  const loading = ref(false);
  const loadMoreLoading = ref(false);
  const noMore = ref(false);
  const currentPage = ref(0);

  const statusOptions = createHiddenDangerStatusFilterOptions();
  const showCreateFab = computed(() => true);

  const isDraftStatusActive = value => {
    if (value === 'all') {
      return draftStatuses.value.length === 0;
    }
    return draftStatuses.value.includes(value);
  };

  const getQueryContext = () => ({
    orgId: orgId.value,
    activeTabKey: activeTabKey.value,
    searchKeyword: searchKeyword.value,
    appliedStatuses: appliedStatuses.value,
  });

  const fetchBugReportWorkFlowCountStateNum = async () => {
    if (!orgId.value) {
      return;
    }
    try {
      const params = buildBugReportCountParams(getQueryContext());
      const res =
        await API.hiddenDanger.getBugReportWorkFlowCountStateNum(params);
      if (res.status === 'success' && res.data) {
        tabs.value.forEach(tab => {
          tab.badge = formatTabBadge(res.data[tab.key]);
        });
      }
    } catch (error) {
      console.error('[隐患记录] 统计数量失败:', error);
    }
  };

  const getHiddenDangerList = async (isRefresh = false) => {
    if (!orgId.value) {
      recordList.value = [];
      return;
    }
    if (isRefresh) {
      currentPage.value = 0;
      noMore.value = false;
    } else if (loading.value || loadMoreLoading.value || noMore.value) {
      return;
    }
    if (currentPage.value === 0) {
      loading.value = true;
    } else {
      loadMoreLoading.value = true;
    }
    try {
      const params = buildBugReportListParams(
        getQueryContext(),
        currentPage.value
      );
      const res = await API.shiftHandover.getBugReports(params);
      const rawList = parseBugReportRows(res);
      const list = rawList.map(normalizeBugReportItem);
      if (isRefresh || currentPage.value === 0) {
        recordList.value = list;
      } else {
        recordList.value = [...recordList.value, ...list];
      }
      const pageable = res.pageable || {};
      const totalPages = pageable.totalPages ?? 0;
      noMore.value =
        pageable.last === true ||
        list.length < params.page.size ||
        (totalPages > 0 && currentPage.value >= totalPages - 1);
      if (Number.isFinite(Number(pageable.number))) {
        currentPage.value = Number(pageable.number) + 1;
      } else if (list.length >= params.page.size) {
        currentPage.value += 1;
      }
    } catch (error) {
      console.error('[隐患记录] 列表加载失败:', error);
      uni.showToast({ title: $t('ehs.hiddenDanger.loadListFailed'), icon: 'none' });
      if (currentPage.value === 0) {
        recordList.value = [];
      }
      if (isRefresh) {
        noMore.value = true;
      }
    } finally {
      loading.value = false;
      loadMoreLoading.value = false;
    }
  };

  const onTabChange = (tab, index) => {
    if (activeTabIndex.value === index) {
      return;
    }
    activeTabIndex.value = index;
    activeTabKey.value = tab.key;
    getHiddenDangerList(true);
  };

  const onSearchConfirm = () => {
    getHiddenDangerList(true);
  };

  const onScanTap = () => {
    uni.scanCode({
      scanType: ['qrCode'],
      success: res => {
        searchKeyword.value = res.result;
        getHiddenDangerList(true);
      },
      fail: error => {
        uni.showToast({ title: error.errMsg, icon: 'none' });
      },
    });
  };

  const onFilterTap = () => {
    if (filterVisible.value) {
      closeFilter();
      return;
    }

    draftStatuses.value = [...appliedStatuses.value];
    filterVisible.value = true;
  };

  const closeFilter = () => {
    filterVisible.value = false;
  };

  const onSelectStatus = value => {
    if (value === 'all') {
      draftStatuses.value = [];
      return;
    }
    const list = [...draftStatuses.value];
    const index = list.indexOf(value);
    if (index >= 0) {
      list.splice(index, 1);
    } else {
      list.push(value);
    }
    draftStatuses.value = list;
  };

  const onFilterReset = () => {
    draftStatuses.value = [];
  };

  const onFilterConfirm = () => {
    appliedStatuses.value = [...draftStatuses.value];
    filterVisible.value = false;
    getHiddenDangerList(true);
  };

  const onCardClick = item => {
    const processTodo = TAB_PROCESS_TODO_MAP[activeTabKey.value];
    navigateToBugReportDetail(item, processTodo ?? '2');
  };

  const onCreateTap = () => {
    navigateToCreateBugReport();
  };

  const onPullRefresh = async () => {
    refresherTriggered.value = true;
    try {
      await Promise.all([
        fetchBugReportWorkFlowCountStateNum(),
        getHiddenDangerList(true),
      ]);
    } finally {
      refresherTriggered.value = false;
    }
  };

  const onRefreshRestore = () => {
    refresherTriggered.value = false;
  };

  const loadMore = async () => {
    if (noMore.value || loadMoreLoading.value || loading.value) {
      return;
    }
    await getHiddenDangerList(false);
  };

  const initHiddenDangerListPage = () => {
    fetchBugReportWorkFlowCountStateNum();
    getHiddenDangerList(true);
  };

  const refreshHiddenDangerListIfNeeded = () => {
    const needRefresh = uni.getStorageSync(HIDDEN_DANGER_LIST_REFRESH_KEY);
    if (!needRefresh) {
      return;
    }
    uni.removeStorageSync(HIDDEN_DANGER_LIST_REFRESH_KEY);
    fetchBugReportWorkFlowCountStateNum();
    getHiddenDangerList(true);
  };

  return {
    searchKeyword,
    activeTabIndex,
    refresherTriggered,
    filterVisible,
    tabs,
    recordList,
    loading,
    loadMoreLoading,
    noMore,
    statusOptions,
    showCreateFab,
    isDraftStatusActive,
    getStatusLabel,
    onTabChange,
    onSearchConfirm,
    onScanTap,
    onFilterTap,
    closeFilter,
    onSelectStatus,
    onFilterReset,
    onFilterConfirm,
    onCardClick,
    onCreateTap,
    onPullRefresh,
    onRefreshRestore,
    loadMore,
    initHiddenDangerListPage,
    refreshHiddenDangerListIfNeeded,
  };
}

