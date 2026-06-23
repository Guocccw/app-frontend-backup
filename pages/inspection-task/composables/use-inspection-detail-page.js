import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import {
  buildPatrolDetailQueryParams,
  buildWarningMessage,
  isLossPatrolStatus,
  isPendingPatrolStatus,
  isReadOnlyPatrolStatus,
  normalizeEquipmentView,
  normalizePatrolTaskList,
  normalizeWarningPopupData,
  pickLossSummaryFromTasks,
  pickSummaryFromTasks,
  unwrapApiData,
} from '../utils/inspection-detail.js';
import {
  buildWaveformNavigateUrl,
  hasChartData,
  WAVE_STORAGE_KEY,
  writeWaveformPayloadToStorage,
} from '../utils/waveform-spectrum.js';

export function useInspectionDetailPage() {
  const { t } = useI18n();

  const pageLoading = ref(true);
  const routeStatus = ref('PATROLED');
  const routeNavTitle = ref('');
  const equipmentView = ref(null);
  const taskList = ref([]);
  const summaryView = ref(null);
  const showSummary = computed(() => isReadOnlyPatrolStatus(routeStatus.value));
  const isLossDetail = computed(() => isLossPatrolStatus(routeStatus.value));
  const isPendingDetail = computed(() => isPendingPatrolStatus(routeStatus.value));
  const navTitle = computed(
    () => routeNavTitle.value || equipmentView.value?.navTitle || equipmentView.value?.title || ''
  );

  const hasWarning = ref(false);
  const warnLevel = ref('');
  const warnMessage = ref('');
  const warnPopupShow = ref(false);
  const warnPopupData = ref({ bugReports: [], repairTasks: [] });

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
    const params = buildPatrolDetailQueryParams({
      equipmentId,
      planId: options.planId,
      status: options.status,
    });

    if (options.planId !== undefined && options.planId !== '') {
      const res = await API.inspectionTask.listPatrolByParams(params);
      return unwrapApiData(res) || [];
    }

    const res = await API.inspectionTask.listTopatrolByEqt(equipmentId);
    return unwrapApiData(res) || [];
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
      uni.showToast({
        title: t('inspectionTask.detail.warnLoadFailed'),
        icon: 'none',
      });
    }
  }

  async function fetchDetail(options = {}) {
    pageLoading.value = true;
    try {
      const code = decodeURIComponent(options.code || '');
      if (!code) {
        throw new Error('missing code');
      }

      routeStatus.value = options.status || 'PATROLED';
      routeNavTitle.value = decodeURIComponent(options.title || options.navTitle || '');
      const equipment = await loadEquipmentByCode(code);
      const [runState, tasks] = await Promise.all([
        loadRunState(equipment.id),
        loadPatrolTasks(equipment.id, {
          planId: options.planId,
          status: routeStatus.value,
        }),
      ]);

      equipmentView.value = normalizeEquipmentView(equipment, runState, t);
      taskList.value = normalizePatrolTaskList(tasks, t);
      summaryView.value = isLossPatrolStatus(routeStatus.value)
        ? pickLossSummaryFromTasks(taskList.value, t)
        : pickSummaryFromTasks(taskList.value);

      await refreshWarningBanner(equipment.id);
    } catch (error) {
      console.error('[巡检详情] 加载失败:', error);
      equipmentView.value = null;
      taskList.value = [];
      summaryView.value = null;
      uni.showToast({
        title: t('inspectionTask.detail.loadFailed'),
        icon: 'none',
      });
      setTimeout(() => uni.navigateBack(), 1500);
    } finally {
      pageLoading.value = false;
    }
  }

  function previewPhotos(urls, index) {
    if (!Array.isArray(urls) || !urls.length) return;
    uni.previewImage({
      current: urls[index] || urls[0],
      urls,
    });
  }

  let audioContext = null;

  function playAudio(audio) {
    if (!audio?.url) return;

    try {
      if (audioContext) {
        audioContext.stop();
        audioContext.destroy?.();
        audioContext = null;
      }

      if (typeof uni?.createInnerAudioContext !== 'function') {
        uni.showToast({
          title: t('inspectionTask.detail.audioUnsupported'),
          icon: 'none',
        });
        return;
      }

      audioContext = uni.createInnerAudioContext();
      audioContext.src = audio.url;
      audioContext.play();
      audioContext.onError(() => {
        uni.showToast({
          title: t('inspectionTask.detail.audioPlayFailed'),
          icon: 'none',
        });
      });
    } catch (error) {
      console.error('[巡检详情] 播放录音失败:', error);
      uni.showToast({
        title: t('inspectionTask.detail.audioPlayFailed'),
        icon: 'none',
      });
    }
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

  function onScanPatrol() {
    const expectedCode = equipmentView.value?.code;
    if (!expectedCode) return;

    uni.scanCode({
      scanType: ['qrCode', 'barCode'],
      success: res => {
        const scannedCode = normalizeScanResult(res?.result);
        if (scannedCode === expectedCode) {
          uni.showToast({
            title: t('inspectionTask.detail.scanMatched'),
            icon: 'none',
          });
          return;
        }
        uni.showToast({
          title: t('inspectionTask.detail.scanMismatch'),
          icon: 'none',
        });
      },
      fail: error => {
        if (error?.errMsg && !String(error.errMsg).includes('cancel')) {
          uni.showToast({
            title: error.errMsg,
            icon: 'none',
          });
        }
      },
    });
  }

  /** 测振项查看波形频谱：拉 getVibra 后跳转，与归档 patroldetail.showWave 一致 */
  async function openWaveform(payload = {}) {
    const item = payload?.item || payload;
    const task = payload?.task || {};
    if (!item?.showWaveformAction) return;
    if (!item?.id) {
      uni.showToast({
        title: t('inspectionTask.waveform.missingId'),
        icon: 'none',
      });
      return;
    }

    uni.showLoading({ title: t('common.loading'), mask: true });
    try {
      const res = await API.inspectionTask.getPatrolTaskVibra(item.id);
      const chartPayload = unwrapApiData(res);
      if (!hasChartData(chartPayload)) {
        uni.showToast({
          title: t('inspectionTask.waveform.emptyData'),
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
      uni.showToast({
        title: t('inspectionTask.waveform.loadFailed'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
    }
  }

  function initInspectionDetailPage(options = {}) {
    fetchDetail(options);
  }

  return {
    pageLoading,
    equipmentView,
    taskList,
    summaryView,
    showSummary,
    isLossDetail,
    isPendingDetail,
    navTitle,
    hasWarning,
    warnLevel,
    warnMessage,
    warnPopupShow,
    warnPopupData,
    initInspectionDetailPage,
    openWarningPopup,
    previewPhotos,
    playAudio,
    onScanPatrol,
    openWaveform,
  };
}
