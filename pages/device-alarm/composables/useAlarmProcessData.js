import { useI18n } from 'vue-i18n';
import { computed, reactive, ref } from 'vue';
import { API } from '@/api';
import { userInfoStore } from '@/stores/user';

export const PROCESS_STORAGE_KEY = 'deviceAlarmProcessItems';
export const PROCESS_RESULT_KEY = 'deviceAlarmProcessDone';
const PAGE_SIZE = 10;
const ALARM_CONFIRM_FALSE_ALARM = 'FALSE_ALARM';

/**
 * 报警处理页面核心数据与业务逻辑
 * 包含表单状态、选项弹窗、故障/负责人列表、提交/校验等全部逻辑
 */
export function useAlarmProcessData() {
  const { t } = useI18n();
  const userStore = userInfoStore();

  // ─── 选项常量 ───
  const ALARM_CONFIRM_OPTIONS = [
    { value: 'FAULT', label: t('device.alarm.deviceAlarmAlarmProcess.46056a') },
    { value: ALARM_CONFIRM_FALSE_ALARM, label: t('device.alarm.deviceAlarmAlarmProcess.acd34b') },
  ];

  const PROCESS_MODE_OPTIONS = [
    { value: 'LIERUJIHUA', label: t('device.alarm.deviceAlarmAlarmProcess.603d3d') },
    { value: 'LIJICHULI', label: t('device.alarm.deviceAlarmAlarmProcess.53aa89') },
  ];

  const BUG_REPAIR_TYPE_OPTIONS = [
    { value: 'WEIXIU', label: t('device.taskStatRepair') },
    { value: 'BAOYANG', label: t('device.taskStatTabMaintenance') },
  ];

  // ─── 核心状态 ───
  const alarmItems = ref([]);
  const submitting = ref(false);

  const form = reactive({
    alarmConfirm: 'FAULT',
    faultEquipment: null,
    processMode: '',
    bugRepairType: '',
    executorAccount: null,
    faults: [],
    processContent: '',
    suggestion: '',
  });

  // ─── 弹窗状态 ───
  const optionPopupShow = ref(false);
  const activeOptionKey = ref('');
  const faultPopupShow = ref(false);
  const accountPopupShow = ref(false);

  // ─── 故障列表 ───
  const faultKeyword = ref('');
  const faultList = ref([]);
  const faultLoading = ref(false);
  const pendingFaults = ref([]);

  // ─── 负责人列表 ───
  const accountKeyword = ref('');
  const accountList = ref([]);
  const accountPage = ref(0);
  const accountHasMore = ref(true);
  const accountLoading = ref(false);
  const accountLoadingMore = ref(false);

  let faultSearchTimer = null;
  let accountSearchTimer = null;

  // ─── computed ───
  const currentOrg = computed(() => resolveCurrentOrg());
  const isFalseAlarm = computed(() => form.alarmConfirm === ALARM_CONFIRM_FALSE_ALARM);
  const alarmConfirmText = computed(() => optionLabel(ALARM_CONFIRM_OPTIONS, form.alarmConfirm));
  const processModeText = computed(() => optionLabel(PROCESS_MODE_OPTIONS, form.processMode));
  const bugRepairTypeText = computed(() => optionLabel(BUG_REPAIR_TYPE_OPTIONS, form.bugRepairType));
  const equipmentText = computed(() => formatEquipmentLabel(form.faultEquipment));
  const executorText = computed(() => {
    const account = form.executorAccount || {};
    return account.personName || account.accountName || '';
  });
  const faultsText = computed(() => {
    if (!form.faults.length) return '';
    return form.faults.map(item => item.name || item.code).filter(Boolean).join('、');
  });

  const pickerRows = computed(() => [
    {
      key: 'alarmConfirm',
      label: t('device.alarm.deviceAlarmAlarmProcess.539155'),
      required: true,
      text: alarmConfirmText.value || t('device.repairTaskPleaseSelect'),
      placeholder: !alarmConfirmText.value,
      clickable: true,
    },
    {
      key: 'equipment',
      label: t('device.repairTaskEquipment'),
      required: true,
      text: equipmentText.value || '--',
      placeholder: !equipmentText.value,
      clickable: false,
    },
    {
      key: 'processMode',
      label: t('device.alarm.deviceAlarmAlarmProcess.bf0146'),
      required: true,
      text: processModeText.value || t('device.repairTaskPleaseSelect'),
      placeholder: !processModeText.value,
      clickable: true,
    },
    {
      key: 'faults',
      label: t('device.alarm.deviceAlarmAlarmProcess.a7b59b'),
      required: false,
      text: faultsText.value || t('device.repairTaskPleaseSelect'),
      placeholder: !faultsText.value,
      clickable: true,
    },
    {
      key: 'bugRepairType',
      label: t('device.alarm.deviceAlarmAlarmProcess.898e92'),
      required: false,
      text: bugRepairTypeText.value || t('device.repairTaskPleaseSelect'),
      placeholder: !bugRepairTypeText.value,
      clickable: true,
    },
    {
      key: 'executorAccount',
      label: t('device.repairPendingExecMaintLeader'),
      required: false,
      text: executorText.value || t('device.repairTaskPleaseSelect'),
      placeholder: !executorText.value,
      clickable: true,
    },
  ]);

  const visibleRows = computed(() => {
    const rows = pickerRows.value;
    if (isFalseAlarm.value) {
      return rows.filter(item => item.key === 'alarmConfirm');
    }
    return rows;
  });

  const activeOptions = computed(() => {
    if (activeOptionKey.value === 'alarmConfirm') return ALARM_CONFIRM_OPTIONS;
    if (activeOptionKey.value === 'processMode') return PROCESS_MODE_OPTIONS;
    if (activeOptionKey.value === 'bugRepairType') return BUG_REPAIR_TYPE_OPTIONS;
    return [];
  });

  const activeOptionTitle = computed(() => {
    if (activeOptionKey.value === 'alarmConfirm') return t('device.alarm.deviceAlarmAlarmProcess.539155');
    if (activeOptionKey.value === 'processMode') return t('device.alarm.deviceAlarmAlarmProcess.bf0146');
    if (activeOptionKey.value === 'bugRepairType') return t('device.alarm.deviceAlarmAlarmProcess.898e92');
    return '';
  });

  // ─── 选项弹窗 ───
  function openField(row) {
    if (!row?.clickable) return;
    const key = row.key;
    if (key === 'alarmConfirm' || key === 'processMode' || key === 'bugRepairType') {
      activeOptionKey.value = key;
      optionPopupShow.value = true;
      return;
    }
    if (key === 'faults') {
      openFaultPopup();
      return;
    }
    if (key === 'executorAccount') {
      openAccountPopup();
    }
  }

  function optionLabel(options, value) {
    return options.find(item => item.value === value)?.label || '';
  }

  function isOptionActive(item) {
    if (activeOptionKey.value === 'alarmConfirm') return form.alarmConfirm === item.value;
    if (activeOptionKey.value === 'processMode') return form.processMode === item.value;
    if (activeOptionKey.value === 'bugRepairType') return form.bugRepairType === item.value;
    return false;
  }

  function selectOption(item) {
    if (!item?.value) return;
    if (activeOptionKey.value === 'alarmConfirm') {
      form.alarmConfirm = item.value;
    } else if (activeOptionKey.value === 'processMode') {
      form.processMode = item.value;
    } else if (activeOptionKey.value === 'bugRepairType') {
      form.bugRepairType = item.value;
    }
    optionPopupShow.value = false;
  }

  // ─── 故障弹窗 ───
  function openFaultPopup() {
    pendingFaults.value = form.faults.slice();
    faultPopupShow.value = true;
    loadFaultList();
  }

  function buildFaultQuery() {
    const children = [
      { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE' },
      { property: 'orgId', value: [currentOrg.value.id], operator: 'EQ', connect: 'SINGLE' },
    ];
    const kw = faultKeyword.value.trim();
    if (kw) {
      children.push({
        property: null,
        value: null,
        type: null,
        operator: null,
        connect: 'OR',
        children: [
          { property: 'code', value: [kw], operator: 'LIKE', connect: 'SINGLE' },
          { property: 'name', value: [kw], operator: 'LIKE', connect: 'SINGLE' },
        ],
      });
    }
    return {
      condition: {
        connect: 'AND',
        children,
      },
    };
  }

  async function loadFaultList() {
    if (!currentOrg.value.id) {
      uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
      return;
    }
    faultLoading.value = true;
    try {
      const res = await API.deviceAlarm.getFaultList(buildFaultQuery());
      faultList.value = extractRows(res).map(normalizeFault).filter(item => item.id);
    } catch (error) {
      console.error('[报警处理] 加载故障列表失败:', error);
      faultList.value = [];
      uni.showToast({ title: t('device.alarm.deviceAlarmAlarmProcess.2de062'), icon: 'none' });
    } finally {
      faultLoading.value = false;
    }
  }

  function onFaultKeywordInput() {
    if (faultSearchTimer) clearTimeout(faultSearchTimer);
    faultSearchTimer = setTimeout(loadFaultList, 300);
  }

  function isFaultChecked(item) {
    return pendingFaults.value.some(row => String(row.id) === String(item?.id));
  }

  function toggleFault(item) {
    if (!item?.id) return;
    if (isFaultChecked(item)) {
      pendingFaults.value = pendingFaults.value.filter(row => String(row.id) !== String(item.id));
      return;
    }
    pendingFaults.value = [...pendingFaults.value, normalizeFault(item)];
  }

  function confirmFaults() {
    form.faults = pendingFaults.value.slice();
    faultPopupShow.value = false;
  }

  // ─── 负责人弹窗 ───
  function openAccountPopup() {
    accountPopupShow.value = true;
    if (!accountList.value.length) {
      loadAccountFirstPage();
    }
  }

  function buildAccountQuery() {
    const children = [
      { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
      { property: 'id', value: [], operator: 'IS_NOT_NULL', connect: 'SINGLE', children: null },
    ];
    const kw = accountKeyword.value.trim();
    if (kw) {
      children.push({
        property: 'personName',
        value: [kw],
        operator: 'LIKE',
        connect: 'SINGLE',
        children: null,
      });
    }
    return {
      page: {
        orders: [{ property: 'id', direction: 'ASC' }],
        page: accountPage.value,
        size: PAGE_SIZE,
      },
      addition: {
        orgUuid: currentOrg.value.uuid,
      },
      condition: {
        property: null,
        value: null,
        type: null,
        operator: null,
        connect: 'AND',
        children,
      },
    };
  }

  async function loadAccountList({ reset = false } = {}) {
    if (!currentOrg.value.uuid) {
      uni.showToast({ title: t('device.alarm.deviceAlarmAlarmProcess.eebe86'), icon: 'none' });
      return;
    }
    if (reset) {
      accountPage.value = 0;
      accountHasMore.value = true;
      accountList.value = [];
    } else if (!accountHasMore.value || accountLoading.value || accountLoadingMore.value) {
      return;
    }

    const loadingKey = reset || accountPage.value === 0 ? accountLoading : accountLoadingMore;
    loadingKey.value = true;
    try {
      const res = await API.common.getChildAccountsByMainAccIdOrOrgUuid(buildAccountQuery());
      const rows = extractRows(res).map(normalizeAccount).filter(item => item.id);
      accountList.value = reset || accountPage.value === 0 ? rows : uniqueById([...accountList.value, ...rows]);
      accountHasMore.value = resolveHasMore(res, rows.length, PAGE_SIZE);
      if (accountHasMore.value) {
        accountPage.value += 1;
      }
    } catch (error) {
      console.error('[报警处理] 加载维修负责人失败:', error);
      if (reset) accountList.value = [];
      accountHasMore.value = false;
      uni.showToast({ title: t('device.alarm.deviceAlarmAlarmProcess.61dc97'), icon: 'none' });
    } finally {
      loadingKey.value = false;
    }
  }

  function loadAccountFirstPage() {
    loadAccountList({ reset: true });
  }

  function loadMoreAccounts() {
    loadAccountList();
  }

  function onAccountKeywordInput() {
    if (accountSearchTimer) clearTimeout(accountSearchTimer);
    accountSearchTimer = setTimeout(loadAccountFirstPage, 300);
  }

  function selectAccount(item) {
    form.executorAccount = normalizeAccount(item);
    accountPopupShow.value = false;
  }

  function isCurrentAccount(item) {
    return Boolean(form.executorAccount?.id && String(form.executorAccount.id) === String(item?.id));
  }

  // ─── 提交与校验 ───
  function handleCancel() {
    navigateBack();
  }

  async function handleSubmit() {
    if (submitting.value) return;
    if (!validateForm()) return;

    submitting.value = true;
    uni.showLoading({ title: t('device.alarm.deviceAlarmAlarmProcess.2a45fa') });
    try {
      const payload = alarmItems.value.map(buildSubmitItem);
      await API.deviceAlarm.batchUpdateAlarmEvents(payload);
      uni.setStorageSync(PROCESS_RESULT_KEY, {
        ids: alarmItems.value.map(item => item.id),
        time: Date.now(),
      });
      uni.showToast({ title: t('device.alarm.deviceAlarmAlarmProcess.c08a1b'), icon: 'success' });
      setTimeout(navigateBack, 500);
    } catch (error) {
      console.error('[报警处理] 提交失败:', error);
      uni.showToast({ title: extractErrorMessage(error) || t('device.alarm.deviceAlarmAlarmProcess.0cceeb'), icon: 'none' });
    } finally {
      uni.hideLoading();
      submitting.value = false;
    }
  }

  function buildSubmitItem(item) {
    const base = {
      id: item.id,
      orgId: item.orgId || currentOrg.value.id,
      alarmConfirm: form.alarmConfirm,
      processContent: form.processContent.trim(),
    };
    if (isFalseAlarm.value) {
      return base;
    }
    return {
      ...base,
      processMode: form.processMode,
      bugRepairType: form.bugRepairType || null,
      suggestion: form.suggestion.trim(),
      faultEquipment: buildEquipmentPayload(form.faultEquipment),
      executorAccount: form.executorAccount ? buildAccountPayload(form.executorAccount) : null,
      faults: form.faults.map(buildFaultPayload),
    };
  }

  function validateForm() {
    if (!alarmItems.value.length) {
      uni.showToast({ title: t('device.alarm.deviceAlarmAlarmProcess.c91c37'), icon: 'none' });
      return false;
    }
    if (!currentOrg.value.id) {
      uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
      return false;
    }
    if (!form.alarmConfirm) {
      uni.showToast({ title: t('device.alarm.deviceAlarmAlarmProcess.91f3d9'), icon: 'none' });
      return false;
    }
    if (isFalseAlarm.value) {
      return true;
    }
    if (!form.faultEquipment?.id) {
      uni.showToast({ title: t('device.repairTaskValidateEquipment'), icon: 'none' });
      return false;
    }
    if (!form.processMode) {
      uni.showToast({ title: t('device.alarm.deviceAlarmAlarmProcess.0e0842'), icon: 'none' });
      return false;
    }
    if (form.processMode === 'LIERUJIHUA' && !form.bugRepairType) {
      uni.showToast({ title: t('device.alarm.deviceAlarmAlarmProcess.7c3625'), icon: 'none' });
      return false;
    }
    if (form.processMode === 'LIERUJIHUA' && !form.executorAccount?.id) {
      uni.showToast({ title: t('device.alarm.deviceAlarmAlarmProcess.b0ee2a'), icon: 'none' });
      return false;
    }
    return true;
  }

  // ─── 页面初始化：从缓存读取报警项并预填设备 ───
  function initPageData() {
    const cache = parseJsonObject(uni.getStorageSync(PROCESS_STORAGE_KEY));
    const rows = Array.isArray(cache?.items) ? cache.items : [];
    uni.removeStorageSync(PROCESS_STORAGE_KEY);
    alarmItems.value = rows.map(normalizeAlarmItem).filter(item => item.id);
    if (!alarmItems.value.length) {
      uni.showToast({ title: t('device.alarm.deviceAlarmAlarmProcess.c91c37'), icon: 'none' });
      return;
    }
    const commonEquipment = resolveCommonEquipment(alarmItems.value);
    if (commonEquipment) {
      form.faultEquipment = commonEquipment;
    }
  }

  function navigateBack() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      uni.navigateBack();
      return;
    }
    uni.reLaunch({ url: '/pages/device-alarm/device-alarm' });
  }

  // ─── 数据规范化工具函数 ───
  function normalizeAlarmItem(item) {
    const raw = item?.raw && typeof item.raw === 'object' ? item.raw : item;
    const id = pickFirst(raw, ['id', 'alarmEventId', 'eventId']) || item?.id;
    const orgId =
      pickFirst(raw, ['orgId', 'organization.id', 'factoryObject.orgId']) ||
      item?.orgId ||
      currentOrg.value.id;
    return {
      id: String(id || '').trim(),
      orgId: String(orgId || '').trim(),
      equipment: resolveAlarmEquipment(raw, item),
      raw,
    };
  }

  function resolveAlarmEquipment(raw, normalizedItem) {
    const candidates = [
      readByPath(raw, 'faultEquipment'),
      readByPath(raw, 'equipment'),
      readByPath(raw, 'equipmentDTO'),
      readByPath(raw, 'factoryObject.obj'),
      readByPath(raw, 'factoryObject.equipment'),
      readByPath(raw, 'obj'),
      readByPath(raw, 'device'),
    ];
    for (let i = 0; i < candidates.length; i += 1) {
      const equipment = normalizeEquipment(candidates[i]);
      if (equipment?.id) return equipment;
    }
    if (normalizedItem?.objectId && (normalizedItem.objectCode || normalizedItem.objectName)) {
      return normalizeEquipment({
        id: normalizedItem.objectId,
        uuid: normalizedItem.objectUuid,
        code: normalizedItem.objectCode,
        name: normalizedItem.objectName,
      });
    }
    return null;
  }

  function resolveCommonEquipment(items) {
    const equipments = items.map(item => item.equipment).filter(item => item?.id);
    if (!equipments.length) return null;
    const first = equipments[0];
    const allSame = equipments.every(item => String(item.id) === String(first.id));
    return allSame ? first : null;
  }

  function normalizeEquipment(row) {
    if (!row || typeof row !== 'object') return null;
    const id = pickFirst(row, ['id', 'equipmentId', 'eqtId', 'objId']);
    if (!id) return null;
    return {
      ...row,
      id: String(id),
      uuid: String(pickFirst(row, ['uuid', 'equipmentUuid', 'eqtUuid', 'tagCode']) || ''),
      code: String(pickFirst(row, ['code', 'equipmentCode', 'eqtCode', 'objCode']) || ''),
      name: String(pickFirst(row, ['name', 'equipmentName', 'eqtName', 'objName']) || ''),
      areaName: String(pickFirst(row, ['areaName', 'area.name']) || ''),
    };
  }

  function normalizeFault(row) {
    if (!row || typeof row !== 'object') return {};
    const category = row.faultCategory || {};
    return {
      id: String(pickFirst(row, ['id']) || ''),
      code: String(pickFirst(row, ['code']) || ''),
      name: String(pickFirst(row, ['name']) || ''),
      faultCategory: category?.id
        ? {
          id: String(category.id || ''),
          code: String(category.code || ''),
          name: String(category.name || ''),
        }
        : null,
    };
  }

  function normalizeAccount(row) {
    if (!row || typeof row !== 'object') return {};
    const personName = String(pickFirst(row, ['personName', 'name', 'person.name']) || '');
    const accountName = String(pickFirst(row, ['accountName', 'loginName', 'name']) || '');
    return {
      ...row,
      id: String(pickFirst(row, ['id', 'accountId']) || ''),
      accountName,
      personName: personName || accountName,
    };
  }

  function buildEquipmentPayload(equipment) {
    const normalized = normalizeEquipment(equipment);
    return normalized
      ? {
        id: normalized.id,
        uuid: normalized.uuid,
        code: normalized.code,
        name: normalized.name,
      }
      : null;
  }

  function buildFaultPayload(fault) {
    return {
      id: fault.id,
      code: fault.code,
      name: fault.name,
      faultCategory: fault.faultCategory
        ? {
          id: fault.faultCategory.id,
          code: fault.faultCategory.code,
          name: fault.faultCategory.name,
        }
        : null,
    };
  }

  function buildAccountPayload(account) {
    const normalized = normalizeAccount(account);
    return {
      id: normalized.id,
      accountName: normalized.accountName,
      personName: normalized.personName,
    };
  }

  function formatEquipmentLabel(item) {
    if (!item) return '';
    const code = item.code || '';
    const name = item.name || '';
    if (code && name) return `【${code}】${name}`;
    return code || name || '';
  }

  function resolveCurrentOrg() {
    const info = userStore.userInfo || readStorageObject('userInfo') || {};
    const orgUnit = info.orgUnit || info.org || {};
    return {
      id: String(
        pickFirst(info, ['currentOrgId', 'orgId']) ||
        pickFirst(orgUnit, ['id', 'orgId']) ||
        uni.getStorageSync('currentOrgId') ||
        uni.getStorageSync('orgId') ||
        ''
      ),
      uuid: String(
        pickFirst(info, ['currentOrgUuid', 'orgUuid']) ||
        pickFirst(orgUnit, ['uuid', 'orgUuid']) ||
        uni.getStorageSync('currentOrgUuid') ||
        uni.getStorageSync('orgUuid') ||
        ''
      ),
    };
  }

  // ─── 通用工具函数 ───
  function readStorageObject(key) {
    try {
      return parseJsonObject(uni.getStorageSync(key)) || {};
    } catch (error) {
      return {};
    }
  }

  function parseJsonObject(payload) {
    if (typeof payload !== 'string') return payload;
    const text = payload.trim();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (error) {
      return null;
    }
  }

  function extractRows(res) {
    const payload = parseJsonObject(res);
    const source = payload?.data !== undefined ? payload.data : payload;
    if (Array.isArray(source)) return source;
    if (!source || typeof source !== 'object') return [];
    if (Array.isArray(source.content)) return source.content;
    if (Array.isArray(source.records)) return source.records;
    if (Array.isArray(source.list)) return source.list;
    if (Array.isArray(source.rows)) return source.rows;
    if (Array.isArray(source.items)) return source.items;
    if (Array.isArray(source.data)) return source.data;
    return [];
  }

  function resolveHasMore(res, rowLength, pageSize) {
    const payload = parseJsonObject(res);
    const root = payload && typeof payload === 'object' ? payload : {};
    const source = payload?.data !== undefined ? payload.data : payload;
    const pageable = source?.pageable || root.pageable || source || {};
    if (typeof pageable.last === 'boolean') return !pageable.last;
    if (typeof source?.last === 'boolean') return !source.last;
    const totalPages = toFiniteNumber(pageable.totalPages ?? source?.totalPages ?? root.totalPages ?? source?.pages);
    const pageNo = toFiniteNumber(pageable.number ?? source?.number ?? root.number ?? source?.page);
    if (totalPages !== null && pageNo !== null) return pageNo < totalPages - 1;
    return rowLength >= pageSize;
  }

  function uniqueById(rows) {
    const map = new Map();
    rows.forEach(item => {
      if (!item?.id || map.has(item.id)) return;
      map.set(item.id, item);
    });
    return Array.from(map.values());
  }

  function pickFirst(source, keys = []) {
    if (!source || typeof source !== 'object') return '';
    for (let i = 0; i < keys.length; i += 1) {
      const value = readByPath(source, keys[i]);
      if (value !== undefined && value !== null && value !== '') return value;
    }
    return '';
  }

  function readByPath(source, path) {
    if (!path || !source || typeof source !== 'object') return undefined;
    const segments = String(path).split('.');
    let current = source;
    for (let i = 0; i < segments.length; i += 1) {
      if (!current || typeof current !== 'object') return undefined;
      current = current[segments[i]];
    }
    return current;
  }

  function toFiniteNumber(value) {
    if (value === null || value === undefined || value === '') return null;
    const numberValue = Number(value);
    return Number.isFinite(numberValue) ? numberValue : null;
  }

  function extractErrorMessage(error) {
    if (!error) return '';
    if (typeof error === 'string') return error;
    return error.message || error.msg || error.error || '';
  }

  return {
    // 表单与核心状态
    form,
    submitting,
    alarmItems,
    isFalseAlarm,
    visibleRows,

    // 选项弹窗
    optionPopupShow,
    activeOptions,
    activeOptionTitle,
    isOptionActive,
    selectOption,
    openField,

    // 故障弹窗
    faultPopupShow,
    faultKeyword,
    faultList,
    faultLoading,
    pendingFaults,
    isFaultChecked,
    toggleFault,
    confirmFaults,
    onFaultKeywordInput,
    loadFaultList,

    // 负责人弹窗
    accountPopupShow,
    accountKeyword,
    accountList,
    accountLoading,
    accountLoadingMore,
    accountHasMore,
    isCurrentAccount,
    selectAccount,
    onAccountKeywordInput,
    loadAccountFirstPage,
    loadMoreAccounts,

    // 提交与页面操作
    handleCancel,
    handleSubmit,
    initPageData,
  };
}
