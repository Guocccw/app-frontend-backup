
import { ref, computed, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { HIDDEN_DANGER_LIST_REFRESH_KEY } from '../utils/add-hidden-danger-constants.js';
import {
  TAB_PROCESS_TODO_MAP,
  createDefaultHiddenDangerTabs,
  createHiddenDangerStatusFilterOptions,
  HIDDEN_DANGER_LIST_PAGE_SIZE,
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
import { canCreateBugReport } from '../utils/hidden-danger-auth.js';

/** 隐患列表页：Tab、搜索、筛选与 z-paging 分页加载 */
export function useHiddenDangerList(orgId) {
  const { t } = useI18n();
  const userStore = userInfoStore();
  const userInfo = computed(() => userStore.userInfo || {});
  const menuPermissions = computed(() => userStore.menuPermissions || []);

  const searchKeyword = ref('');
  const activeTabIndex = ref(0);
  const activeTabKey = ref('waitForMeNum');
  const filterVisible = ref(false);
  const draftStatuses = ref([]);
  const appliedStatuses = ref([]);

  const tabs = ref(createDefaultHiddenDangerTabs());
  const recordList = ref([]);
  const listReady = ref(false);
  const pagingKey = ref(0);
  const pagingRef = ref(null);
  const pageSize = HIDDEN_DANGER_LIST_PAGE_SIZE;

  const statusOptions = createHiddenDangerStatusFilterOptions();
  /** 有登记权限且在「已发起」Tab 时展示新建（对齐归档 opBugRecord + inewlyCreatedNum） */
  const showCreateFab = computed(
    () =>
      activeTabKey.value === 'inewlyCreatedNum' &&
      canCreateBugReport(menuPermissions.value)
  );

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

  const getPagingInstance = () => {
    const paging = pagingRef.value;
    return paging && typeof paging.reload === 'function' ? paging : null;
  };

  const reloadPaging = () => {
    nextTick(() => {
      const paging = getPagingInstance();
      if (paging) {
        paging.reload().catch(() => {});
        return;
      }
      pagingKey.value += 1;
    });
  };

  const completePaging = rows => {
    const paging = pagingRef.value;
    if (!paging || typeof paging.complete !== 'function') return;
    paging.complete(rows);
  };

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

  const queryList = async (pageNo, pageSizeParam) => {
    if (!orgId.value) {
      completePaging([]);
      return;
    }

    // 首屏/下拉刷新时同步 Tab 角标
    if (pageNo === 1) {
      fetchBugReportWorkFlowCountStateNum();
    }

    try {
      const params = buildBugReportListParams(
        getQueryContext(),
        pageNo - 1
      );
      const res = await API.shiftHandover.getBugReports({
        ...params,
        page: {
          ...params.page,
          size: pageSizeParam || pageSize,
        },
      });
      const rawList = parseBugReportRows(res);
      const list = rawList.map(normalizeBugReportItem);
      completePaging(list);
    } catch (error) {
      console.error('[隐患记录] 列表加载失败:', error);
      showNoticeModal({ title: t('ehs.loadListFailed'), icon: 'none' });
      const paging = pagingRef.value;
      if (paging && typeof paging.complete === 'function') {
        paging.complete(false);
      }
    }
  };

  const onTabChange = (tab, index) => {
    if (activeTabIndex.value === index) {
      return;
    }
    activeTabIndex.value = index;
    activeTabKey.value = tab.key;
    reloadPaging();
  };

  const onSearchConfirm = () => {
    reloadPaging();
  };

  const onScanTap = () => {
    uni.scanCode({
      scanType: ['qrCode'],
      success: res => {
        searchKeyword.value = res.result;
        reloadPaging();
      },
      fail: error => {
        showNoticeModal({ title: error.errMsg, icon: 'none' });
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
    reloadPaging();
  };

  const onCardClick = item => {
    const processTodo = TAB_PROCESS_TODO_MAP[activeTabKey.value];
    navigateToBugReportDetail(item, processTodo ?? '2', userInfo.value);
  };

  const onCreateTap = () => {
    // 无登记权限：不跳转并提示（用例：点击提示「无权限」）
    if (!canCreateBugReport(menuPermissions.value)) {
      showNoticeModal({
        title: t('ehs.noPermission'),
        icon: 'none',
      });
      return;
    }
    navigateToCreateBugReport();
  };

  const initHiddenDangerListPage = () => {
    listReady.value = true;
  };

  const refreshHiddenDangerListIfNeeded = () => {
    const needRefresh = uni.getStorageSync(HIDDEN_DANGER_LIST_REFRESH_KEY);
    if (!needRefresh) {
      return;
    }
    uni.removeStorageSync(HIDDEN_DANGER_LIST_REFRESH_KEY);
    fetchBugReportWorkFlowCountStateNum();
    reloadPaging();
  };

  return {
    searchKeyword,
    activeTabIndex,
    filterVisible,
    tabs,
    recordList,
    listReady,
    pagingKey,
    pagingRef,
    pageSize,
    statusOptions,
    showCreateFab,
    isDraftStatusActive,
    getStatusLabel,
    queryList,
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
    initHiddenDangerListPage,
    refreshHiddenDangerListIfNeeded,
  };
}
