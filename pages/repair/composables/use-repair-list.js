import { ref, computed, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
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
  parseRepairTasksTotal,
} from '../utils/repair-list-query.js';

/** 需要红点角标的 Tab（「全部」不加角标） */
const BADGE_TAB_KEYS = [
  'inewlyCreatedNum',
  'waitForMeNum',
  'ihaveDealtWithNum',
  'makeACopyForMeNum',
];

/**
 * 维修列表页：Tab、搜索、筛选与 z-paging 分页加载
 * @param {import('vue').ComputedRef<string>} orgId
 * @param {object} batchCtx 批量模式上下文（与 useRepairBatch 共享状态）
 */
export function useRepairList(orgId, batchCtx) {
  const { t } = useI18n();
  const searchKeyword = ref('');
  /** input=手动模糊搜；scan=扫码按设备编码精确匹配（对齐旧版 search_from） */
  const searchFrom = ref('input');
  const filterVisible = ref(false);
  const draftStatuses = ref([]);
  const appliedStatuses = ref([]);

  const tabs = ref(createDefaultTabs());
  const activeTabKey = ref('waitForMeNum');
  const activeTabIndex = ref(1);
  const recordList = ref([]);
  const listReady = ref(false);
  /** 首屏 / reload（Tab、搜索、筛选）加载中，供列表区展示转圈 */
  const listLoading = ref(false);
  const pagingKey = ref(0);
  const pagingRef = ref(null);
  const pageSize = PAGE_SIZE;
  /** 角标请求序号：避免搜索后旧的 count 回包覆盖新结果 */
  let countRequestSeq = 0;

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
    searchFrom: searchFrom.value,
    batchFlag: batchCtx.batchFlag.value,
    batchStatusFilter: batchCtx.batchStatusFilter.value,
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

  const applyTabBadges = badgeMap => {
    tabs.value.forEach(tab => {
      if (tab.key === 'all') {
        tab.badge = '';
        return;
      }
      tab.badge = formatBadge(badgeMap?.[tab.key]);
    });
  };

  /**
   * 有搜索词时：countStateNum 后端通常不吃设备 LIKE，按 /w/tasks 同条件对各 Tab 取 total
   * （与列表模糊查询 equipment.code / name LIKE 一致）
   */
  const fetchRepairTaskCountByTasks = async (ctx, requestSeq) => {
    const results = await Promise.all(
      BADGE_TAB_KEYS.map(async tabKey => {
        try {
          const params = {
            page: {
              orders: buildListOrders(),
              page: 0,
              size: 1,
            },
            condition: {
              property: null,
              value: null,
              type: null,
              operator: null,
              connect: 'AND',
              children: buildListConditionChildren({
                ...ctx,
                activeTabKey: tabKey,
                includeProcessTodo: true,
              }),
            },
            addition: {},
          };
          const res = await API.repair.getTasks(params);
          const total = parseRepairTasksTotal(res);
          // 解析失败时回退本页条数，避免角标空白
          const fallback = parseRepairRows(res).length;
          return {
            key: tabKey,
            total: total >= 0 ? total : fallback,
          };
        } catch (error) {
          console.error(`[设备维修] Tab ${tabKey} 角标统计失败:`, error);
          return { key: tabKey, total: 0 };
        }
      })
    );

    if (requestSeq !== countRequestSeq) {
      return;
    }

    const badgeMap = {};
    results.forEach(item => {
      badgeMap[item.key] = item.total;
    });
    applyTabBadges(badgeMap);
  };

  const fetchRepairTaskCount = async () => {
    if (!orgId.value) {
      return;
    }
    const requestSeq = ++countRequestSeq;
    const ctx = getQueryContext();
    const hasSearch = !!(ctx.searchKeyword || '').trim();

    try {
      // 搜索/扫码：与 /w/tasks 模糊（或扫码 EQ）条件对齐，角标随输入框过滤
      if (hasSearch) {
        await fetchRepairTaskCountByTasks(ctx, requestSeq);
        return;
      }

      const params = {
        condition: {
          property: null,
          value: null,
          type: null,
          operator: null,
          connect: 'AND',
          children: buildListConditionChildren({
            ...ctx,
            includeProcessTodo: false,
          }),
        },
        addition: {},
      };
      const res = await API.repair.getRepairTaskWorkFlowCountStateNum(params);
      if (requestSeq !== countRequestSeq) {
        return;
      }
      if (res.status === 'success' && res.data) {
        applyTabBadges(res.data);
      }
    } catch (error) {
      if (requestSeq !== countRequestSeq) {
        return;
      }
      console.error('[设备维修] 统计数量失败:', error);
    }
  };

  const queryList = async (pageNo, pageSizeParam) => {
    const isFirstPage = pageNo === 1;

    if (!orgId.value) {
      if (isFirstPage) {
        listLoading.value = false;
      }
      completePaging([]);
      return;
    }

    // 仅第一页（含 Tab/搜索/筛选 reload）展示列表区加载动画；触底加载更多不挡列表
    if (isFirstPage) {
      listLoading.value = true;
      fetchRepairTaskCount();
    }

    // 本轮是否扫码精确查询；请求结束后复位，避免后续分页误用 EQ
    const isScanQuery = searchFrom.value === 'scan';
    try {
      const params = {
        page: {
          orders: buildListOrders(),
          page: pageNo - 1,
          size: pageSizeParam || pageSize,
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
      // 对齐旧版 eqtrepairmain.onListLoadTask：列表走通用 /w/tasks（dao.getTasks）
      // getRepairTasks 结果会少于角标/旧版（待办常漏已验收等），与 Imom 不一致
      const res = await API.repair.getTasks(params);
      const rawList = parseRepairRows(res);
      const list = rawList.map(normalizeRepairItem);
      completePaging(list);
      nextTick(() => {
        batchCtx.syncCheckAllState?.(recordList.value);
      });
      // 扫码且当前 Tab 下仅命中 1 条：直接进入对应维修单详情（对齐用例与旧版单条跳转）
      if (isFirstPage && isScanQuery && list.length === 1) {
        nextTick(() => {
          onCardClick(list[0]);
        });
      }
    } catch (error) {
      console.error('[设备维修] 列表加载失败:', error);
      const apiMsg =
        error?.errors?.[0]?.errmsg || error?.message || error?.errmsg || '';
      showNoticeModal({
        title: apiMsg || t('repair.repairLoadFailed'),
        icon: 'none',
      });
      const paging = pagingRef.value;
      if (paging && typeof paging.complete === 'function') {
        paging.complete(false);
      }
    } finally {
      if (isFirstPage) {
        listLoading.value = false;
        if (isScanQuery) {
          searchFrom.value = 'input';
        }
      }
    }
  };

  const onTabChange = (tab, index) => {
    if (activeTabIndex.value === index) {
      return;
    }
    batchCtx.resetBatchState?.();
    searchFrom.value = 'input';
    activeTabIndex.value = index;
    activeTabKey.value = tab.key;
    reloadPaging();
  };

  const onSearchConfirm = () => {
    searchFrom.value = 'input';
    reloadPaging();
  };

  const onScanTap = () => {
    uni.scanCode({
      scanType: ['qrCode'],
      success: res => {
        const code = String(res?.result || '').trim();
        if (!code) {
          return;
        }
        searchKeyword.value = code;
        searchFrom.value = 'scan';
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
    reloadPaging();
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
    // 透传列表隐患 id/code：已执行详情偶发不带 bugReport，验收摘要仍可展示单号
    const bug = item?.bugReport;
    const bugId = bug?.id || item?.bugReportId || '';
    const bugCode = bug?.code || bug?.exceptionFaultCode || '';
    let query = `id=${item.id}&needWf=${needWf}&tab=${tab}`;
    if (bugId) {
      query += `&bugReportId=${encodeURIComponent(bugId)}`;
    }
    if (bugCode) {
      query += `&bugReportCode=${encodeURIComponent(bugCode)}`;
    }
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
    // 已验收：与归档一致，走验收详情只读（展示验收记录，无验收按钮）
    if (status === 'YIYANSHOU') {
      uni.navigateTo({
        url: `/pages/repair/repair-pending-acceptance?${query}`,
      });
      return;
    }
    uni.navigateTo({
      url: `/pages/repair/repair-info?${query}`,
      fail: () => {
        showNoticeModal({
          title: t('repair.repairDetailPending'),
          icon: 'none',
        });
      },
    });
  };

  const onCreateTap = () => {
    uni.navigateTo({
      url: '/pages/repair/add-repair',
      fail: () => {
        showNoticeModal({
          title: t('repair.repairCreatePending'),
          icon: 'none',
        });
      },
    });
  };

  function refreshRepairPage() {
    if (!uni.getStorageSync(REPAIR_LIST_REFRESH_KEY)) {
      return;
    }
    uni.removeStorageSync(REPAIR_LIST_REFRESH_KEY);
    fetchRepairTaskCount();
    reloadPaging();
  }

  function initRepairPage() {
    listReady.value = true;
  }

  return {
    searchKeyword,
    filterVisible,
    draftStatuses,
    appliedStatuses,
    tabs,
    activeTabKey,
    activeTabIndex,
    recordList,
    listReady,
    listLoading,
    pagingKey,
    pagingRef,
    pageSize,
    showBatchToolbar,
    showCreateBar,
    statusFilterOptions,
    isDraftStatusActive,
    fetchRepairTaskCount,
    reloadPaging,
    queryList,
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
    initRepairPage,
    refreshRepairPage,
  };
}

