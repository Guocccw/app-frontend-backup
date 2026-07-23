import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user.js';
import { buildStatDateRange, formatStatDateText } from '@/utils/stat-date.js';

export const STAT_QUERY_KEY = 'statQuery';
export const STAT_OBJECT_SELECTION_KEY = 'statAnalysisObjectSelection';
export const STAT_INSPECTION_LIST_CONTEXT_KEY = 'statInspectionListContext';
export const STAT_HAZARD_LIST_CONTEXT_KEY = 'statHazardListContext';
export const STAT_WORK_ORDER_LIST_CONTEXT_KEY = 'statWorkOrderListContext';
export const STAT_ALARM_LIST_CONTEXT_KEY = 'statAlarmListContext';

export function useStatQuery() {
  const { t, locale } = useI18n();
  const userStore = userInfoStore();

  const selectedObject = ref(null);
  const curSpan = ref({ id: 'MONTH' });
  const currentDate = ref(Date.now());
  const loading = ref(false);
  const refreshToken = ref(0);

  const orgId = computed(() => {
    const info = userStore.userInfo || {};
    return (
      info.currentOrgId ||
      info.orgId ||
      info.orgUnit?.id ||
      info.orgUnit?.orgId ||
      ''
    );
  });

  const dateRange = computed(() =>
    buildStatDateRange(currentDate.value, curSpan.value.id)
  );

  const dateText = computed(() =>
    formatStatDateText(currentDate.value, curSpan.value.id, locale.value, t)
  );

  const objectName = computed(() => selectedObject.value?.name || '');

  const spanOptions = computed(() => [
    { id: 'DAY', label: t('statAnalysis.taskStatSpanDay') },
    { id: 'MONTH', label: t('statAnalysis.taskStatSpanMonth') },
    { id: 'YEAR', label: t('statAnalysis.taskStatSpanYear') },
  ]);

  function buildNodeParams(extra = {}) {
    const obj = selectedObject.value;
    return {
      id: obj?.id || orgId.value,
      nodeType: obj?.type || 'ORG',
      hasChild: true,
      levelCode: obj?.data?.levelCode ?? null,
      startDate: dateRange.value.startTime,
      endDate: dateRange.value.endTime,
      orgId: orgId.value,
      ...extra,
    };
  }

  function buildTypeLevelParams(extra = {}) {
    const obj = selectedObject.value;
    return {
      type: obj?.type || 'ORG',
      levelCode: obj?.data?.levelCode ?? 'null',
      startDate: dateRange.value.startTime,
      endDate: dateRange.value.endTime,
      orgId: orgId.value,
      gran: curSpan.value.id,
      ...extra,
    };
  }

  function buildMaterialParams(materialProperty, extra = {}) {
    const obj = selectedObject.value;
    return {
      topN: 5,
      id: obj?.data?.id || obj?.id || null,
      levelCode: obj?.data?.levelCode ?? null,
      materialProperty,
      nodeType: obj?.type || 'ORG',
      hasChild: true,
      code: obj?.data?.code ?? null,
      gran: curSpan.value.id,
      startDate: dateRange.value.startTime,
      endDate: dateRange.value.endTime,
      orgId: orgId.value,
      ...extra,
    };
  }

  function buildAlarmParams(extra = {}) {
    const obj = selectedObject.value;
    return {
      topN: 10,
      alarmSource: null,
      id: obj?.id || null,
      nodeType: obj?.type || 'ORG',
      hasChild: true,
      startDate: dateRange.value.startTime,
      endDate: dateRange.value.endTime,
      orgId: orgId.value,
      ...extra,
    };
  }

  function readObjectSelection() {
    const cached = uni.getStorageSync(STAT_OBJECT_SELECTION_KEY);
    if (cached && typeof cached === 'object' && cached.time) {
      selectedObject.value = cached;
      uni.removeStorageSync(STAT_OBJECT_SELECTION_KEY);
      triggerRefresh();
      return true;
    }
    return false;
  }

  function clearObjectSelection() {
    selectedObject.value = null;
    triggerRefresh();
  }

  function applyDateSelection(payload) {
    if (!payload) return;
    curSpan.value = { id: payload.curSpan?.id || 'MONTH' };
    currentDate.value = payload.currentDate || Date.now();
    triggerRefresh();
  }

  function triggerRefresh() {
    refreshToken.value += 1;
  }

  return {
    selectedObject,
    curSpan,
    currentDate,
    loading,
    refreshToken,
    orgId,
    dateRange,
    dateText,
    objectName,
    spanOptions,
    buildNodeParams,
    buildTypeLevelParams,
    buildMaterialParams,
    buildAlarmParams,
    readObjectSelection,
    clearObjectSelection,
    applyDateSelection,
    triggerRefresh,
  };
}
