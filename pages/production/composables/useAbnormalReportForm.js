
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user.js';

// 存储键常量
const SELECTION_KEY = 'abnormalReportSelection';
const EDIT_RECORD_KEY = 'abnormalReportEditRecord';

/**
 * 异常填报表单核心逻辑：状态管理、校验、提交、编辑回填。
 */
export function useAbnormalReportForm() {
  const { t } = useI18n();
  const userStore = userInfoStore();

  // 表单数据模型
  const form = reactive({
    reportMode: 'new',
    sceneHandled: false,
    causeStop: false,
    exceptionDesc: '',
  });

  // 页面上下文
  const orgId = ref('');
  const source = ref('');
  const pageMode = ref('create');
  const editRecordId = ref('');
  const editRecord = ref(null);

  // 表单选择状态
  const areaNode = ref(null);
  const selectedPath = ref([]);
  const equipmentNode = ref(null);
  const selectedHazard = ref(null);
  const stopReason = ref(null);
  const stopDurationRecord = ref(null);
  const submitting = ref(false);
  const consumedSelectionTime = ref(0);

  // 页面模式与标题
  const isEditMode = computed(() => pageMode.value === 'edit');
  const isExistingHazardMode = computed(() => form.reportMode === 'existing');
  const pageTitle = computed(() => (isEditMode.value ? t('system.abnormalCreateEditTitle') : t('system.abnormalCreateTitle')));

  // 选择结果展示文案
  const areaLabel = computed(() => {
    if (selectedPath.value.length) return selectedPath.value.join(' › ');
    return areaNode.value?.name || t('system.abnormalCreateSelectArea');
  });

  const equipmentLabel = computed(() => {
    if (!equipmentNode.value) return t('system.abnormalCreateSelectEquipmentHint');
    const name = equipmentNode.value.name || equipmentNode.value.equipmentName || t('system.abnormalCreateUnnamedEquipment');
    const code = equipmentNode.value.code || equipmentNode.value.equipmentCode || equipmentNode.value.uuid || '';
    return code ? `[${code}]${name}` : name;
  });

  const hazardLabel = computed(() => {
    if (!selectedHazard.value) return t('system.abnormalCreateSelectHazardHint');
    return selectedHazard.value.exceptionFaultCode || selectedHazard.value.code || selectedHazard.value.id;
  });

  const stopReasonLabel = computed(() => {
    if (!stopReason.value) return t('system.abnormalCreateSelectStopReasonHint');
    return stopReason.value.stopRemark || stopReason.value.name || stopReason.value.stopReasonType;
  });

  const stopTimeLabel = computed(() => {
    if (!stopDurationRecord.value) return t('system.abnormalCreateSelectStopTimeHint');
    return `${formatDateTime(stopDurationRecord.value.start)}${stopDurationRecord.value.duration ? ` · ${formatDuration(stopDurationRecord.value.duration)}` : ''}`;
  });

  // ========== 工具函数 ==========

  /** 将隐患时间戳格式化为列表展示的月日时分格式。 */
  const formatHazardDate = value => {
    if (!value && value !== 0) return '';
    const date = new Date(Number(value));
    if (Number.isNaN(date.getTime())) return '';
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${month}-${day} ${hour}:${minute}`;
  };

  /** 兼容 URI 编码场景，安全解析路由参数里的 JSON 字符串。 */
  const parseJsonOption = value => {
    if (!value) return null;
    try {
      return JSON.parse(value);
    } catch (rawError) {
      try {
        return JSON.parse(decodeURIComponent(value));
      } catch (decodeError) {
        console.error('[异常填报] 解析页面参数失败:', decodeError);
        return null;
      }
    }
  };

  /** 按候选字段顺序提取首个有效值，屏蔽后端字段命名差异。 */
  const pickFirst = (source, keys) => {
    for (const key of keys) {
      const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source);
      if (value !== undefined && value !== null && value !== '') return value;
    }
    return '';
  };

  /** 从多个候选路径中提取首个对象类型字段，用于 DTO 兼容解析。 */
  const pickNestedObject = (source, keys) => {
    for (const key of keys) {
      const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source);
      if (value && typeof value === 'object') return value;
    }
    return null;
  };

  /** 生成隐患条目的设备标题，优先展示设备名，其次回退到描述或编码。 */
  const formatHazardEquipmentTitle = item => {
    const code = pickFirst(item, [
      'equipmentDTO.code', 'equipment.code', 'eqtDTO.code', 'eqt.code', 'equipmentCode', 'eqtCode',
    ]);
    const name = pickFirst(item, [
      'equipmentDTO.name', 'equipment.name', 'eqtDTO.name', 'eqt.name', 'equipmentName', 'eqtName',
    ]);
    return name || pickFirst(item, ['bugDesc', 'faultDesc', 'remark']) || code || t('system.abnormalCreateUnnamedEquipment');
  };

  /** 标准化规格展示文案，统一补齐"规格："前缀并仅取首行有效信息。 */
  const formatHazardSpec = item => {
    const spec = pickFirst(item, [
      'equipmentDTO.spec', 'equipment.spec', 'eqtDTO.spec', 'eqt.spec',
      'spec', 'equipmentSpec', 'specificationsAndModels',
    ]);
    if (!spec) return '';
    const firstLine = String(spec).split(/\r?\n/).find(line => line.trim()) || '';
    const specLabel = t('system.abnormalReportSpec');
    return firstLine.startsWith(specLabel) ? firstLine : t('system.abnormalReportSpecLine', { value: firstLine });
  };

  /** 从隐患记录中归一化设备信息，保证后续提交和展示使用统一结构。 */
  const normalizeEquipmentFromHazard = source => {
    if (!source) return null;
    const equipment = pickNestedObject(source, [
      'exceptionPositionEqtDTO', 'equipmentDTO', 'equipment', 'eqtDTO', 'eqt',
    ]);
    if (equipment) return JSON.parse(JSON.stringify(equipment));

    const id = pickFirst(source, ['equipmentId', 'eqtId', 'eqtAreaId', 'equipmentDTO.id', 'eqtDTO.id']);
    const code = pickFirst(source, ['equipmentCode', 'eqtCode', 'tagCode', 'equipmentDTO.code', 'eqtDTO.code']);
    const name = pickFirst(source, ['equipmentName', 'eqtName', 'equipmentDTO.name', 'eqtDTO.name']);
    if (!id && !code && !name) return null;
    return {
      id, code, name,
      uuid: pickFirst(source, ['equipmentUuid', 'eqtUuid', 'uuid']),
      orgId: pickFirst(source, ['equipmentOrgId', 'orgId']),
      spec: pickFirst(source, ['equipmentSpec', 'spec', 'specificationsAndModels']),
    };
  };

  /** 从用户信息中提取提交人字段，兼容不同登录态数据结构。 */
  const resolveInsertMan = () => {
    const info = userStore.userInfo || {};
    const id = pickFirst(info, ['accountId', 'id', 'userId']);
    const personName = pickFirst(info, [
      'personName', 'name', 'realName', 'userName', 'accountName',
      'person.realName', 'person.personName', 'person.name',
      'personInfo.personName', 'personInfo.name', 'employeeDTO.personName',
    ]);
    if (!id || !personName) return null;
    return { id, personName };
  };

  /** 编辑态优先沿用原记录提交人，创建态回退到当前登录人。 */
  const resolvePayloadInsertMan = () => {
    if (isEditMode.value && editRecord.value?.insertMan) {
      return JSON.parse(JSON.stringify(editRecord.value.insertMan));
    }
    return resolveInsertMan();
  };

  /** 深拷贝区域 DTO，避免表单提交时污染页面响应式对象。 */
  const normalizeAreaDTO = node => {
    if (!node) return null;
    return JSON.parse(JSON.stringify(node));
  };

  /** 深拷贝设备 DTO，避免提交组装过程修改原对象。 */
  const normalizeEquipmentDTO = item => {
    if (!item) return null;
    return JSON.parse(JSON.stringify(item));
  };

  /** 深拷贝停机时段 DTO，确保提交参数与页面状态解耦。 */
  const normalizeStopDurationDTO = item => {
    if (!item) return null;
    return JSON.parse(JSON.stringify(item));
  };

  /** 将时间值格式化为"YYYY-MM-DD HH:mm"，用于页面标签展示。 */
  const formatDateTime = value => {
    if (!value && value !== 0) return t('common.notFilled');
    const date = new Date(Number(value));
    if (Number.isNaN(date.getTime())) return String(value);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hour}:${minute}`;
  };

  /** 将秒/毫秒时长转成人类可读格式，兼容 h/m/s 展示。 */
  const formatDuration = value => {
    if (value === null || value === undefined || value === '') return t('common.notFilled');
    const num = Number(value);
    if (!Number.isFinite(num)) return String(value);
    const totalSeconds = num >= 1000 && num % 1000 === 0 ? Math.floor(num / 1000) : Math.floor(num);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) return `${hours}h${minutes}m${seconds}s`;
    if (minutes > 0) return `${minutes}m${seconds}s`;
    return `${seconds}s`;
  };

  // ========== 模式切换 ==========

  /** 切换填报模式时重置关联字段，避免新旧模式数据串用。 */
  const changeMode = mode => {
    if (isEditMode.value) return;
    form.reportMode = mode;
    selectedHazard.value = null;
    equipmentNode.value = null;
    stopReason.value = null;
    stopDurationRecord.value = null;
  };

  // ========== 校验与提交 ==========

  /** 提交前执行必填与业务约束校验，失败时给出明确提示。 */
  const validateForm = () => {
    if (!orgId.value) {
      showNoticeModal({ title: t('system.abnormalCreateNoOrg'), icon: 'none' });
      return false;
    }
    if (form.reportMode === 'existing' && !selectedHazard.value) {
      showNoticeModal({ title: t('system.abnormalCreateNeedHazard'), icon: 'none' });
      return false;
    }
    if (!areaNode.value) {
      showNoticeModal({ title: t('system.abnormalCreateSelectArea'), icon: 'none' });
      return false;
    }
    if (isExistingHazardMode.value && selectedHazard.value && !equipmentNode.value) {
      showNoticeModal({ title: t('system.abnormalCreateHazardNoEquipment'), icon: 'none' });
      return false;
    }
    if (!equipmentNode.value) {
      showNoticeModal({ title: t('system.abnormalCreateSelectEquipmentHint'), icon: 'none' });
      return false;
    }
    if (form.causeStop && !stopDurationRecord.value) {
      showNoticeModal({ title: t('system.abnormalCreateNeedStopTime'), icon: 'none' });
      return false;
    }
    if (form.causeStop && !stopReason.value) {
      showNoticeModal({ title: t('system.abnormalCreateNeedStopReason'), icon: 'none' });
      return false;
    }
    if (!form.exceptionDesc.trim()) {
      showNoticeModal({ title: t('system.abnormalCreateNeedDesc'), icon: 'none' });
      return false;
    }
    if (!resolvePayloadInsertMan()) {
      showNoticeModal({ title: t('system.abnormalCreateNoUser'), icon: 'none' });
      return false;
    }
    return true;
  };

  /** 组装提交 payload，统一处理新增/编辑与停机分支字段。 */
  const buildPayload = () => {
    const areaDTO = normalizeAreaDTO(areaNode.value);
    const equipmentDTO = normalizeEquipmentDTO(equipmentNode.value);
    const stopDurationDTO = normalizeStopDurationDTO(stopDurationRecord.value);
    const reason = stopReason.value || {};
    const payload = {
      ...(isEditMode.value && editRecord.value ? JSON.parse(JSON.stringify(editRecord.value)) : {}),
      id: isEditMode.value ? editRecordId.value || editRecord.value?.id || null : null,
      orgId: orgId.value,
      logType: '3',
      insertMan: resolvePayloadInsertMan(),
      insertTime: isEditMode.value ? editRecord.value?.insertTime || Date.now() : Date.now(),
      exceptionDesc: form.exceptionDesc.trim(),
      exceptionCauseStop: Boolean(form.causeStop),
      exceptionSceneHandled: Boolean(form.sceneHandled),
      areaDTO,
      exceptionPositionAreaDTO: areaDTO,
      exceptionPositionEqtDTO: equipmentDTO,
      exceptionHandleMethod: null,
      log: null,
      status: null,
    };

    if (selectedHazard.value) {
      payload.exceptionFaultId = selectedHazard.value.exceptionFaultId || selectedHazard.value.id || null;
      payload.exceptionFaultCode = selectedHazard.value.exceptionFaultCode || selectedHazard.value.code || null;
    } else {
      payload.exceptionFaultId = null;
      payload.exceptionFaultCode = null;
    }

    if (form.causeStop) {
      // 停机场景补齐停机原因与停机时段，确保后端可直接落库。
      payload.stopReasonType = reason.stopReasonType || reason.type || null;
      payload.stopRemark = reason.stopRemark || reason.name || '';
      payload.dwhStatDurationDTO = {
        ...stopDurationDTO,
        type: stopDurationDTO?.type || 'EQT',
        eqtAreaId: stopDurationDTO?.eqtAreaId || equipmentDTO.id,
        tagCode: stopDurationDTO?.tagCode || equipmentDTO.uuid || equipmentDTO.code,
        lastBoundManuLog: {
          ...(stopDurationDTO?.lastBoundManuLog || {}),
          stopType: 'exception',
          stopReasonType: payload.stopReasonType,
          stopRemark: payload.stopRemark,
        },
      };
      payload.stopEqtDTO = null;
    } else {
      payload.stopReasonType = null;
      payload.stopRemark = null;
      payload.dwhStatDurationDTO = null;
      payload.stopEqtDTO = null;
    }

    return payload;
  };

  /** 提交异常填报，成功后写入标记并返回列表。 */
  const handleSubmit = async () => {
    if (submitting.value || !validateForm()) return;

    submitting.value = true;
    uni.showLoading({ title: t('system.abnormalCreateSubmitting'), mask: true });
    try {
      await uni.$API.shiftHandover.saveExceptionLog(buildPayload());
      uni.setStorageSync('manufacturingLogCreated', true);
      uni.hideLoading();
      showNoticeModal({ title: t('system.abnormalCreateSubmitSuccess'), icon: 'success' });
      setTimeout(() => {
        uni.navigateBack();
      }, 500);
    } catch (error) {
      console.error('[异常填报] 提交失败:', error);
      uni.hideLoading();
      showNoticeModal({ title: error?.message || t('system.abnormalCreateSubmitFail'), icon: 'none' });
    } finally {
      submitting.value = false;
    }
  };

  /** 取消填报并返回上一页。 */
  const handleCancel = () => {
    uni.navigateBack();
  };

  // ========== 选择消费 ==========

  /** 消费选择器页面回传结果，并按类型更新当前表单状态。 */
  const handleSelection = payload => {
    if (!payload || payload.time === consumedSelectionTime.value) return;
    consumedSelectionTime.value = payload.time;

    if (payload.type === 'area') {
      areaNode.value = payload.item || null;
      selectedPath.value = Array.isArray(payload.path) ? payload.path : [];
      equipmentNode.value = null;
      selectedHazard.value = null;
      stopReason.value = null;
      stopDurationRecord.value = null;
    }
    if (payload.type === 'equipment') {
      equipmentNode.value = payload.item || null;
      stopReason.value = null;
      stopDurationRecord.value = null;
    }
    if (payload.type === 'hazard') {
      selectedHazard.value = payload.item || null;
      equipmentNode.value = normalizeEquipmentFromHazard(payload.item);
      stopReason.value = null;
      stopDurationRecord.value = null;
    }
    if (payload.type === 'stopReason') stopReason.value = payload.item || null;
    if (payload.type === 'stopTime') stopDurationRecord.value = payload.item || null;
  };

  // ========== 编辑态回填 ==========

  /** 从候选路径中提取对象字段，用于编辑态数据兼容解析。 */
  const pickObject = (source, keys) => {
    for (const key of keys) {
      const value = pickFirst(source, [key]);
      if (value && typeof value === 'object') return value;
    }
    return null;
  };

  /** 将后端多形态布尔值统一转换为 true/false。 */
  const parseBoolean = value => {
    if (typeof value === 'boolean') return value;
    if (value === 1 || value === '1' || value === 'true' || value === 'YES' || value === 'Y') return true;
    return false;
  };

  /** 兼容不同字段名读取异常描述文本。 */
  const getRecordDescription = record => {
    return pickFirst(record, ['exceptionDesc', 'log', 'abnormalDesc', 'description', 'content', 'remark']);
  };

  /** 从编辑记录中归一化停机原因信息，兼容历史字段结构。 */
  const getRecordStopReason = record => {
    const lastBoundManuLog = pickObject(record, ['dwhStatDurationDTO.lastBoundManuLog', 'lastBoundManuLog']) || {};
    const stopReasonType = pickFirst(record, [
      'stopReasonType', 'stopReason.type', 'reason.type', 'stopCauseType',
    ]) || pickFirst(lastBoundManuLog, ['stopReasonType']);
    const stopRemark = pickFirst(record, [
      'stopRemark', 'stopReason.stopRemark', 'stopReason.name',
      'reason.stopRemark', 'reason.name', 'stopCause',
    ]) || pickFirst(lastBoundManuLog, ['stopRemark']);

    if (!stopReasonType && !stopRemark) return null;
    return { stopReasonType, stopRemark };
  };

  /** 将编辑记录回填到页面表单，保证编辑态初始数据完整可见。 */
  const hydrateEditRecord = record => {
    if (!record) return;

    editRecord.value = record;
    editRecordId.value = record.id || editRecordId.value;
    form.reportMode = record.exceptionFaultId || record.exceptionFaultCode ? 'existing' : 'new';
    form.sceneHandled = parseBoolean(pickFirst(record, ['exceptionSceneHandled', 'sceneHandled', 'isHandled', 'handled']));
    form.causeStop = parseBoolean(pickFirst(record, ['exceptionCauseStop', 'causeStop', 'isStop', 'hasStop']));
    form.exceptionDesc = getRecordDescription(record) || '';

    areaNode.value = pickObject(record, ['exceptionPositionAreaDTO', 'areaDTO', 'area']);
    equipmentNode.value = pickObject(record, ['exceptionPositionEqtDTO', 'equipmentDTO', 'equipment']);
    stopDurationRecord.value = pickObject(record, ['dwhStatDurationDTO', 'stopDurationDTO']);

    stopReason.value = getRecordStopReason(record);

    if (record.exceptionFaultId || record.exceptionFaultCode) {
      selectedHazard.value = {
        id: record.exceptionFaultId,
        exceptionFaultId: record.exceptionFaultId,
        exceptionFaultCode: record.exceptionFaultCode,
      };
    }
  };

  // ========== 页面初始化 ==========

  /** 页面加载：初始化路由参数并在编辑态回填历史记录。 */
  const initPage = options => {
    orgId.value = options?.orgId || '';
    source.value = options?.source === 'history' ? 'history' : '';
    pageMode.value = options?.mode === 'edit' ? 'edit' : 'create';
    editRecordId.value = options?.id || '';
    uni.removeStorageSync(SELECTION_KEY);
    consumedSelectionTime.value = 0;
    areaNode.value = parseJsonOption(options?.area);
    const path = parseJsonOption(options?.path);
    selectedPath.value = Array.isArray(path) ? path : [];
    equipmentNode.value = parseJsonOption(options?.equipment);

    if (isEditMode.value) {
      const editPayload = uni.getStorageSync(EDIT_RECORD_KEY);
      const parsedPayload = typeof editPayload === 'string' ? parseJsonOption(editPayload) : editPayload;
      const record = parsedPayload?.record || parsedPayload;
      hydrateEditRecord(record);
      const editPath = parsedPayload?.path;
      if (Array.isArray(editPath) && editPath.length) selectedPath.value = editPath;
    }
  };

  /** 页面回显：消费选择器回传数据并同步到当前表单。 */
  const onShowHandler = () => {
    const selection = uni.getStorageSync(SELECTION_KEY);
    if (selection) handleSelection(typeof selection === 'string' ? parseJsonOption(selection) : selection);
  };

  return {
    // 状态
    form,
    orgId,
    source,
    pageMode,
    editRecordId,
    editRecord,
    areaNode,
    selectedPath,
    equipmentNode,
    selectedHazard,
    stopReason,
    stopDurationRecord,
    submitting,

    // computed
    isEditMode,
    isExistingHazardMode,
    pageTitle,
    areaLabel,
    equipmentLabel,
    hazardLabel,
    stopReasonLabel,
    stopTimeLabel,

    // 方法
    changeMode,
    handleSubmit,
    handleCancel,
    handleSelection,
    initPage,
    onShowHandler,

    // 工具函数（供 selectors composable 复用）
    formatHazardDate,
    formatHazardEquipmentTitle,
    formatHazardSpec,
    normalizeEquipmentFromHazard,
  };
}
