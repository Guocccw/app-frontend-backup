
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

/**
 * 异常填报页三组弹层选择器逻辑：隐患、设备、停机原因。
 * @param {Object} deps - 依赖的表单状态
 * @param {import('vue').Ref} deps.orgId
 * @param {import('vue').Ref} deps.source
 * @param {import('vue').Ref} deps.areaNode
 * @param {import('vue').Ref} deps.equipmentNode
 * @param {import('vue').Ref} deps.selectedHazard
 * @param {import('vue').Ref} deps.stopReason
 * @param {import('vue').Ref} deps.stopDurationRecord
 * @param {import('vue').Ref} deps.selectedPath
 * @param {import('vue').ComputedRef} deps.isExistingHazardMode
 * @param {Function} deps.normalizeEquipmentFromHazard
 * @param {Function} deps.formatHazardDate
 * @param {Function} deps.formatHazardEquipmentTitle
 * @param {Function} deps.formatHazardSpec
 */
export function useAbnormalReportSelectors(deps) {
  const { t } = useI18n();

  const {
    orgId,
    source,
    areaNode,
    equipmentNode,
    selectedHazard,
    stopReason,
    stopDurationRecord,
    selectedPath,
    isExistingHazardMode,
    normalizeEquipmentFromHazard,
    formatHazardDate,
    formatHazardEquipmentTitle,
    formatHazardSpec,
  } = deps;

  // ── 隐患弹层状态 ──
  const showHazardPicker = ref(false);
  const hazardLoading = ref(false);
  const hazardKeyword = ref('');
  const hazardList = ref([]);

  // ── 设备弹层状态 ──
  const showEquipmentPicker = ref(false);
  const equipmentLoading = ref(false);
  const equipmentKeyword = ref('');
  const equipmentList = ref([]);

  // ── 停机原因弹层状态 ──
  const showStopReasonPicker = ref(false);
  const stopReasonLoading = ref(false);
  const stopReasonKeyword = ref('');
  const stopReasonList = ref([]);

  // ── 隐患候选项 ──
  const hazardItems = computed(() => hazardList.value.map(item => {
    const code = item.exceptionFaultCode || item.code || item.id;
    const desc = item.bugDesc || item.exceptionDesc || item.log || item.stopRemark || item.remark || '';
    const title = formatHazardEquipmentTitle(item);
    const spec = formatHazardSpec(item);
    return {
      key: item.id || code,
      raw: item,
      title,
      code,
      spec,
      subtitle: `${formatHazardDate(item.reportTime || item.insertTime || item.createdDate)} ${desc}`.trim(),
      searchText: `${title} ${code} ${spec} ${desc}`,
    };
  }));

  const filteredHazards = computed(() => {
    const text = hazardKeyword.value.trim().toLowerCase();
    if (!text) return hazardItems.value;
    return hazardItems.value.filter(item => item.searchText.toLowerCase().includes(text));
  });

  // ── 设备候选项 ──
  const equipmentItems = computed(() => equipmentList.value.map(item => {
    const code = item.code || item.equipmentCode || item.uuid || '';
    const title = item.name || item.equipmentName || t('system.abnormalCreateUnnamedEquipment');
    const category = item.area?.name || item.equipmentCategory?.name || item.major || '';
    const spec = formatHazardSpec(item);
    return {
      key: item.id || item.uuid || code || title,
      raw: item,
      title,
      code,
      subtitle: category,
      spec,
      searchText: `${code} ${item.name || ''} ${item.equipmentName || ''} ${category} ${spec}`,
    };
  }));

  const filteredEquipments = computed(() => {
    const text = equipmentKeyword.value.trim().toLowerCase();
    if (!text) return equipmentItems.value;
    return equipmentItems.value.filter(item => item.searchText.toLowerCase().includes(text));
  });

  // ── 停机原因候选项 ──
  const stopReasonItems = computed(() => stopReasonList.value.map(item => {
    const title = item.stopRemark || item.name || item.stopReasonType || t('system.abnormalCreateUnnamedStopReason');
    const subtitle = item.stopReasonType || '';
    return {
      key: item.id || item.stopReasonType || item.stopRemark || title,
      raw: item,
      title,
      subtitle,
      searchText: `${title} ${subtitle}`,
    };
  }));

  const filteredStopReasons = computed(() => {
    const text = stopReasonKeyword.value.trim().toLowerCase();
    if (!text) return stopReasonItems.value;
    return stopReasonItems.value.filter(item => item.searchText.toLowerCase().includes(text));
  });

  // ── 查询参数 ──

  /** 构建隐患列表查询参数 */
  const buildBugReportParams = () => ({
    page: {
      orders: [{ property: 'id', direction: 'ASC' }],
      page: 0,
      size: 10,
    },
    addition: {
      inspectPlanAreaFilter: areaNode.value?.id,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: [
        { property: 'orgId', value: [orgId.value], operator: 'EQ', connect: 'SINGLE', children: null },
        { property: 'idDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
      ],
    },
  });

  /** 构建设备列表查询参数 */
  const buildEquipmentParams = () => ({
    page: {
      orders: [{ property: 'id', direction: 'ASC' }],
      page: 0,
      size: 10,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: [
        { property: 'orgId', value: [orgId.value], operator: 'EQ', connect: 'SINGLE', children: null },
        { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
        { property: 'level', value: [1], operator: 'EQ', connect: 'SINGLE', children: null },
      ],
    },
    addition: {
      id: areaNode.value?.id,
      type: areaNode.value?.type || 'AREA',
    },
  });

  // ── 加载函数 ──

  const loadHazards = async () => {
    if (!areaNode.value?.id || hazardLoading.value) return;
    hazardLoading.value = true;
    try {
      const res = await uni.$API.shiftHandover.getBugReports(buildBugReportParams());
      hazardList.value = Array.isArray(res?.data) ? res.data : [];
    } catch (error) {
      console.error('[异常填报] 加载隐患单号失败:', error);
      hazardList.value = [];
      showNoticeModal({ title: t('system.abnormalCreateLoadHazardFail'), icon: 'none' });
    } finally {
      hazardLoading.value = false;
    }
  };

  const loadEquipments = async () => {
    if (!areaNode.value?.id || equipmentLoading.value) return;
    equipmentLoading.value = true;
    try {
      const res = await uni.$API.shiftHandover.getChildEquipmentsOfTreeNode(buildEquipmentParams());
      equipmentList.value = Array.isArray(res?.data) ? res.data : [];
    } catch (error) {
      console.error('[异常填报] 加载异常设备失败:', error);
      equipmentList.value = [];
      showNoticeModal({ title: t('system.abnormalCreateLoadEquipmentFail'), icon: 'none' });
    } finally {
      equipmentLoading.value = false;
    }
  };

  const loadStopReasons = async () => {
    if (stopReasonLoading.value) return;
    stopReasonLoading.value = true;
    try {
      const res = await uni.$API.shiftHandover.getExceptionExplains(orgId.value);
      stopReasonList.value = Array.isArray(res?.data) ? res.data : [];
    } catch (error) {
      console.error('[异常填报] 加载停机原因失败:', error);
      stopReasonList.value = [];
      showNoticeModal({ title: t('system.abnormalCreateLoadStopReasonFail'), icon: 'none' });
    } finally {
      stopReasonLoading.value = false;
    }
  };

  // ── 打开/选择操作 ──

  const openHazardPicker = async () => {
    showHazardPicker.value = true;
    hazardKeyword.value = '';
    await loadHazards();
  };

  const selectHazard = item => {
    selectedHazard.value = item || null;
    equipmentNode.value = normalizeEquipmentFromHazard(item);
    stopReason.value = null;
    stopDurationRecord.value = null;
    showHazardPicker.value = false;
  };

  const openEquipmentPicker = async () => {
    showEquipmentPicker.value = true;
    equipmentKeyword.value = '';
    await loadEquipments();
  };

  const selectEquipment = item => {
    equipmentNode.value = item || null;
    stopReason.value = null;
    stopDurationRecord.value = null;
    showEquipmentPicker.value = false;
  };

  const openStopReasonPicker = async () => {
    showStopReasonPicker.value = true;
    stopReasonKeyword.value = '';
    await loadStopReasons();
  };

  const selectStopReason = item => {
    stopReason.value = item || null;
    showStopReasonPicker.value = false;
  };

  /** 新增模式下允许手动选设备，关联隐患模式改为随隐患自动回填。 */
  const handleEquipmentTap = () => {
    if (isExistingHazardMode.value) return;
    openSelector('equipment');
  };

  /** 根据选择器类型拼接跳转 URL，并透传当前页面上下文参数。 */
  const buildSelectorUrl = type => {
    const query = { orgId: orgId.value };
    if (source.value === 'history') query.source = 'history';
    let targetUrl = '/pages/production/abnormal-report-selector';

    if (type === 'stopTime') {
      targetUrl = '/pages/production/abnormal-stop-time-selector';
      if (areaNode.value) query.area = encodeURIComponent(JSON.stringify(areaNode.value));
      if (equipmentNode.value) query.equipment = encodeURIComponent(JSON.stringify(equipmentNode.value));
    } else {
      query.type = type;
      if (areaNode.value) query.area = encodeURIComponent(JSON.stringify(areaNode.value));
      if (selectedPath.value.length) query.path = encodeURIComponent(JSON.stringify(selectedPath.value));
    }

    return `${targetUrl}?${Object.entries(query)
      .map(([key, value]) => `${key}=${value}`)
      .join('&')}`;
  };

  /** 统一处理各类选择入口的前置校验与跳转逻辑。 */
  const openSelector = type => {
    if (!orgId.value) {
      showNoticeModal({ title: t('system.abnormalCreateNoOrg'), icon: 'none' });
      return;
    }
    if ((type === 'equipment' || type === 'hazard') && !areaNode.value) {
      showNoticeModal({ title: t('system.abnormalCreateNeedArea'), icon: 'none' });
      return;
    }
    if (type === 'stopTime' && !equipmentNode.value) {
      showNoticeModal({ title: t('system.abnormalCreateNeedEquipment'), icon: 'none' });
      return;
    }
    if (type === 'hazard') {
      openHazardPicker();
      return;
    }
    if (type === 'equipment') {
      openEquipmentPicker();
      return;
    }
    if (type === 'stopReason') {
      openStopReasonPicker();
      return;
    }
    uni.navigateTo({ url: buildSelectorUrl(type) });
  };

  return {
    // 隐患弹层
    showHazardPicker,
    hazardLoading,
    hazardKeyword,
    filteredHazards,
    loadHazards,
    selectHazard,

    // 设备弹层
    showEquipmentPicker,
    equipmentLoading,
    equipmentKeyword,
    filteredEquipments,
    loadEquipments,
    selectEquipment,

    // 停机原因弹层
    showStopReasonPicker,
    stopReasonLoading,
    stopReasonKeyword,
    filteredStopReasons,
    loadStopReasons,
    selectStopReason,

    // 统一入口
    openSelector,
    handleEquipmentTap,
  };
}
