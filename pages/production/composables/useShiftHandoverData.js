/**
 * 交接班页面 —— 数据加载、分页、树选择等核心状态管理
 */
import {
  computed,
  ref,
  watch,
} from 'vue';
import { userInfoStore } from '@/stores/user.js';
import {
  showConfirmModal,
} from '@/utils/modal.js';
import {
  normalizeTree,
  findFirstLeafPath,
  mapStopRecord,
  mapAbnormalRecord,
  mapShiftRecord,
  getErrorMessage,
  RECORD_ACTION_KEYS,
} from '../utils/shift-handover.js';
import { normalizeProductionScopeOptions } from '../utils/production-scope-selector.js';

export const useShiftHandoverData = (t) => {
  const userStore = userInfoStore();

  // ─── 页面 & 树状态 ───
  const shiftTree = ref(null);
  const showLinePicker = ref(false);
  const selectedPath = ref([]);
  const selectedAreaNode = ref(null);
  const selectedNodeId = ref('');
  const selectedNodeType = ref('AREA');
  const activeTab = ref('all');
  const treeLoading = ref(false);
  const treeErrorText = ref('');
  const recordsLoading = ref(false);
  const recordsLoadingMore = ref(false);
  const hasShownOnce = ref(false);

  // ─── 记录列表 ───
  const stopRecords = ref([]);
  const abnormalRecords = ref([]);
  const shiftRecords = ref([]);
  const displayActivities = ref([]);
  const deletingRecordIds = ref([]);
  const recordPageSize = 10;

  // ─── 分页状态 ───
  const createPageState = () => ({
    pageNumber: 1,
    pageSize: recordPageSize,
    hasMore: true,
    total: 0,
  });

  const recordPages = ref({
    stop: createPageState(),
    abnormal: createPageState(),
    shift: createPageState(),
  });

  // ─── Tab 配置 ───
  const activityTabs = [
    { key: 'all', label: t('common.all') },
    { key: 'stop', label: t('system.shiftHandoverStopTab') },
    { key: 'abnormal', label: t('system.shiftHandoverAbnormalTab') },
    { key: 'shift', label: t('system.shiftHandoverShiftTab') },
  ];

  // ─── 派生状态 ───
  const hasSelectedLine = computed(() => Boolean(selectedNodeId.value));
  const currentLineLabel = computed(() => selectedPath.value.join(' / '));

  const summaryCards = computed(() => {
    const stopCount = recordPages.value.stop.total || stopRecords.value.length;
    const abnormalCount = recordPages.value.abnormal.total || abnormalRecords.value.length;
    const shiftCount = recordPages.value.shift.total || shiftRecords.value.length;
    return [
      { label: t('system.shiftHandoverStopCount'), value: stopCount },
      { label: t('system.shiftHandoverAbnormalCount'), value: abnormalCount },
      { label: t('system.shiftHandoverShiftCount'), value: shiftCount },
    ];
  });

  const allActivities = computed(() => {
    const combined = [...stopRecords.value, ...abnormalRecords.value, ...shiftRecords.value];
    return combined.sort((a, b) => (b.sortTime || 0) - (a.sortTime || 0));
  });

  const filteredActivities = computed(() => {
    if (!hasSelectedLine.value) return [];
    if (activeTab.value === 'all') return allActivities.value;
    if (activeTab.value === 'abnormal') return abnormalRecords.value;
    return allActivities.value.filter(item => item.type === activeTab.value);
  });

  const scopeOptions = computed(() => normalizeProductionScopeOptions(shiftTree.value));

  const emptyActivityText = computed(() => {
    if (!hasSelectedLine.value) return t('system.shiftHandoverOverviewEmpty');
    const tab = activityTabs.find(item => item.key === activeTab.value);
    return t('system.shiftHandoverNoTabData', { tab: (tab && tab.label) || '' });
  });

  const activeRecordTypes = computed(() => {
    if (activeTab.value === 'all') return ['stop', 'abnormal', 'shift'];
    return [activeTab.value];
  });

  const hasMoreActivities = computed(() =>
    activeRecordTypes.value.some(type => recordPages.value[type]?.hasMore)
  );

  // Tab 切换时同步 displayActivities
  watch(activeTab, () => {
    displayActivities.value = filteredActivities.value;
  });

  // ─── 业务函数 ───
  const resolveOrgId = () => {
    const info = userStore.userInfo || {};
    return (
      info.currentOrgId ||
      info.orgId ||
      info?.orgUnit?.id ||
      info?.orgUnit?.orgId ||
      info?.orgUnit?.parentId ||
      ''
    );
  };

  const buildBaseParams = () => ({
    nodeId: selectedNodeId.value,
    nodeType: selectedNodeType.value || 'AREA',
    isTwoShift: true,
  });

  const resetRecordPages = () => {
    recordPages.value = {
      stop: createPageState(),
      abnormal: createPageState(),
      shift: createPageState(),
    };
  };

  const updatePageState = (type, res, rows) => {
    const pageable = res?.pageable || {};
    const current = recordPages.value[type] || createPageState();
    const total = Number(pageable.totalElements);
    const last = pageable.last === undefined
      ? rows.length < current.pageSize
      : Boolean(pageable.last);
    recordPages.value[type] = {
      ...current,
      total: Number.isFinite(total) ? total : current.total,
      hasMore: !last,
      pageNumber: current.pageNumber + 1,
    };
  };

  const setRecordList = (type, rows, append) => {
    const map = {
      stop: item => mapStopRecord(item, t),
      abnormal: item => mapAbnormalRecord(item, t),
      shift: item => mapShiftRecord(item, t),
    }[type];
    const mappedRows = rows.map(map);
    if (type === 'stop') {
      stopRecords.value = append ? [...stopRecords.value, ...mappedRows] : mappedRows;
    } else if (type === 'abnormal') {
      abnormalRecords.value = append ? [...abnormalRecords.value, ...mappedRows] : mappedRows;
    } else {
      shiftRecords.value = append ? [...shiftRecords.value, ...mappedRows] : mappedRows;
    }
  };

  const fetchRecordPage = async (type, { append = false } = {}) => {
    const page = recordPages.value[type] || createPageState();
    const params = {
      ...buildBaseParams(),
      isPaged: true,
      pageNumber: page.pageNumber,
      pageSize: page.pageSize,
    };
    const res = type === 'stop'
      ? await uni.$API.shiftHandover.getStopList(params)
      : await uni.$API.shiftHandover.getShiftList({
        ...params,
        logType: type === 'abnormal' ? '3' : '1',
      });
    const rows = Array.isArray(res?.data) ? res.data : [];
    setRecordList(type, rows, append);
    updatePageState(type, res, rows);
  };

  const fetchFirstRecordPages = async () => {
    resetRecordPages();
    stopRecords.value = [];
    abnormalRecords.value = [];
    shiftRecords.value = [];
    await Promise.all([
      fetchRecordPage('stop'),
      fetchRecordPage('abnormal'),
      fetchRecordPage('shift'),
    ]);
  };

  const fetchMoreRecordPages = async () => {
    const types = activeRecordTypes.value.filter(type => recordPages.value[type]?.hasMore);
    if (!types.length) return;
    await Promise.all(types.map(type => fetchRecordPage(type, { append: true })));
  };

  // ─── 树加载 ───
  /** 选中 picker 路径后更新选中节点状态 */
  const selectPickerPath = async (path, reloadFn, updateRecords = true) => {
    if (!path.length) return;
    const leaf = path[path.length - 1];
    if (!leaf) return;

    selectedNodeId.value = leaf.id;
    selectedNodeType.value = leaf.type || 'AREA';
    selectedAreaNode.value = leaf;
    selectedPath.value = path.map(item => item.name);
    showLinePicker.value = false;
    activeTab.value = 'all';

    if (updateRecords && reloadFn) {
      reloadFn();
    }
  };

  /** 加载班组排班树并自动选中第一个叶子节点 */
  const loadShiftTree = async (reloadFn) => {
    const orgId = resolveOrgId();
    if (!orgId) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }

    treeLoading.value = true;
    treeErrorText.value = '';
    try {
      const res = await uni.$API.shiftHandover.getShiftTree(orgId);
      if (res?.status === 'success' && res.data) {
        shiftTree.value = normalizeTree(res.data);
        const defaultPath = findFirstLeafPath(shiftTree.value);
        if (defaultPath.length > 1) {
          await selectPickerPath(defaultPath.slice(1), reloadFn);
        } else if (shiftTree.value?.children?.length) {
          const firstChild = shiftTree.value.children[0];
          if (firstChild) {
            await selectPickerPath([firstChild], reloadFn);
          }
        }
      } else {
        shiftTree.value = null;
        treeErrorText.value = t('system.shiftHandoverLoadTreeFail');
        showNoticeModal({ title: t('system.shiftHandoverLoadTreeFail'), icon: 'none' });
      }
    } catch (error) {
      console.error('[交接班] 加载班组排班树失败:', error);
      shiftTree.value = null;
      treeErrorText.value = t('system.shiftHandoverLoadTreeFail');
      showNoticeModal({ title: t('system.shiftHandoverLoadTreeFail'), icon: 'none' });
    } finally {
      treeLoading.value = false;
    }
  };

  // ─── 分页查询入口（供 z-paging @query 使用） ───
  const handlePagingQuery = async (pageNo, pagingRef) => {
    if (!selectedNodeId.value) {
      pagingRef.value?.complete([]);
      return;
    }

    try {
      if (pageNo === 1) {
        recordsLoading.value = true;
        await fetchFirstRecordPages();
        pagingRef.value?.completeByNoMore(filteredActivities.value, !hasMoreActivities.value);
        return;
      }

      if (!hasMoreActivities.value || recordsLoading.value || recordsLoadingMore.value) {
        pagingRef.value?.completeByNoMore([], true);
        return;
      }

      recordsLoadingMore.value = true;
      const prevLen = filteredActivities.value.length;
      await fetchMoreRecordPages();
      const delta = filteredActivities.value.slice(prevLen);
      pagingRef.value?.completeByNoMore(delta, !hasMoreActivities.value);
    } catch (error) {
      console.error('[交接班] 分页加载记录失败:', error);
      if (pageNo === 1) {
        stopRecords.value = [];
        abnormalRecords.value = [];
        shiftRecords.value = [];
        showNoticeModal({ title: t('system.shiftHandoverLoadRecordsFail'), icon: 'none' });
      } else {
        showNoticeModal({ title: t('system.shiftHandoverLoadMoreFail'), icon: 'none' });
      }
      pagingRef.value?.complete(false);
    } finally {
      recordsLoading.value = false;
      recordsLoadingMore.value = false;
    }
  };

  // ─── 删除记录 ───
  const isRecordDeleting = record => deletingRecordIds.value.includes(String(record.rawId || record.id));

  const deleteManufacturingRecord = async (record, reloadFn) => {
    const recordId = String(record.rawId || record.raw?.id || '');
    if (!recordId) {
      showNoticeModal({ title: t('system.shiftHandoverNoRecordId'), icon: 'none' });
      return;
    }

    const deletingId = recordId || record.id;
    if (deletingRecordIds.value.includes(deletingId)) return;
    const recordName = record.type === 'shift' ? t('system.shiftHandoverShiftTab') : t('system.shiftHandoverAbnormalTab');

    const res = await showConfirmModal({
      title: t('common.confirmDelete'),
      content: t('system.shiftHandoverDeleteConfirm', { recordName }),
      cancelText: t('common.cancel'),
      confirmText: t('common.delete'),
      confirmColor: '#e5484d',
    });

    if (!res.confirm) return;

    deletingRecordIds.value = [...deletingRecordIds.value, deletingId];
    uni.showLoading({ title: t('common.deleting'), mask: true });

    try {
      await uni.$API.shiftHandover.deleteManufacturingLog(recordId);
      if (record.type === 'shift') {
        shiftRecords.value = shiftRecords.value.filter(item => String(item.rawId) !== recordId);
      } else {
        abnormalRecords.value = abnormalRecords.value.filter(item => String(item.rawId) !== recordId);
      }
      uni.hideLoading();
      showNoticeModal({ title: t('common.deleteSuccess'), icon: 'success' });
      if (reloadFn) reloadFn();
    } catch (error) {
      console.error(`[交接班] 删除${recordName}失败:`, error);
      uni.hideLoading();
      showNoticeModal({
        title: getErrorMessage(error) || t('common.deleteFail'),
        icon: 'none',
      });
    } finally {
      deletingRecordIds.value = deletingRecordIds.value.filter(item => item !== deletingId);
    }
  };

  // ─── Picker 操作 ───
  const openLineSelector = () => { showLinePicker.value = true; };
  const confirmScope = async ({ path }, reloadFn) => {
    const rawPath = path.map(node => node.raw || node);
    await selectPickerPath(rawPath, reloadFn);
  };

  // ─── 导航操作 ───
  const goIndicator = () => {
    if (!hasSelectedLine.value) {
      showNoticeModal({ title: t('system.shiftHandoverChooseLineHint'), icon: 'none' });
      return;
    }
    const orgId = resolveOrgId();
    if (!orgId) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    const query = {
      orgId,
      areaId: selectedNodeId.value,
      nodeId: selectedNodeId.value,
      nodeType: selectedNodeType.value || 'AREA',
      area: encodeURIComponent(JSON.stringify(selectedAreaNode.value || {})),
      path: encodeURIComponent(JSON.stringify(selectedPath.value)),
    };
    const queryString = Object.entries(query).map(([key, value]) => `${key}=${value}`).join('&');
    uni.navigateTo({ url: `/pages/production/shift-production-indicators?${queryString}` });
  };

  const createRecord = () => {
    if (!hasSelectedLine.value || !selectedAreaNode.value) {
      showNoticeModal({ title: t('system.shiftHandoverChooseSection'), icon: 'none' });
      return;
    }
    const orgId = resolveOrgId();
    if (!orgId) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    const query = {
      orgId,
      area: encodeURIComponent(JSON.stringify(selectedAreaNode.value)),
      path: encodeURIComponent(JSON.stringify(selectedPath.value)),
    };
    const queryString = Object.entries(query).map(([key, value]) => `${key}=${value}`).join('&');
    uni.showActionSheet({
      itemList: [t('system.shiftHandoverAbnormalTab'), t('system.shiftHandoverShiftTab')],
      success: res => {
        const targetUrl = res.tapIndex === 0
          ? '/pages/production/abnormal-report-create'
          : '/pages/production/manufacturing-log-create';
        uni.navigateTo({ url: `${targetUrl}?${queryString}` });
      },
    });
  };

  const goHistory = () => {
    const query = {
      orgId: resolveOrgId(),
      nodeId: selectedNodeId.value,
      nodeType: selectedNodeType.value || 'AREA',
    };
    const queryString = Object.entries(query)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
    uni.navigateTo({ url: `/pages/production/shift-handover-history${queryString ? `?${queryString}` : ''}` });
  };

  const goStopRecordPage = (record, actionKey) => {
    const orgId = resolveOrgId();
    if (!orgId) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    const stopType = actionKey === RECORD_ACTION_KEYS.normal ? 'normal' : 'exception';
    const storageKey = `stopRecordCreate:${Date.now()}`;
    uni.setStorageSync(storageKey, {
      record: record.raw || {},
      area: selectedAreaNode.value || {},
      path: selectedPath.value,
    });
    const query = { type: stopType, orgId, nodeId: selectedNodeId.value, nodeType: selectedNodeType.value || 'AREA', storageKey };
    const queryString = Object.entries(query)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');
    uni.navigateTo({ url: `/pages/production/stop-record-create?${queryString}` });
  };

  const goStopSplitPage = record => {
    const orgId = resolveOrgId();
    if (!orgId) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    const storageKey = `stopRecordSplit:${Date.now()}`;
    uni.setStorageSync(storageKey, {
      record: record.raw || {},
      area: selectedAreaNode.value || {},
      path: selectedPath.value,
    });
    const query = { orgId, nodeId: selectedNodeId.value, nodeType: selectedNodeType.value || 'AREA', storageKey };
    const queryString = Object.entries(query)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');
    uni.navigateTo({ url: `/pages/production/stop-record-split?${queryString}` });
  };

  /** 统一处理记录行操作按钮点击 */
  const handleRecordAction = async (record, actionKey, reloadFn) => {
    if (record.type === 'stop' && actionKey === RECORD_ACTION_KEYS.split) {
      goStopSplitPage(record);
      return;
    }
    if (record.type === 'stop' && (actionKey === RECORD_ACTION_KEYS.normal || actionKey === RECORD_ACTION_KEYS.abnormal)) {
      goStopRecordPage(record, actionKey);
      return;
    }
    if ((record.type === 'abnormal' || record.type === 'shift') && actionKey === RECORD_ACTION_KEYS.delete) {
      await deleteManufacturingRecord(record, reloadFn);
      return;
    }
    if ((record.type !== 'abnormal' && record.type !== 'shift') || actionKey !== RECORD_ACTION_KEYS.edit) {
      const actionLabel = record.actions?.find(item => item.key === actionKey)?.label || actionKey;
      showNoticeModal({ title: t('system.shiftHandoverActionPending', { action: actionLabel }), icon: 'none' });
      return;
    }
    const orgId = resolveOrgId();
    if (!orgId) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    const storageKey = record.type === 'shift' ? 'manufacturingLogEditRecord' : 'abnormalReportEditRecord';
    const targetUrl = record.type === 'shift'
      ? '/pages/production/manufacturing-log-create'
      : '/pages/production/abnormal-report-create';
    uni.setStorageSync(storageKey, { record: record.raw || {}, path: selectedPath.value });
    uni.navigateTo({ url: `${targetUrl}?mode=edit&id=${record.rawId || ''}&orgId=${orgId}` });
  };

  return {
    // 状态
    shiftTree,
    showLinePicker,
    selectedPath,
    selectedAreaNode,
    selectedNodeId,
    selectedNodeType,
    activeTab,
    treeLoading,
    treeErrorText,
    recordsLoading,
    recordsLoadingMore,
    hasShownOnce,
    displayActivities,
    deletingRecordIds,
    recordPageSize,

    // 计算属性
    hasSelectedLine,
    currentLineLabel,
    summaryCards,
    filteredActivities,
    scopeOptions,
    emptyActivityText,
    activityTabs,

    // 方法
    resolveOrgId,
    loadShiftTree,
    handlePagingQuery,
    isRecordDeleting,
    deleteManufacturingRecord,
    selectPickerPath,
    openLineSelector,
    confirmScope,
    goIndicator,
    createRecord,
    goHistory,
    handleRecordAction,
  };
};
