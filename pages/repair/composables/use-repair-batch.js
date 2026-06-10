import { ref, computed } from 'vue';
import { API } from '@/api/index.js';
import { $t } from '@/locale';
import { formatDisplayDatetime } from '../utils/repair-list-format.js';

/**
 * 维修列表页：待我处理 Tab 批量派工/延期/完工
 * @param {import('vue').ComputedRef<string>} orgId
 */
export function useRepairBatch(orgId) {
  /** 由 repair.vue 在 useRepairList 初始化后 bindList，避免 composable 循环依赖 */
  let recordListRef = null;
  let getRepairListFn = null;
  let fetchRepairTaskCountFn = null;

  const bindList = ({ recordList, getRepairList, fetchRepairTaskCount }) => {
    recordListRef = recordList;
    getRepairListFn = getRepairList;
    fetchRepairTaskCountFn = fetchRepairTaskCount;
  };
  const batchFlag = ref(false);
  const batchType = ref('');
  const batchStatusFilter = ref([]);
  const selectedIds = ref([]);
  const checkAll = ref(false);
  const batchDialogShow = ref(false);
  const batchSubmitting = ref(false);
  const batchData = ref({});
  const batchMaintainerPickerShow = ref(false);
  const batchSafetyLeaderPickerShow = ref(false);
  const batchDatetimePickerShow = ref(false);
  const batchDatetimePickerValue = ref(Date.now());
  const batchDatetimePickerField = ref('');

  const batchDialogTitle = computed(() => {
    const map = {
      dispatch: $t('device.repairBatchDispatch'),
      finished: $t('device.repairBatchComplete'),
      delay: $t('device.repairBatchDelay'),
    };
    return map[batchType.value] || '';
  });

  const batchMaintainerLabel = computed(() => {
    const list = batchData.value.accountList || [];
    return list
      .map(row => row.personName || row.name || '')
      .filter(Boolean)
      .join(',');
  });

  const batchSafetyLeaderLabel = computed(() => {
    const user = batchData.value.headOfSecurityAccount;
    return user?.personName || user?.name || '';
  });

  const batchSafetyLeaderDefaultUser = computed(
    () => batchData.value.headOfSecurityAccount || null
  );

  const batchActualStartText = computed(() =>
    formatDisplayDatetime(batchData.value.maintTaskStartDate)
  );

  const batchActualEndText = computed(() =>
    formatDisplayDatetime(batchData.value.maintTaskEndDate)
  );

  const resetBatchState = () => {
    batchFlag.value = false;
    batchType.value = '';
    batchStatusFilter.value = [];
    selectedIds.value = [];
    checkAll.value = false;
    batchDialogShow.value = false;
    batchData.value = {};
  };

  const isItemSelected = id => selectedIds.value.includes(id);

  const syncCheckAllState = list => {
    const rows = list || recordListRef?.value || [];
    if (!rows.length) {
      checkAll.value = false;
      return;
    }
    checkAll.value = rows.every(item => selectedIds.value.includes(item.id));
  };

  const toggleItemSelect = id => {
    if (!id) {
      return;
    }
    const list = [...selectedIds.value];
    const index = list.indexOf(id);
    if (index >= 0) {
      list.splice(index, 1);
    } else {
      list.push(id);
    }
    selectedIds.value = list;
    syncCheckAllState();
  };

  const onBatchCheckAll = () => {
    checkAll.value = !checkAll.value;
    selectedIds.value = checkAll.value
      ? (recordListRef?.value || []).map(item => item.id).filter(Boolean)
      : [];
  };

  /** 进入批量模式并刷新列表，与旧版 handleCheck 一致 */
  const onBatchEnter = type => {
    batchType.value = type;
    batchFlag.value = true;
    selectedIds.value = [];
    checkAll.value = false;
    batchStatusFilter.value = type === 'dispatch' ? ['XINJIAN'] : ['DAIZHIXING'];
    getRepairListFn?.(true);
  };

  const onBatchCancel = () => {
    resetBatchState();
    getRepairListFn?.(true);
  };

  const onBatchOpenDialog = () => {
    const ids = selectedIds.value.filter(Boolean);
    if (!ids.length) {
      uni.showToast({ title: $t('device.repairBatchSelectTask'), icon: 'none' });
      return;
    }
    batchData.value = {};
    batchDialogShow.value = true;
  };

  const onBatchDialogClose = () => {
    if (batchSubmitting.value) {
      return;
    }
    batchDialogShow.value = false;
    batchData.value = {};
  };

  const onBatchSelectMaintainer = () => {
    if (!orgId.value) {
      uni.showToast({ title: $t('device.repairTaskOrgMissing'), icon: 'none' });
      return;
    }
    batchMaintainerPickerShow.value = true;
  };

  const onBatchMaintainerConfirm = users => {
    batchData.value = {
      ...batchData.value,
      accountList: (users || []).map(user => ({
        id: user.id,
        personName: user.personName || user.name || '',
        name: user.name || user.personName || '',
      })),
    };
    batchMaintainerPickerShow.value = false;
  };

  const onBatchSelectSafetyLeader = () => {
    if (!orgId.value) {
      uni.showToast({ title: $t('device.repairTaskOrgMissing'), icon: 'none' });
      return;
    }
    batchSafetyLeaderPickerShow.value = true;
  };

  const onBatchSafetyLeaderConfirm = users => {
    const user = users && users[0];
    if (user) {
      batchData.value = {
        ...batchData.value,
        headOfSecurityAccount: {
          id: user.id,
          personName: user.personName || user.name || '',
          name: user.name || user.personName || '',
        },
      };
    }
    batchSafetyLeaderPickerShow.value = false;
  };

  const openBatchDatetimePicker = field => {
    batchDatetimePickerField.value = field;
    const currentValue = batchData.value[field];
    batchDatetimePickerValue.value = currentValue || Date.now();
    batchDatetimePickerShow.value = true;
  };

  const onBatchDatetimeConfirm = event => {
    const ts = event?.value ?? batchDatetimePickerValue.value;
    batchData.value = {
      ...batchData.value,
      [batchDatetimePickerField.value]: ts,
    };
    batchDatetimePickerShow.value = false;
  };

  const validateBatchDispatch = () => {
    if (!batchData.value.accountList?.length) {
      uni.showToast({
        title: $t('device.repairTaskValidateMaintainer'),
        icon: 'none',
      });
      return false;
    }
    return true;
  };

  const validateBatchDelay = () => {
    if (!(batchData.value.delayDescription || '').trim()) {
      uni.showToast({
        title: $t('device.repairBatchValidateDelayDesc'),
        icon: 'none',
      });
      return false;
    }
    return true;
  };

  const validateBatchFinished = () => {
    if (!batchData.value.maintTaskStartDate) {
      uni.showToast({
        title: $t('device.repairBatchValidateActualStart'),
        icon: 'none',
      });
      return false;
    }
    if (!batchData.value.maintTaskEndDate) {
      uni.showToast({
        title: $t('device.repairBatchValidateActualEnd'),
        icon: 'none',
      });
      return false;
    }
    if (batchData.value.maintTaskStartDate >= batchData.value.maintTaskEndDate) {
      uni.showToast({
        title: $t('device.repairBatchValidateTimeOrder'),
        icon: 'none',
      });
      return false;
    }
    return true;
  };

  const finishBatchOperation = async message => {
    uni.showToast({ title: message, icon: 'none' });
    batchDialogShow.value = false;
    resetBatchState();
    await Promise.all([
      fetchRepairTaskCountFn?.(),
      getRepairListFn?.(true),
    ]);
  };

  const onBatchDialogConfirm = async () => {
    if (batchSubmitting.value) {
      return;
    }
    const ids = selectedIds.value.filter(Boolean);
    if (!ids.length) {
      uni.showToast({ title: $t('device.repairBatchSelectTask'), icon: 'none' });
      return;
    }

    let payload = null;
    if (batchType.value === 'dispatch') {
      if (!validateBatchDispatch()) {
        return;
      }
      payload = {
        ids,
        accountList: batchData.value.accountList,
        headOfSecurityAccount: batchData.value.headOfSecurityAccount || null,
        cooperateWithStaff: batchData.value.cooperateWithStaff || '',
      };
    } else if (batchType.value === 'delay') {
      if (!validateBatchDelay()) {
        return;
      }
      payload = {
        ids,
        delayDescription: (batchData.value.delayDescription || '').trim(),
      };
    } else if (batchType.value === 'finished') {
      if (!validateBatchFinished()) {
        return;
      }
      payload = {
        ids,
        completeDesc: batchData.value.completeDesc || '',
        maintTaskStartDate: batchData.value.maintTaskStartDate,
        maintTaskEndDate: batchData.value.maintTaskEndDate,
      };
    } else {
      return;
    }

    batchSubmitting.value = true;
    try {
      let res = null;
      if (batchType.value === 'dispatch') {
        res = await API.repair.batchDispatchRepairTasks(payload);
      } else if (batchType.value === 'delay') {
        res = await API.repair.batchDelayRepairTasks(payload);
      } else if (batchType.value === 'finished') {
        res = await API.repair.batchCompleteRepairTasks(payload);
      }
      if (res?.status === 'success') {
        const successMap = {
          dispatch: $t('device.repairBatchDispatchSuccess'),
          delay: $t('device.repairBatchDelaySuccess'),
          finished: $t('device.repairBatchCompleteSuccess'),
        };
        await finishBatchOperation(res.data || successMap[batchType.value]);
        return;
      }
      uni.showToast({
        title: res?.message || $t('device.repairBatchSubmitFail'),
        icon: 'none',
      });
    } catch (error) {
      console.error('[设备维修] 批量处理失败:', error);
      uni.showToast({ title: $t('device.repairBatchSubmitFail'), icon: 'none' });
    } finally {
      batchSubmitting.value = false;
    }
  };

  /** 供 useRepairList 注入的批量上下文 */
  const batchCtx = {
    batchFlag,
    batchStatusFilter,
    resetBatchState,
    syncCheckAllState,
  };

  return {
    bindList,
    batchCtx,
    batchFlag,
    batchType,
    selectedIds,
    checkAll,
    batchDialogShow,
    batchData,
    batchMaintainerPickerShow,
    batchSafetyLeaderPickerShow,
    batchDatetimePickerShow,
    batchDatetimePickerValue,
    batchDatetimePickerField,
    batchDialogTitle,
    batchMaintainerLabel,
    batchSafetyLeaderLabel,
    batchSafetyLeaderDefaultUser,
    batchActualStartText,
    batchActualEndText,
    isItemSelected,
    toggleItemSelect,
    onBatchCheckAll,
    onBatchEnter,
    onBatchCancel,
    onBatchOpenDialog,
    onBatchDialogClose,
    onBatchSelectMaintainer,
    onBatchMaintainerConfirm,
    onBatchSelectSafetyLeader,
    onBatchSafetyLeaderConfirm,
    openBatchDatetimePicker,
    onBatchDatetimeConfirm,
    onBatchDialogConfirm,
  };
}
