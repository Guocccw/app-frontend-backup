
import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user.js';
import {
  applyDoneListPresentation,
  buildDoneTabFilters,
  buildMissedTabFilters,
  buildOpexPatrolListRequest,
  collectSelectedTaskIds,
  createDefaultDoneFilterRange,
  getLastDayRange,
  isSameAccountSelection,
  mapGroupsWithSelection,
  mergeBoundaryGroups,
  mergeGroupsWithinPage,
  parseOpexPatrolGroups,
  parseOpexPatrolTotalElements,
  resolveCurrentUserAccount,
  sortDoneEqtList,
  sortDonePatrolGroups,
  INSPECTION_TASK_LIST_REFRESH_KEY,
} from '../utils/inspection-task-list.js';

const PAGE_SIZE = 10;
/** 角标仅需 totalElements，size=1 减轻载荷 */
const COUNT_PAGE_SIZE = 1;

function createEmptyTabFilter() {
  return {
    accounts: [],
    dateRange: null,
  };
}

export function useInspectionTaskPage() {
  const { t } = useI18n();
  const userStore = userInfoStore();

  const orgId = computed(
    () =>
      userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
  );

  const currentUserAccount = computed(() =>
    resolveCurrentUserAccount(userStore.userInfo || {})
  );

  const activeTabKey = ref('pending');
  const listReady = ref(false);
  const pagingKey = ref(0);
  const pagingRef = ref(null);
  const groupList = ref([]);
  const pendingCount = ref(0);
  const doneCount = ref(0);
  const missedCount = ref(0);

  const myPatroled = ref(false);
  const doneFilter = ref(createEmptyTabFilter());
  const filterPopupShow = ref(false);

  const myLoss = ref(false);
  const missedFilter = ref(createEmptyTabFilter());
  const batchMode = ref(false);
  const checkAll = ref(false);
  const batchLossDialogShow = ref(false);
  const batchLossDesc = ref('');

  const tabs = computed(() => [
    {
      key: 'pending',
      label: t('inspectionTask.tabPending'),
      badge: pendingCount.value,
    },
    {
      key: 'done',
      label: t('inspectionTask.tabDoneToday'),
      badge: doneCount.value,
    },
    {
      key: 'missed',
      label: t('inspectionTask.tabMissedToday'),
      badge: missedCount.value,
    },
  ]);

  const pageTitle = computed(() => {
    if (activeTabKey.value === 'done') return t('inspectionTask.pageTitleDone');
    if (activeTabKey.value === 'missed')
      return t('inspectionTask.pageTitleMissed');
    return t('inspectionTask.pageTitlePending');
  });

  const activeFilterAccounts = computed(() => {
    if (activeTabKey.value === 'missed') {
      return missedFilter.value.accounts || [];
    }
    return doneFilter.value.accounts || [];
  });

  const doneFilterDateRange = computed(() => {
    if (doneFilter.value.dateRange?.length === 2) {
      return doneFilter.value.dateRange;
    }
    return createDefaultDoneFilterRange();
  });

  const missedFilterDateRange = computed(() => {
    if (missedFilter.value.dateRange?.length === 2) {
      return missedFilter.value.dateRange;
    }
    return createDefaultDoneFilterRange();
  });

  const activeFilterDateRange = computed(() => {
    if (activeTabKey.value === 'missed') {
      return missedFilterDateRange.value;
    }
    return doneFilterDateRange.value;
  });

  function getPagingInstance() {
    const paging = pagingRef.value;
    return paging && typeof paging.reload === 'function' ? paging : null;
  }

  function reloadPaging() {
    nextTick(() => {
      const paging = getPagingInstance();
      if (paging) {
        paging.reload().catch(() => {});
        return;
      }
      pagingKey.value += 1;
    });
  }

  function completePaging(rows) {
    const paging = pagingRef.value;
    if (!paging || typeof paging.complete !== 'function') return;
    paging.complete(rows);
  }

  function resetDoneFilter() {
    myPatroled.value = false;
    doneFilter.value = createEmptyTabFilter();
  }

  function resetMissedFilter() {
    myLoss.value = false;
    missedFilter.value = createEmptyTabFilter();
    exitBatchMode();
  }

  function syncMyPatroledByAccounts(accounts) {
    myPatroled.value = isSameAccountSelection(
      accounts,
      currentUserAccount.value
    );
  }

  function syncMyLossByAccounts(accounts) {
    myLoss.value = isSameAccountSelection(accounts, currentUserAccount.value);
  }

  function exitBatchMode() {
    batchMode.value = false;
    checkAll.value = false;
    batchLossDialogShow.value = false;
    batchLossDesc.value = '';
    groupList.value = mapGroupsWithSelection(groupList.value, false);
  }

  /** 角标：queryOpexPatrolList.pageable.totalElements（单次请求即可，无需翻页累加） */
  async function fetchTabEqtCount(tabKey, filters = {}) {
    const res = await API.inspectionTask.queryOpexPatrolList(
      buildOpexPatrolListRequest({
        orgId: orgId.value,
        tabKey,
        pageNo: 0,
        pageSize: COUNT_PAGE_SIZE,
        filters,
      })
    );
    return parseOpexPatrolTotalElements(res);
  }

  function syncActiveTabBadge(res) {
    const total = parseOpexPatrolTotalElements(res);
    if (activeTabKey.value === 'pending') {
      pendingCount.value = total;
      return;
    }
    if (activeTabKey.value === 'done') {
      doneCount.value = total;
      return;
    }
    if (activeTabKey.value === 'missed') {
      missedCount.value = total;
    }
  }

  async function refreshTabCounts() {
    if (!orgId.value) {
      pendingCount.value = 0;
      doneCount.value = 0;
      missedCount.value = 0;
      return;
    }

    try {
      const lastDay = { dateRange: getLastDayRange() };
      const [pendingNum, doneNum, missedNum] = await Promise.all([
        fetchTabEqtCount('pending'),
        // 近一日已检角标与漏检一样，默认按近 24 小时窗口取 totalElements
        fetchTabEqtCount('done', lastDay),
        fetchTabEqtCount('missed', lastDay),
      ]);
      pendingCount.value = pendingNum;
      doneCount.value = doneNum;
      missedCount.value = missedNum;
    } catch (error) {
      console.error('[巡检任务] 统计数量失败:', error);
    }
  }

  async function queryList(pageNo, pageSizeParam) {
    if (!orgId.value) {
      completePaging([]);
      return;
    }

    try {
      let filters = {};
      if (activeTabKey.value === 'done') {
        filters = buildDoneTabFilters(doneFilter.value);
      } else if (activeTabKey.value === 'missed') {
        filters = buildMissedTabFilters(missedFilter.value);
      }

      const request = buildOpexPatrolListRequest({
        orgId: orgId.value,
        tabKey: activeTabKey.value,
        pageNo: pageNo - 1,
        pageSize: pageSizeParam || PAGE_SIZE,
        filters,
      });

      const res = await API.inspectionTask.queryOpexPatrolList(request);
      let groups = mergeGroupsWithinPage(
        parseOpexPatrolGroups(res),
        t('inspectionTask.noPlan')
      );

      // 近一日已检：只展示实际完成时间，并按完成时间倒序 + levelCode、无计划置后
      if (activeTabKey.value === 'done') {
        groups = sortDonePatrolGroups(applyDoneListPresentation(groups));
      }

      if (batchMode.value && activeTabKey.value === 'missed') {
        groups = mapGroupsWithSelection(groups, false);
      }

      if (pageNo > 1) {
        groups = mergeBoundaryGroups(groupList.value, groups);
        // 跨页合并同计划后，需重排被拼接的上一页末组设备顺序
        if (activeTabKey.value === 'done' && groupList.value.length) {
          const last = groupList.value[groupList.value.length - 1];
          if (last?.eqtList?.length) {
            last.eqtList = sortDoneEqtList(last.eqtList);
          }
        }
      }

      completePaging(groups);

      // 中文说明：首屏用同一次列表响应的 totalElements 更新当前 Tab 角标，切 Tab 不额外打统计接口
      if (pageNo === 1) {
        syncActiveTabBadge(res);
      }
    } catch (error) {
      console.error('[巡检任务] 加载列表失败:', error);
      showNoticeModal({
        title: t('inspectionTask.loadListFailed'),
        icon: 'none',
      });
      const paging = pagingRef.value;
      if (paging && typeof paging.complete === 'function') {
        paging.complete(false);
      }
    }
  }

  function onTabChange(key) {
    if (activeTabKey.value === key) return;
    activeTabKey.value = key;
    if (key === 'done') {
      resetDoneFilter();
    }
    if (key === 'missed') {
      resetMissedFilter();
    }
    reloadPaging();
  }

  function toggleMyPatroled() {
    myPatroled.value = !myPatroled.value;
    if (myPatroled.value) {
      doneFilter.value = {
        ...doneFilter.value,
        accounts: currentUserAccount.value ? [currentUserAccount.value] : [],
      };
    } else {
      doneFilter.value = {
        ...doneFilter.value,
        accounts: [],
      };
    }
    reloadPaging();
  }

  function openFilterPopup() {
    filterPopupShow.value = true;
  }

  function closeFilterPopup() {
    filterPopupShow.value = false;
  }

  function confirmFilterPopup(payload = {}) {
    const dateRange =
      Array.isArray(payload.dateRange) && payload.dateRange.length === 2
        ? payload.dateRange
        : createDefaultDoneFilterRange();

    if (activeTabKey.value === 'missed') {
      missedFilter.value = {
        ...missedFilter.value,
        dateRange,
      };
    } else {
      doneFilter.value = {
        ...doneFilter.value,
        dateRange,
      };
    }

    filterPopupShow.value = false;
    reloadPaging();
  }

  function onScanFromList() {
    uni.scanCode({
      scanType: ['qrCode', 'barCode'],
      success: res => {
        const code = String(res?.result || '').trim();
        if (!code) return;
        uni.navigateTo({
          url: `/pages/inspection-task/inspection-task-detail?code=${encodeURIComponent(code)}&status=TOPATROL&scanned=1`,
        });
      },
      fail: error => {
        if (error?.errMsg && !String(error.errMsg).includes('cancel')) {
          showNoticeModal({
            title: error.errMsg,
            icon: 'none',
          });
        }
      },
    });
  }

  function toggleMyLoss() {
    myLoss.value = !myLoss.value;
    if (myLoss.value) {
      missedFilter.value = {
        ...missedFilter.value,
        accounts: currentUserAccount.value ? [currentUserAccount.value] : [],
      };
    } else {
      missedFilter.value = {
        ...missedFilter.value,
        accounts: [],
      };
    }
    reloadPaging();
  }

  function startBatchMode() {
    batchMode.value = true;
    checkAll.value = false;
    groupList.value = mapGroupsWithSelection(groupList.value, false);
  }

  function cancelBatchMode() {
    exitBatchMode();
  }

  function toggleCheckAll() {
    checkAll.value = !checkAll.value;
    groupList.value = mapGroupsWithSelection(groupList.value, checkAll.value);
  }

  function onItemCheckChange(checked) {
    if (!checked) {
      checkAll.value = false;
    }
  }

  function openBatchLossDialog() {
    const taskIds = collectSelectedTaskIds(groupList.value);
    if (!taskIds.length) {
      showNoticeModal({
        title: t('inspectionTask.selectLossEquipment'),
        icon: 'none',
      });
      return;
    }
    batchLossDesc.value = '';
    batchLossDialogShow.value = true;
  }

  function closeBatchLossDialog() {
    batchLossDialogShow.value = false;
    batchLossDesc.value = '';
  }

  async function confirmBatchLoss() {
    const lossDesc = batchLossDesc.value.trim();
    if (!lossDesc) {
      showNoticeModal({
        title: t('inspectionTask.fillLossDesc'),
        icon: 'none',
      });
      return;
    }

    const taskIds = collectSelectedTaskIds(groupList.value);
    if (!taskIds.length) {
      showNoticeModal({
        title: t('inspectionTask.selectLossEquipment'),
        icon: 'none',
      });
      return;
    }

    try {
      await API.inspectionTask.submitPatrolLoss(
        taskIds.map(id => ({
          id,
          lossDesc,
        }))
      );
      showNoticeModal({
        title: t('inspectionTask.batchLossSuccess'),
        icon: 'none',
      });
      exitBatchMode();
      // 批量漏检后待检/漏检数量会变，单独刷角标；列表由 reload 拉当前 Tab
      refreshTabCounts();
      reloadPaging();
    } catch (error) {
      console.error('[巡检任务] 批量漏检说明失败:', error);
      showNoticeModal({
        title: t('inspectionTask.batchLossFailed'),
        icon: 'none',
      });
    }
  }

  function onItemClick(item, group) {
    const eqtCode =
      item?.eqtCode ||
      item?.code ||
      item?.equipmentCode ||
      item?.equipment?.code ||
      '';
    if (!eqtCode) {
      showNoticeModal({
        title: t('inspectionTask.missingEquipmentCode'),
        icon: 'none',
      });
      return;
    }

    // 漏检/已检详情 listPatrolByParams.equipmentId 须用列表 queryOpexPatrolList 的 eqtId
    const eqtId = item?.eqtId || item?.equipmentId || item?.equipment?.id || '';

    // planId 优先取设备项，其次取分组（列表接口常把 planId 挂在分组上）
    const planId = item?.planId ?? group?.planId ?? '';
    const planIdQuery =
      planId === undefined || planId === null || String(planId) === '-1'
        ? ''
        : String(planId);

    if (activeTabKey.value === 'missed') {
      if (batchMode.value) return;

      const query = [
        `code=${encodeURIComponent(eqtCode)}`,
        eqtId ? `eqtId=${encodeURIComponent(eqtId)}` : '',
        `planId=${encodeURIComponent(planIdQuery)}`,
        `status=LOSS`,
        ...buildMissedDetailFilterQuery(),
      ]
        .filter(Boolean)
        .join('&');

      uni.navigateTo({
        url: `/pages/inspection-task/inspection-task-detail?${query}`,
      });
      return;
    }

    const status = activeTabKey.value === 'done' ? 'PATROLED' : 'TOPATROL';
    const queryParts = [
      `code=${encodeURIComponent(eqtCode)}`,
      eqtId ? `eqtId=${encodeURIComponent(eqtId)}` : '',
      `planId=${encodeURIComponent(planIdQuery)}`,
      `status=${status}`,
    ].filter(Boolean);
    // 已检详情需带上列表当前时间窗/巡检人，与归档 extraParams 一致
    if (status === 'PATROLED') {
      queryParts.push(...buildDoneDetailFilterQuery());
    }

    uni.navigateTo({
      url: `/pages/inspection-task/inspection-task-detail?${queryParts.join('&')}`,
    });
  }

  /** 已检列表 → 详情：仅透传用户显式筛选的时间/人（对齐归档 extraParams） */
  function buildDoneDetailFilterQuery() {
    const parts = [];
    // 归档：dateRange 为空时不传 actualEndTime*，否则会把列表里可见的历史已检滤空
    if (doneFilter.value.dateRange?.length === 2) {
      const range = doneFilter.value.dateRange;
      parts.push(`actualEndTimeStart=${range[0]}`);
      parts.push(`actualEndTimeEnd=${range[1]}`);
    }
    const accountIds = (doneFilter.value.accounts || [])
      .map(item => item?.id)
      .filter(Boolean);
    if (accountIds.length) {
      parts.push(
        `actualAccountIds=${encodeURIComponent(accountIds.join(','))}`
      );
    }
    return parts;
  }

  /** 漏检列表 → 详情：仅透传用户显式筛选的时间/人 */
  function buildMissedDetailFilterQuery() {
    const parts = [];
    if (missedFilter.value.dateRange?.length === 2) {
      const range = missedFilter.value.dateRange;
      parts.push(`scheduleEndTimeStart=${range[0]}`);
      parts.push(`scheduleEndTimeEnd=${range[1]}`);
    }
    const accountIds = (missedFilter.value.accounts || [])
      .map(item => item?.id)
      .filter(Boolean);
    if (accountIds.length) {
      parts.push(
        `lossAccountIds=${encodeURIComponent(accountIds.join(','))}`
      );
    }
    return parts;
  }

  function initInspectionTaskPage(options = {}) {
    const tab = options.tab || options.status;
    if (tab && ['pending', 'done', 'missed'].includes(tab)) {
      activeTabKey.value = tab;
    } else if (tab === 'TOPATROL') {
      activeTabKey.value = 'pending';
    } else if (tab === 'PATROLED') {
      activeTabKey.value = 'done';
    } else if (tab === 'LOSS') {
      activeTabKey.value = 'missed';
    }

    if (activeTabKey.value === 'done') {
      resetDoneFilter();
    }
    if (activeTabKey.value === 'missed') {
      resetMissedFilter();
    }

    listReady.value = true;
    // 角标由 onShow → refreshInspectionTaskListIfNeeded 统一拉取，避免与 onLoad 重复打两次统计
  }

  /** 详情提交成功返回后刷新列表与角标；普通 onShow 只刷新角标，不重拉当前列表 */
  function refreshInspectionTaskListIfNeeded() {
    const needRefresh = uni.getStorageSync(INSPECTION_TASK_LIST_REFRESH_KEY);
    if (!needRefresh) {
      refreshTabCounts();
      return;
    }
    uni.removeStorageSync(INSPECTION_TASK_LIST_REFRESH_KEY);
    refreshTabCounts();
    if (listReady.value) {
      reloadPaging();
    }
  }

  return {
    activeTabKey,
    listReady,
    pagingKey,
    pagingRef,
    groupList,
    tabs,
    pageTitle,
    pageSize: PAGE_SIZE,
    myPatroled,
    doneFilter,
    doneFilterDateRange,
    filterPopupShow,
    activeFilterAccounts,
    activeFilterDateRange,
    myLoss,
    missedFilter,
    missedFilterDateRange,
    batchMode,
    checkAll,
    batchLossDialogShow,
    batchLossDesc,
    initInspectionTaskPage,
    queryList,
    onTabChange,
    onItemClick,
    refreshTabCounts,
    refreshInspectionTaskListIfNeeded,
    toggleMyPatroled,
    openFilterPopup,
    closeFilterPopup,
    confirmFilterPopup,
    onScanFromList,
    toggleMyLoss,
    startBatchMode,
    cancelBatchMode,
    toggleCheckAll,
    onItemCheckChange,
    openBatchLossDialog,
    closeBatchLossDialog,
    confirmBatchLoss,
  };
}

