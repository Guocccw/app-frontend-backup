
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { formatDisplayDatetime } from '../utils/repair-list-format.js';
import { resolveRepairApiErrorMessage } from '../utils/repair-api-error.js';

/**
 * 维修列表页：待我处理 Tab 批量派工/延期/完工
 * @param {import('vue').ComputedRef<string>} orgId
 */
export function useRepairBatch(orgId) {
  const { t } = useI18n();
  /** 由 repair.vue 在 useRepairList 初始化后 bindList，避免 composable 循环依赖 */
  let recordListRef = null;
  let reloadPagingFn = null;
  let fetchRepairTaskCountFn = null;

  const bindList = ({ recordList, reloadPaging, fetchRepairTaskCount }) => {
    recordListRef = recordList;
    reloadPagingFn = reloadPaging;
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
      dispatch: t('repair.repairBatchDispatch'),
      finished: t('repair.repairBatchComplete'),
      delay: t('repair.repairBatchDelay'),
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

  /** 已选条数，供批量底栏展示（对齐用例：全选后显示全部记录数量） */
  const selectedCount = computed(() => selectedIds.value.filter(Boolean).length);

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
    reloadPagingFn?.();
  };

  const onBatchCancel = () => {
    resetBatchState();
    reloadPagingFn?.();
  };

  const onBatchOpenDialog = () => {
    const ids = selectedIds.value.filter(Boolean);
    if (!ids.length) {
      showNoticeModal({ title: t('repair.repairBatchSelectTask'), icon: 'none' });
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
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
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
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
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
    // 对齐旧版 datetimepicker：confirm 写入毫秒时间戳（date.getTime()）
    const ts = Number(event?.value ?? batchDatetimePickerValue.value);
    if (!Number.isFinite(ts) || ts <= 0) {
      return;
    }
    batchData.value = {
      ...batchData.value,
      [batchDatetimePickerField.value]: ts,
    };
    batchDatetimePickerShow.value = false;
  };

  const validateBatchDispatch = () => {
    if (!batchData.value.accountList?.length) {
      showNoticeModal({
        title: t('repair.repairTaskValidateMaintainer'),
        icon: 'none',
      });
      return false;
    }
    return true;
  };

  const validateBatchDelay = () => {
    if (!(batchData.value.delayDescription || '').trim()) {
      showNoticeModal({
        title: t('repair.repairBatchValidateDelayDesc'),
        icon: 'none',
      });
      return false;
    }
    return true;
  };

  const validateBatchFinished = () => {
    const startTs = Number(batchData.value.maintTaskStartDate);
    const endTs = Number(batchData.value.maintTaskEndDate);
    if (!Number.isFinite(startTs) || startTs <= 0) {
      showNoticeModal({
        title: t('repair.repairBatchValidateActualStart'),
        icon: 'none',
      });
      return false;
    }
    if (!Number.isFinite(endTs) || endTs <= 0) {
      showNoticeModal({
        title: t('repair.repairBatchValidateActualEnd'),
        icon: 'none',
      });
      return false;
    }
    // 对齐旧版 validDataFinished：开始/结束须为正时间戳且结束 > 开始
    if (startTs >= endTs) {
      showNoticeModal({
        title: t('repair.repairBatchValidateTimeOrder'),
        icon: 'none',
      });
      return false;
    }
    return true;
  };

  /**
   * 对齐旧版 eqtrepairmain：batchData.ids = selIds 后整包提交；
   * 深拷贝去掉响应式代理，日期强制为毫秒时间戳（与 datetimepicker getTime 一致）
   */
  const buildBatchPayload = ids => {
    if (batchType.value === 'dispatch') {
      return JSON.parse(
        JSON.stringify({
          ...batchData.value,
          ids,
          cooperateWithStaff: batchData.value.cooperateWithStaff || '',
          headOfSecurityAccount:
            batchData.value.headOfSecurityAccount || null,
        })
      );
    }
    if (batchType.value === 'delay') {
      return {
        ids,
        delayDescription: (batchData.value.delayDescription || '').trim(),
      };
    }
    if (batchType.value === 'finished') {
      return JSON.parse(
        JSON.stringify({
          ids,
          completeDesc: batchData.value.completeDesc || '',
          maintTaskStartDate: Number(batchData.value.maintTaskStartDate),
          maintTaskEndDate: Number(batchData.value.maintTaskEndDate),
        })
      );
    }
    return null;
  };

  const finishBatchOperation = async message => {
    // 先关批量弹窗，再提示，避免与 u-popup 层级竞态
    batchDialogShow.value = false;
    resetBatchState();
    showNoticeModal({ title: message, icon: 'none' });
    await fetchRepairTaskCountFn?.();
    reloadPagingFn?.();
  };

  const onBatchDialogConfirm = async () => {
    if (batchSubmitting.value) {
      return;
    }
    const ids = selectedIds.value.filter(Boolean);
    if (!ids.length) {
      showNoticeModal({ title: t('repair.repairBatchSelectTask'), icon: 'none' });
      return;
    }

    if (batchType.value === 'dispatch') {
      if (!validateBatchDispatch()) {
        return;
      }
    } else if (batchType.value === 'delay') {
      if (!validateBatchDelay()) {
        return;
      }
    } else if (batchType.value === 'finished') {
      if (!validateBatchFinished()) {
        return;
      }
    } else {
      return;
    }

    const payload = buildBatchPayload(ids);
    if (!payload) {
      return;
    }

    // 校验通过即关闭批量弹窗，避免后续提示/加载被盖住
    batchDialogShow.value = false;

    batchSubmitting.value = true;
    uni.showLoading({ title: t('common.loading'), mask: true });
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
          dispatch: t('repair.repairBatchDispatchSuccess'),
          delay: t('repair.repairBatchDelaySuccess'),
          finished: t('repair.repairBatchCompleteSuccess'),
        };
        // 对齐旧版：成功 Toast 优先展示接口 data（部分成功文案），否则默认成功语
        await finishBatchOperation(res.data || successMap[batchType.value]);
        return;
      }
      showNoticeModal({
        title: resolveRepairApiErrorMessage(
          res,
          t('repair.repairBatchSubmitFail')
        ),
        icon: 'none',
        duration: 3000,
      });
    } catch (error) {
      console.error('[设备维修] 批量处理失败:', error);
      // 对齐旧版 AJAX failure：直接展示后端 errmsg（如「服务异常」）
      showNoticeModal({
        title: resolveRepairApiErrorMessage(
          error,
          t('repair.repairBatchSubmitFail')
        ),
        icon: 'none',
        duration: 3000,
      });
    } finally {
      uni.hideLoading();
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
    selectedCount,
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
