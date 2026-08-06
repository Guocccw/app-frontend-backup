import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { createVoiceInputRecorder } from '@/utils/voice-input-recorder.js';
import { getUserContext } from '@/pages/mine/scan/utils/scan-device.js';
import {
  buildPatrolDetailQueryParams,
  buildWarningMessage,
  filterPatrolTasksByPlanId,
  filterVisiblePatrolTasks,
  formatInspectionSubmitToast,
  interpolateI18nMessage,
  isLossPatrolStatus,
  isPendingPatrolStatus,
  isReadOnlyPatrolStatus,
  normalizeEquipmentView,
  normalizePatrolTaskList,
  normalizePatrolTaskRows,
  normalizeWarningPopupData,
  pickLossSummaryFromTasks,
  pickSummaryFromTasks,
  unwrapApiData,
} from '../utils/inspection-detail.js';
import {
  appendUnboundRfidChildPatrolTasks,
  clearLocalTasks,
  fetchOpcValue,
  getOptionLabel,
  getOptionValue,
  getSelectOptions,
  getTaskDraftKeys,
  isTemperatureItem,
  judgeItemDecide,
  normalizeNumberInput,
  prefetchOpcValues,
  prepareEditableTasks,
  resolveSubmitErrorMessage,
  saveLocalTasks,
  submitPatrolTaskList,
  switchBinarySelectItem,
  toggleTreatedOnSite,
} from '../utils/inspection-patrol-executor.js';
import {
  buildLocalVibraChartPayload,
  buildThermalModelText,
  detectIsS60Device,
  detectThermalDevice,
} from '../utils/inspection-measure.js';
import { sortPatrolTasks } from '../utils/inspection-task-sort.js';
import { INSPECTION_TASK_LIST_REFRESH_KEY } from '../utils/inspection-task-list.js';
import {
  buildWaveformNavigateUrl,
  hasChartData,
  WAVE_STORAGE_KEY,
  writeWaveformPayloadToStorage,
} from '../utils/waveform-spectrum.js';

