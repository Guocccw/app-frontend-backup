import { ref, computed } from 'vue';
import { API } from '@/api/index.js';
import { $t } from '@/locale';
import {
  createDefaultTabs,
  REPAIR_LIST_REFRESH_KEY,
  PAGE_SIZE,
  STATUS_OPTIONS,
} from '../utils/repair-list-constants.js';
import {
  normalizeRepairItem,
  formatBadge,
  normalizeStatusCode,
} from '../utils/repair-list-format.js';
import {
  buildListOrders,
  buildListConditionChildren,
  parseRepairRows,
} from '../utils/repair-list-query.js';

/**
 * 维修列表页：Tab、搜索、筛选、分页与列表加载
 * @param {import('vue').ComputedRef<string>} orgId
 * @param {object} batchCtx 批量模式上下文（与 useRepairBatch 共享状态）
 */
export function useRepairList(orgId, batchCtx) {
  const searchKeyword = ref('');
  const refresherTriggered = ref(false);
  const filterVisible = ref(false);
  const draftStatuses = ref([]);
  const appliedStatuses = ref([]);

  const tabs = ref(createDefaultTabs());
  const activeTabKey = ref('waitForMeNum');
  const activeTabIndex = ref(1);
  const recordList = ref([]);
  const loading = ref(false);
  const loadMoreLoading = ref(false);
  const noMore = ref(false);
  const currentPage = ref(0);

  const showBatchToolbar = computed(
    () => activeTabKey.value === 'waitForMeNum'
  );
  const showCreateBar = computed(
    () => activeTabKey.value === 'inewlyCreatedNum'
  );

  const statusFilterOptions = computed(() =>
    STATUS_OPTIONS.filter(opt => opt.value !== 'all')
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
    batchFlag: batchCtx.batchFlag.value,
    batchStatusFilter: batchCtx.batchStatusFilter.value,
    appliedStatuses: appliedStatuses.value,
  });

  const fetchRepairTaskCount = async () => {
    if (!orgId.value) {
      return;
    }
    try {
      const params = {
        condition: {
          property: null,
          value: null,
          type: null,
          operator: null,
          connect: 'AND',
          children: buildListConditionChildren({
            ...getQueryContext(),
            includeProcessTodo: false,
          }),
        },
        addition: {},
      };
      const res = await API.repair.getRepairTaskWorkFlowCountStateNum(params);
      if (res.status === 'success' && res.data) {
        tabs.value.forEach(tab => {
          if (tab.key === 'all') {
            tab.badge = '';
            return;
          }
          tab.badge = formatBadge(res.data[tab.key]);
        });
      }
    } catch (error) {
      console.error('[设备维修] 统计数量失败:', error);
    }
  };

  const getRepairList = async (isRefresh = false) => {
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
      const params = {
        page: {
          orders: buildListOrders(activeTabKey.value),
          page: currentPage.value,
          size: PAGE_SIZE,
        },
        condition: {
          property: null,
          value: null,
          type: null,
          operator: null,
          connect: 'AND',
          children: buildListConditionChildren({
            ...getQueryContext(),
            includeProcessTodo: true,
          }),
        },
        addition: {},
      };
      const res = await API.repair.getRepairTasks(params);
      const rawList = parseRepairRows(res);
      const list = rawList.map(normalizeRepairItem);
      if (isRefresh || currentPage.value === 0) {
        recordList.value = list;
      } else {
        recordList.value = [...recordList.value, ...list];
      }
      const pageable = res.pageable || {};
      const totalPages = pageable.totalPages ?? 0;
      noMore.value =
        pageable.last === true ||
        list.length < PAGE_SIZE ||
        (totalPages > 0 && currentPage.value >= totalPages - 1);
      if (Number.isFinite(Number(pageable.number))) {
        currentPage.value = Number(pageable.number) + 1;
      } else if (list.length >= PAGE_SIZE) {
        currentPage.value += 1;
      }
      batchCtx.syncCheckAllState?.(recordList.value);
    } catch (error) {
      console.error('[设备维修] 列表加载失败:', error);
      uni.showToast({ title: $t('device.repairLoadFailed'), icon: 'none' });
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
    batchCtx.resetBatchState?.();
    activeTabIndex.value = index;
    activeTabKey.value = tab.key;
    getRepairList(true);
  };

  const onSearchConfirm = () => {
    getRepairList(true);
  };

  const onScanTap = () => {
    uni.scanCode({
      scanType: ['qrCode'],
      success: res => {
        searchKeyword.value = res.result;
        getRepairList(true);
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

  const onFilterConfirm = () => {
    appliedStatuses.value = [...draftStatuses.value];
    filterVisible.value = false;
    getRepairList(true);
  };

  const onFilterReset = () => {
    draftStatuses.value = [];
  };

  const closeFilter = () => {
    filterVisible.value = false;
  };

  const onCardClick = item => {
    if (!item?.id) {
      return;
    }
    if (batchCtx.batchFlag.value) {
      return;
    }
    /** 与旧版 eqtrepairmain：仅「待我处理」Tab 传 needWf，并带上 tab 供 afterWorkflow 判断 */
    const needWf = activeTabKey.value === 'waitForMeNum' ? '1' : '0';
    const tab = encodeURIComponent(activeTabKey.value);
    const query = `id=${item.id}&needWf=${needWf}&tab=${tab}`;
    const status = normalizeStatusCode(item.status);
    if (status === 'DAIZHIXING') {
      uni.navigateTo({
        url: `/pages/repair/repair-pending-execution?${query}`,
      });
      return;
    }
    if (status === 'YIZHIXING') {
      uni.navigateTo({
        url: `/pages/repair/repair-pending-acceptance?${query}`,
      });
      return;
    }
    uni.navigateTo({
      url: `/pages/repair/repair-info?${query}`,
      fail: () => {
        uni.showToast({
          title: $t('device.repairDetailPending'),
          icon: 'none',
        });
      },
    });
  };

  const onCreateTap = () => {
    uni.navigateTo({
      url: '/pages/repair/add-repair',
      fail: () => {
        uni.showToast({
          title: $t('device.repairCreatePending'),
          icon: 'none',
        });
      },
    });
  };

  const onPullRefresh = async () => {
    refresherTriggered.value = true;
    try {
      await Promise.all([fetchRepairTaskCount(), getRepairList(true)]);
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
    await getRepairList(false);
  };

  function refreshRepairPage() {
    if (!uni.getStorageSync(REPAIR_LIST_REFRESH_KEY)) {
      return;
    }
    uni.removeStorageSync(REPAIR_LIST_REFRESH_KEY);
    fetchRepairTaskCount();
    getRepairList(true);
  }

  function initRepairPage() {
    fetchRepairTaskCount();
    getRepairList(true);
  }

  return {
    searchKeyword,
    refresherTriggered,
    filterVisible,
    draftStatuses,
    appliedStatuses,
    tabs,
    activeTabKey,
    activeTabIndex,
    recordList,
    loading,
    loadMoreLoading,
    noMore,
    showBatchToolbar,
    showCreateBar,
    statusFilterOptions,
    isDraftStatusActive,
    fetchRepairTaskCount,
    getRepairList,
    onTabChange,
    onSearchConfirm,
    onScanTap,
    onFilterTap,
    onSelectStatus,
    onFilterConfirm,
    onFilterReset,
    closeFilter,
    onCardClick,
    onCreateTap,
    onPullRefresh,
    onRefreshRestore,
    loadMore,
    initRepairPage,
    refreshRepairPage,
  };
}