export function useInspectionDetailPage() {
  const { t } = useI18n();
  const userStore = userInfoStore();

  const pageLoading = ref(true);
  const submitting = ref(false);
  const routeStatus = ref('PATROLED');
  const routeNavTitle = ref('');
  const equipmentView = ref(null);
  const rawTaskList = ref([]);
  const summaryView = ref(null);
  const canSubmit = ref(false);
  /** 统计分析等：按 taskId 进入的单任务只读结果（对齐归档 eqtAnalysisPatrolDetail） */
  const isTaskIdEntry = ref(false);
  const isS60 = ref(false);
  const voicePopupShow = ref(false);
  const voicePopupInitialText = ref('');
  /** 当前打开语音弹窗对应的巡检项 */
  let voiceTargetItem = null;
  let allowSaveDraft = true;
  /** 扫码/RFID 校验进行中，避免连刷重复解锁 */
  let verifyingPatrolIdentity = false;

  const taskList = computed(() =>
    normalizePatrolTaskList(rawTaskList.value, t)
  );
  const showSummary = computed(() => isReadOnlyPatrolStatus(routeStatus.value));
  const isLossDetail = computed(() => isLossPatrolStatus(routeStatus.value));
  const isPendingDetail = computed(() =>
    isPendingPatrolStatus(routeStatus.value)
  );
  const canEditItems = computed(() => canSubmit.value && isPendingDetail.value);
  const showSimpleList = computed(
    () => isPendingDetail.value && !canSubmit.value && !isTaskIdEntry.value
  );
  const showLossEditor = computed(
    () => isLossDetail.value && canSubmit.value && !isTaskIdEntry.value
  );
  const showSubmitFooter = computed(
    () =>
      !isTaskIdEntry.value &&
      canSubmit.value &&
      (isPendingDetail.value || isLossDetail.value)
  );
  const showScanFooter = computed(
    () =>
      !isTaskIdEntry.value &&
      isPendingDetail.value &&
      !canSubmit.value &&
      rawTaskList.value.length > 0
  );
  const navTitle = computed(
    () =>
      routeNavTitle.value ||
      equipmentView.value?.navTitle ||
      equipmentView.value?.title ||
      ''
  );

  const hasWarning = ref(false);
  const warnLevel = ref('');
  const warnMessage = ref('');
  const warnPopupShow = ref(false);
  const warnPopupData = ref({ bugReports: [], repairTasks: [] });
  /** 加载失败自动返回定时器：卸载时清掉，避免回退与渲染竞态 */
  let navigateBackTimer = null;

  // 仅用于详情内已落盘录音的试听；录入走公共 custom-voice-input-popup
  const audioRecorder = createVoiceInputRecorder();

  function detectThermalDeviceByEquipment(equipment) {
    // 先用启发式占位，随后异步用原生 is_s60 覆盖（对齐归档 isS60Phone）
    isS60.value = detectThermalDevice(buildThermalModelText(equipment));
    detectIsS60Device()
      .then(flag => {
        isS60.value = !!flag;
      })
      .catch(() => {
        // 保持启发式结果
      });
  }

  async function loadEquipmentByCode(code) {
    const res = await API.repair.queryEquipmentByCodeOrRfid({ code });
    const equipment = unwrapApiData(res);
    if (!equipment?.id) {
      throw new Error('equipment not found');
    }
    return equipment;
  }

  async function loadRunState(eqtId) {
    try {
      const res = await API.inspectionTask.findEqtRunningStatus(eqtId);
      const data = unwrapApiData(res);
      if (typeof data === 'string') return data;
      return (
        data?.runningStatusName ||
        data?.runningStatus ||
        data?.statusName ||
        data?.status ||
        data?.name ||
        ''
      );
    } catch (error) {
      console.warn('[巡检详情] 运行状态加载失败:', error);
      return '';
    }
  }

  async function loadPatrolTasks(equipmentId, options) {
    const status = String(options.status || '').toUpperCase();
    const planId = options.planId;
    // planId 为空或 -1（无计划）时不传计划维度
    const hasPlanId =
      planId !== undefined &&
      planId !== null &&
      planId !== '' &&
      String(planId) !== '-1';

    // 归档 clickItem：eqt 项通常不带 planId，待检详情实际走 listTopatrolByEqt；
    // app 列表回填了分组 planId 后若走 listPatrolByParams，易被滤空。
    // 待检统一先拉设备待检任务，再按 planId 客户端过滤（无匹配则回退全量）。
    // 扫 RFID/二维码：父设备任务 + 未绑 RFID 子设备待检任务一并带出（时效内 isNow）。
    if (status === 'TOPATROL') {
      const res = await API.inspectionTask.listTopatrolByEqt(equipmentId);
      let rows = normalizePatrolTaskRows(unwrapApiData(res));
      rows = await appendUnboundRfidChildPatrolTasks(equipmentId, rows);
      return hasPlanId ? filterPatrolTasksByPlanId(rows, planId) : rows;
    }

    const params = buildPatrolDetailQueryParams({
      equipmentId,
      planId: hasPlanId ? planId : undefined,
      status: options.status,
      actualEndTimeStart: options.actualEndTimeStart,
      actualEndTimeEnd: options.actualEndTimeEnd,
      actualAccountIds: options.actualAccountIds,
      scheduleEndTimeStart: options.scheduleEndTimeStart,
      scheduleEndTimeEnd: options.scheduleEndTimeEnd,
      lossAccountIds: options.lossAccountIds,
    });

    const res = await API.inspectionTask.listPatrolByParams(params);
    return normalizePatrolTaskRows(unwrapApiData(res));
  }

  function isScannedEntry(options = {}) {
    const scanned = options.scanned;
    return scanned === '1' || scanned === 1 || scanned === 'true';
  }

  function initSubmitState(status, options = {}) {
    // 归档：待检从列表进入需扫码后才可提交；漏检可直接填写说明提交
    if (isLossPatrolStatus(status)) {
      canSubmit.value = true;
      return;
    }
    canSubmit.value = isScannedEntry(options);
  }

  /** 组装可见性过滤用的用户上下文（含班组） */
  function buildPatrolVisibilityUserContext() {
    const base = getUserContext();
    const info = userStore.userInfo || {};
    const teams =
      info.teams ||
      info.teamList ||
      info.baseTeams ||
      info.orgUnit?.teams ||
      info.accountTeams ||
      [];
    return {
      ...base,
      teams: Array.isArray(teams) ? teams : [],
    };
  }

  function applyLoadedTasks(tasks) {
    let next = Array.isArray(tasks) ? tasks : [];
    const beforeCount = next.length;
    // 待检扫码：仅展示当前用户有权限执行的任务。
    // 统计分析按 taskId 进入的是只读详情，任务已由统计列表返回，不应再按可执行人过滤。
    if (isPendingPatrolStatus(routeStatus.value) && !isTaskIdEntry.value) {
      next = filterVisiblePatrolTasks(
        next,
        buildPatrolVisibilityUserContext(),
        equipmentView.value || {}
      );
      if (beforeCount > 0 && next.length === 0) {
        showNoticeModal({
          title: t('inspectionTask.detailNoVisibleTasks'),
          icon: 'none',
        });
      }
    }
    rawTaskList.value = prepareEditableTasks(sortPatrolTasks(next));
    summaryView.value = isLossPatrolStatus(routeStatus.value)
      ? pickLossSummaryFromTasks(taskList.value, t)
      : pickSummaryFromTasks(taskList.value);
    // 只读已检/漏检：预下载语音附件（对齐隐患详情 prefetch）
    if (!isPendingPatrolStatus(routeStatus.value)) {
      prefetchTaskAudios(taskList.value);
    }
  }

  async function refreshWarningBanner(eqtId) {
    try {
      const res = await API.inspectionTask.queryBugReportViewType(eqtId);
      const data = unwrapApiData(res);
      if (data?.bugReportViewTypeEnum) {
        hasWarning.value = true;
        warnLevel.value = data.bugReportViewTypeEnum;
        warnMessage.value = buildWarningMessage(data, t);
      } else {
        hasWarning.value = false;
        warnLevel.value = '';
        warnMessage.value = '';
      }
    } catch (error) {
      console.warn('[巡检详情] 警告信息加载失败:', error);
      hasWarning.value = false;
    }
  }

  async function openWarningPopup() {
    if (!equipmentView.value?.id || !warnLevel.value) return;
    try {
      const res = await API.inspectionTask.queryBugReportRecent(
        equipmentView.value.id,
        warnLevel.value
      );
      warnPopupData.value = normalizeWarningPopupData(unwrapApiData(res));
      warnPopupShow.value = true;
    } catch (error) {
      console.error('[巡检详情] 警告明细加载失败:', error);
      showNoticeModal({
        title: t('inspectionTask.detailWarnLoadFailed'),
        icon: 'none',
      });
    }
  }

  function clearNavigateBackTimer() {
    if (navigateBackTimer) {
      clearTimeout(navigateBackTimer);
      navigateBackTimer = null;
    }
  }

  function scheduleNavigateBack(delayMs = 1500) {
    clearNavigateBackTimer();
    navigateBackTimer = setTimeout(() => {
      navigateBackTimer = null;
      // App Weex：页面仍在 patch 时立刻返回易触发 nodeId of null，延后一帧再退
      setTimeout(() => {
        try {
          uni.navigateBack();
        } catch (error) {
          console.warn('[巡检详情] navigateBack 失败:', error);
        }
      }, 50);
    }, delayMs);
  }

  async function fetchDetail(options = {}) {
    clearNavigateBackTimer();
    pageLoading.value = true;
    try {
      // 台账/统计分析：taskId 精确查（旧 eqtAnalysisPatrolDetail → getPatrolTask）
      if (options.taskId) {
        allowSaveDraft = false;
        isTaskIdEntry.value = true;
        routeStatus.value = options.status || 'PATROLED';
        // 只读结果页，不启用扫码提交/漏检说明
        canSubmit.value = false;

        const task = unwrapApiData(
          await API.inspectionTask.getPatrolTask(options.taskId)
        );
        if (!task?.taskItemList?.length) {
          showNoticeModal({
            title: t('inspectionTask.detailEmptyItems'),
            icon: 'none',
          });
          scheduleNavigateBack(1200);
          return;
        }

        const equipment = task.equipment || {};
        const runState = equipment.id ? await loadRunState(equipment.id) : '';
        equipmentView.value = normalizeEquipmentView(equipment, runState, t);
        detectThermalDeviceByEquipment(equipmentView.value);
        applyLoadedTasks([task]);
        return;
      }

      isTaskIdEntry.value = false;

      const code = decodeURIComponent(options.code || '');
      if (!code) {
        throw new Error('missing code');
      }

      routeStatus.value = options.status || 'PATROLED';
      routeNavTitle.value = decodeURIComponent(
        options.title || options.navTitle || ''
      );
      initSubmitState(routeStatus.value, options);

      const equipment = await loadEquipmentByCode(code);
      // 漏检/已检：优先用列表 queryOpexPatrolList 回传的 eqtId 作为 listPatrolByParams.equipmentId
      //（按编码反查的 equipment.id 可能与运维列表 eqtId 不一致）
      const listEqtId = String(
        options.eqtId || options.equipmentId || ''
      ).trim();
      const patrolEquipmentId = listEqtId || equipment.id;
      const equipmentForView = listEqtId
        ? { ...equipment, id: listEqtId }
        : equipment;

      const [runState, tasks] = await Promise.all([
        loadRunState(patrolEquipmentId),
        loadPatrolTasks(patrolEquipmentId, {
          planId: options.planId,
          status: routeStatus.value,
          // 列表筛选透传；深链无时间参数时不强制近 24h（对齐归档）
          actualEndTimeStart: options.actualEndTimeStart,
          actualEndTimeEnd: options.actualEndTimeEnd,
          actualAccountIds: options.actualAccountIds,
          scheduleEndTimeStart: options.scheduleEndTimeStart,
          scheduleEndTimeEnd: options.scheduleEndTimeEnd,
          lossAccountIds: options.lossAccountIds,
        }),
      ]);

      // 先挂设备与警告（对齐归档：即使任务为空也展示设备头）
      equipmentView.value = normalizeEquipmentView(equipmentForView, runState, t);
      detectThermalDeviceByEquipment(equipmentView.value);
      await refreshWarningBanner(patrolEquipmentId);

      if (!Array.isArray(tasks) || !tasks.length) {
        rawTaskList.value = [];
        summaryView.value = null;
        showNoticeModal({
          title: t('inspectionTask.detailEmptyItems'),
          icon: 'none',
        });
        return;
      }

      applyLoadedTasks(tasks);

      if (canEditItems.value) {
        await prefetchOpcValues(rawTaskList.value);
      }
    } catch (error) {
      console.error('[巡检详情] 加载失败:', error);
      equipmentView.value = null;
      rawTaskList.value = [];
      summaryView.value = null;
      showNoticeModal({
        title: t('inspectionTask.detailLoadFailed'),
        icon: 'none',
      });
      // 保持 loading，避免 App 先挂载空态/u-empty 再 navigateBack 触发 Weex nodeId of null
      scheduleNavigateBack(1500);
      return;
    } finally {
      // 仅在未安排「失败返回」时结束 loading；失败路径保持 loading 直到页面卸载
      if (!navigateBackTimer) {
        pageLoading.value = false;
      }
    }
  }

  function persistDraft() {
    if (!allowSaveDraft) return;
    saveLocalTasks(rawTaskList.value);
  }

  function previewPhotos(urls, index) {
    if (!Array.isArray(urls) || !urls.length) return;
    uni.previewImage({
      current: urls[index] || urls[0],
      urls,
    });
  }

  let audioContext = null;

  function resolvePlayableAudioSrc(audio) {
    if (!audio) return '';
    return String(
      audio.filePath || audio.url || audio.rawFilePath || ''
    ).trim();
  }

  function playAudio(audio) {
    const url = resolvePlayableAudioSrc(audio);
    if (!url) {
      showNoticeModal({
        title: t('inspectionTask.detailAudioPlayFailed'),
        icon: 'none',
      });
      return;
    }

    try {
      // 对齐隐患管理：远程 OSS 需鉴权头，InnerAudio 不能直链；统一走 recorder 先 download 再播
      if (audioContext) {
        audioContext.stop();
        audioContext.destroy?.();
        audioContext = null;
      }
      audioRecorder.play(url, audio?.rawFilePath || '');
    } catch (error) {
      console.error('[巡检详情] 播放录音失败:', error);
      showNoticeModal({
        title: t('inspectionTask.detailAudioPlayFailed'),
        icon: 'none',
      });
    }
  }

  /** 已检详情进入后预热远程语音，减少首次点击边下边播失败 */
  function prefetchTaskAudios(tasks = []) {
    (Array.isArray(tasks) ? tasks : []).forEach(task => {
      (task?.items || []).forEach(item => {
        (item?.audioList || []).forEach(audio => {
          const src = resolvePlayableAudioSrc(audio);
          if (src && /^https?:\/\//i.test(src)) {
            audioRecorder.prefetch?.(src);
          }
        });
      });
    });
  }

  function normalizeScanResult(raw) {
    if (!raw) return '';
    const text = String(raw).trim();
    if (!text) return '';
    const queryMatch = text.match(/[?&]code=([^&]+)/i);
    if (queryMatch?.[1]) {
      return decodeURIComponent(queryMatch[1]);
    }
    return text;
  }

  /** 扫码/RFID 成功后进入可填写提交态（对齐归档 canSubmit=true） */
  function enablePatrolAfterScan() {
    if (canSubmit.value) return;
    unbindPatrolNfcListener();
    canSubmit.value = true;
    prefetchOpcValues(rawTaskList.value);
    showNoticeModal({
      title: t('inspectionTask.detailScanMatched'),
      icon: 'none',
    });
  }

  function showScanMismatch() {
    showNoticeModal({
      title: t('inspectionTask.detailScanMismatch'),
      icon: 'none',
    });
  }

  /**
   * 校验扫码/RFID 是否对应当前设备：
   * 1) 直接比对设备编号；2) 走 queryEquipmentByCodeOrRfid（RFID 卡号可解析为设备）
   */
  async function isCurrentEquipmentToken(rawToken) {
    const token = normalizeScanResult(rawToken);
    if (!token) return false;

    const expectedCode = equipmentView.value?.code;
    const expectedId = equipmentView.value?.id;
    if (expectedCode && token === expectedCode) return true;

    try {
      const equipment = await loadEquipmentByCode(token);
      if (expectedId && String(equipment.id) === String(expectedId)) {
        return true;
      }
      if (expectedCode && equipment.code === expectedCode) {
        return true;
      }
    } catch (error) {
      console.warn('[巡检详情] 扫码/RFID 设备校验失败:', error);
    }
    return false;
  }

  async function handlePatrolIdentityToken(rawToken) {
    // 仅待检且尚未解锁提交时受理扫码/RFID；防止连续刷卡重复提交态切换
    if (!showScanFooter.value || verifyingPatrolIdentity) return;
    verifyingPatrolIdentity = true;
    try {
      const matched = await isCurrentEquipmentToken(rawToken);
      if (matched) {
        enablePatrolAfterScan();
        return;
      }
      showScanMismatch();
    } finally {
      verifyingPatrolIdentity = false;
    }
  }

  function onScanPatrol() {
    if (!equipmentView.value?.code && !equipmentView.value?.id) return;
    if (verifyingPatrolIdentity) return;

    uni.scanCode({
      scanType: ['qrCode', 'barCode'],
      success: res => {
        handlePatrolIdentityToken(res?.result);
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

  /** App.vue 前台 NFC 分发后广播 nfc-tag，待检页监听以支持 RFID 刷卡 */
  function onPatrolNfcTag(tagId) {
    handlePatrolIdentityToken(tagId);
  }

  function bindPatrolNfcListener() {
    unbindPatrolNfcListener();
    uni.$on('nfc-tag', onPatrolNfcTag);
  }

  function unbindPatrolNfcListener() {
    uni.$off('nfc-tag', onPatrolNfcTag);
  }

  // 底部扫码区可见时开启 RFID 监听；进入提交态或离开页面后关闭
  watch(
    showScanFooter,
    show => {
      if (show) {
        bindPatrolNfcListener();
      } else {
        unbindPatrolNfcListener();
      }
    },
    { immediate: true }
  );

  async function openWaveform(payload = {}) {
    const item = payload?.item || payload;
    const task = payload?.task || {};
    if (!item?.showWaveformAction) return;
    if (!item?.id) {
      showNoticeModal({
        title: t('inspectionTask.waveformMissingId'),
        icon: 'none',
      });
      return;
    }

    uni.showLoading({ title: t('common.loading'), mask: true });
    try {
      const res = await API.inspectionTask.getPatrolTaskVibra(item.id);
      const chartPayload = unwrapApiData(res);
      if (!hasChartData(chartPayload)) {
        showNoticeModal({
          title: t('inspectionTask.waveformEmptyData'),
          icon: 'none',
        });
        return;
      }

      writeWaveformPayloadToStorage(WAVE_STORAGE_KEY, chartPayload);

      const breadcrumb = [
        equipmentView.value?.displayTitle || equipmentView.value?.title,
        task?.patrolSchemeName,
        item.title || item.itemName,
      ]
        .map(segment => String(segment || '').trim())
        .filter(Boolean);

      uni.navigateTo({
        url: buildWaveformNavigateUrl({
          id: item.id,
          unit: item.vibrationUnitLabel || 'm/s²',
          storageKey: WAVE_STORAGE_KEY,
          breadcrumb,
        }),
      });
    } catch (error) {
      console.error('[巡检详情] 加载波形频谱失败:', error);
      showNoticeModal({
        title: t('inspectionTask.waveformLoadFailed'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
    }
  }

  function openSelectItem(item) {
    const options = getSelectOptions(item);
    if (!options.length) {
      showNoticeModal({
        title: t('inspectionTask.noSelectOptions'),
        icon: 'none',
      });
      return;
    }
    uni.showActionSheet({
      itemList: options.map(getOptionLabel),
      success: res => {
        item.patrolValue = getOptionValue(options[res.tapIndex]);
        judgeItemDecide(item);
        persistDraft();
      },
    });
  }

  function onItemInputChange(item, value) {
    item.patrolValue = normalizeNumberInput(item, value);
    judgeItemDecide(item);
    persistDraft();
  }

  function onItemInputBlur(item) {
    if (!item) return;
    const formatted = normalizeNumberInput(item, item.patrolValue, true);
    if (formatted !== '' && formatted !== item.patrolValue) {
      item.patrolValue = formatted;
      judgeItemDecide(item);
      persistDraft();
    }
  }

  async function onFetchOpc(item) {
    const ok = await fetchOpcValue(item);
    if (ok) persistDraft();
  }

  function onToggleTreated(item) {
    toggleTreatedOnSite(item);
    persistDraft();
  }

  function onSwitchSelect(item) {
    switchBinarySelectItem(item);
    persistDraft();
  }

  function chooseItemPhoto(item) {
    uni.chooseImage({
      count: Math.max(1, 3 - (item.localPhotos || []).length),
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: res => {
        const paths = Array.isArray(res.tempFilePaths) ? res.tempFilePaths : [];
        item.localPhotos = (item.localPhotos || [])
          .concat(paths.filter(Boolean))
          .slice(0, 3);
        persistDraft();
      },
    });
  }

  function removeItemPhoto(item, index) {
    item.localPhotos.splice(index, 1);
    persistDraft();
  }

  function removeItemAudio(item) {
    if (!item) return;
    uni.showModal({
      title: t('common.confirmDelete'),
      content: t('inspectionTask.detailConfirmDeleteAudio'),
      confirmColor: '#1677ff',
      success: res => {
        if (!res.confirm) return;
        audioRecorder.stopPlayback();
        item.localAudio = null;
        item.patrolItemAudio = null;
        persistDraft();
      },
    });
  }

  /** 对齐隐患登记：点击「语音录入」打开公共语音弹窗（文字 + 录音） */
  function openVoicePopup(item) {
    if (!item || item.localAudio?.url) {
      if (item?.localAudio?.url) {
        showNoticeModal({
          title: t('inspectionTask.detailDeleteVoiceFirst'),
          icon: 'none',
        });
      }
      return;
    }
    voiceTargetItem = item;
    voicePopupInitialText.value = String(item.treatDesc || '');
    voicePopupShow.value = true;
  }

  function closeVoicePopup() {
    voicePopupShow.value = false;
    voiceTargetItem = null;
    voicePopupInitialText.value = '';
  }

  function onVoicePopupConfirm({ text, audioItem }) {
    if (!voiceTargetItem) {
      closeVoicePopup();
      return;
    }
    if (typeof text === 'string') {
      voiceTargetItem.treatDesc = text;
    }
    if (audioItem) {
      voiceTargetItem.localAudio = audioItem;
    }
    persistDraft();
    closeVoicePopup();
  }

  const MEASURE_CONTEXT_KEY = 'inspectionMeasureContext';
  const MEASURE_RESULT_KEY = 'inspectionMeasureResult';

  function applyMeasureResult(item, result = {}) {
    if (!item || !result?.item) return;
    item.patrolValue = result.item.patrolValue;
    item.patrolDecide = result.item.patrolDecide;
    item.treatDesc = result.item.treatDesc;
    item.treatMode = result.item.treatMode;
    item.submitStatus = result.item.submitStatus;
    item.vibra = result.item.vibra || item.vibra;
    judgeItemDecide(item);
    persistDraft();
    if (result.openWaveform) {
      openLocalWaveform(item);
    }
  }

  function openMeasureCapturePage(item, preferAction = 'main') {
    if (!item || !canEditItems.value) return;
    try {
      uni.setStorageSync(MEASURE_CONTEXT_KEY, {
        item: {
          ...item,
          patrolItem: item.patrolItem,
        },
        equipment: equipmentView.value || {},
        isS60: isS60.value,
        preferAction,
      });
    } catch (error) {
      showNoticeModal({
        title: t('inspectionTask.measureCaptureLoadFailed'),
        icon: 'none',
      });
      return;
    }

    uni.navigateTo({
      url: `/pages/inspection-task/inspection-measure-capture/inspection-measure-capture?storageKey=${encodeURIComponent(MEASURE_CONTEXT_KEY)}`,
      events: {
        measureResult: result => applyMeasureResult(item, result),
      },
      success: () => {
        try {
          const cached = uni.getStorageSync(MEASURE_RESULT_KEY);
          if (cached?.item) {
            uni.removeStorageSync(MEASURE_RESULT_KEY);
            applyMeasureResult(item, cached);
          }
        } catch (error) {
          // ignore
        }
      },
    });
  }

  /** 只读输入区：进入测温/测振采集页，测完回填 */
  function onMeasureMain(item) {
    openMeasureCapturePage(item, 'main');
  }

  /** 热像副按钮 / 测振更多：热像走 thermal；测振仍进采集页 */
  function onMeasureAction(item) {
    if (isTemperatureItem(item) && isS60.value) {
      openMeasureCapturePage(item, 'thermal');
      return;
    }
    openMeasureCapturePage(item, 'main');
  }

  function openLocalWaveform(item) {
    const payload = buildLocalVibraChartPayload(item?.vibra);
    if (!payload || !hasChartData(payload)) {
      showNoticeModal({
        title: t('inspectionTask.waveformEmptyData'),
        icon: 'none',
      });
      return;
    }
    writeWaveformPayloadToStorage(WAVE_STORAGE_KEY, payload);
    uni.navigateTo({
      url: buildWaveformNavigateUrl({
        id: item?.id || '',
        unit: item?.vibrationUnitLabel || 'm/s²',
        storageKey: WAVE_STORAGE_KEY,
        breadcrumb: [
          equipmentView.value?.displayTitle || equipmentView.value?.title,
          item?.title || item?.itemName,
        ]
          .map(segment => String(segment || '').trim())
          .filter(Boolean),
      }),
    });
  }

  async function submitPatrol() {
    if (submitting.value) return;
    if (!equipmentView.value?.id) {
      showNoticeModal({
        title: t('inspectionTask.missingEquipmentCode'),
        icon: 'none',
      });
      return;
    }
    submitting.value = true;
    const submittedKeys = getTaskDraftKeys(rawTaskList.value);
    uni.showLoading({ title: t('common.submitting'), mask: true });
    try {
      const { okNum, failedTasks, errorMessages } = await submitPatrolTaskList(
        rawTaskList.value,
        equipmentView.value.id,
        (key, params) => interpolateI18nMessage(t, key, params)
      );

      // 部分失败：页面仅保留未提交任务；成功任务清本地缓存，失败任务重新落盘可再次提交
      if (failedTasks.length) {
        const failedKeys = getTaskDraftKeys(failedTasks);
        const successKeys = new Set(
          [...submittedKeys].filter(key => !failedKeys.has(key))
        );
        if (successKeys.size) {
          clearLocalTasks(successKeys);
        }
        rawTaskList.value = failedTasks;
        try {
          persistDraft();
        } catch (draftError) {
          console.warn('[巡检详情] 草稿保存失败:', draftError);
        }
        if (okNum > 0) {
          markInspectionTaskListNeedRefresh();
        }
        // 对齐归档 Toast：有具体校验原因优先展示（如未填项/缺隐患照片）
        const firstError = (errorMessages || []).find(
          msg => !!String(msg || '').trim()
        );
        showNoticeModal({
          title:
            firstError ||
            formatInspectionSubmitToast(t, {
              okNum,
              failNum: failedTasks.length,
            }),
          icon: 'none',
          duration: 3000,
        });
        return;
      }

      // 全量成功：清本地草稿、提示成功，并通知列表刷新后返回
      allowSaveDraft = false;
      clearLocalTasks(submittedKeys);
      markInspectionTaskListNeedRefresh();
      showNoticeModal({ title: t('common.submitSuccess'), icon: 'success' });
      setTimeout(() => uni.navigateBack(), 500);
    } catch (error) {
      console.error('[巡检详情] 提交失败:', error);
      showNoticeModal({
        title: resolveSubmitErrorMessage(error) || t('common.submitFail'),
        icon: 'none',
        duration: 5000,
      });
    } finally {
      uni.hideLoading();
      submitting.value = false;
    }
  }

  async function submitLoss() {
    if (submitting.value) return;
    const params = rawTaskList.value.map(task => ({
      id: task.id,
      lossDesc: String(task.lossDesc || '').trim(),
    }));

    if (params.some(row => !row.lossDesc)) {
      showNoticeModal({
        title: t('inspectionTask.fillLossDesc'),
        icon: 'none',
      });
      return;
    }

    submitting.value = true;
    uni.showLoading({ title: t('common.submitting'), mask: true });
    try {
      await API.inspectionTask.submitPatrolLoss(params);
      markInspectionTaskListNeedRefresh();
      showNoticeModal({
        title: t('inspectionTask.batchLossSuccess'),
        icon: 'none',
      });
      setTimeout(() => uni.navigateBack(), 500);
    } catch (error) {
      console.error('[巡检详情] 漏检说明提交失败:', error);
      showNoticeModal({
        title: t('inspectionTask.batchLossFailed'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      submitting.value = false;
    }
  }

  /** 标记列表页返回后需刷新，避免待检列表仍显示已提交任务 */
  function markInspectionTaskListNeedRefresh() {
    try {
      uni.setStorageSync(INSPECTION_TASK_LIST_REFRESH_KEY, '1');
    } catch (error) {
      console.warn('[巡检详情] 标记列表刷新失败:', error);
    }
  }

  function onSubmit() {
    if (isLossDetail.value) {
      submitLoss();
      return;
    }
    submitPatrol();
  }

  function initInspectionDetailPage(options = {}) {
    fetchDetail(options);
  }

  function destroyInspectionDetailPage() {
    unbindPatrolNfcListener();
    clearNavigateBackTimer();
    if (audioContext) {
      try {
        audioContext.stop();
        audioContext.destroy?.();
      } catch (error) {
        // ignore
      }
      audioContext = null;
    }
    audioRecorder.destroy();
    if (allowSaveDraft) {
      persistDraft();
    }
  }

  return {
    pageLoading,
    submitting,
    equipmentView,
    rawTaskList,
    taskList,
    summaryView,
    showSummary,
    isLossDetail,
    isPendingDetail,
    isTaskIdEntry,
    canEditItems,
    showSimpleList,
    showLossEditor,
    showSubmitFooter,
    showScanFooter,
    navTitle,
    hasWarning,
    warnLevel,
    warnMessage,
    warnPopupShow,
    warnPopupData,
    isS60,
    voicePopupShow,
    voicePopupInitialText,
    initInspectionDetailPage,
    destroyInspectionDetailPage,
    openWarningPopup,
    previewPhotos,
    playAudio,
    onScanPatrol,
    openWaveform,
    openSelectItem,
    onItemInputChange,
    onItemInputBlur,
    onFetchOpc,
    onToggleTreated,
    onSwitchSelect,
    chooseItemPhoto,
    removeItemPhoto,
    removeItemAudio,
    openVoicePopup,
    closeVoicePopup,
    onVoicePopupConfirm,
    onMeasureMain,
    onMeasureAction,
    onSubmit,
    persistDraft,
  };
}
