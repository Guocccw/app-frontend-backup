<template>
  <view class="alarm-process-page">
    <custom-nav-bar :title="$t('device.alarm.deviceAlarmAlarmProcess.ee9566')" :show-back="true" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <view class="alarm-process-scroll">
      <view class="alarm-process-form">
        <view v-for="row in visibleRows" :key="row.key" class="form-row"
          :class="{ 'form-row--readonly': !row.clickable }" hover-class="form-row--hover" :hover-stay-time="100"
          @click="openField(row)">
          <view class="form-label">
            <text v-if="row.required" class="required-star">*</text>
            <text>{{ row.label }}</text>
          </view>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ 'form-value--placeholder': row.placeholder }">
              {{ row.text }}
            </text>
            <u-icon v-if="row.clickable" name="arrow-right" size="36rpx" color="#9a9a9a" />
          </view>
        </view>

        <view class="textarea-block">
          <text class="textarea-title">{{ $t('device.alarm.deviceAlarmAlarmProcess.894cc1') }}</text>
          <textarea v-model="form.processContent" class="textarea-input" :placeholder="$t('device.alarm.deviceAlarmAlarmProcess.15aa4d')"
            placeholder-class="textarea-placeholder" :maxlength="500" :cursor-spacing="140" />
        </view>

        <view v-if="!isFalseAlarm" class="textarea-block textarea-block--last">
          <text class="textarea-title">{{ $t('device.alarm.deviceAlarmAlarmProcess.d7fa90') }}</text>
          <textarea v-model="form.suggestion" class="textarea-input" :placeholder="$t('device.alarm.deviceAlarmAlarmProcess.e0e950')"
            placeholder-class="textarea-placeholder" :maxlength="500" :cursor-spacing="140" />
        </view>
      </view>
    </view>

    <view class="alarm-process-footer">
      <view class="footer-btn footer-btn--cancel" hover-class="footer-btn--hover" :hover-stay-time="100"
        @click="handleCancel">
        <text class="footer-btn-text footer-btn-text--cancel">{{ $t('device.cancel') }}</text>
      </view>
      <view class="footer-btn footer-btn--confirm" :class="{ 'footer-btn--disabled': submitting }"
        hover-class="footer-btn--hover" :hover-stay-time="100" @click="handleSubmit">
        <text class="footer-btn-text footer-btn-text--confirm">{{ submitting ? $t('device.repairTaskSaving') : $t('device.confirm') }}</text>
      </view>
    </view>

    <custom-bottom-popup v-model:show="optionPopupShow" :title="activeOptionTitle" :scroll="false" max-height="70vh"
      body-padding="0 24rpx 24rpx">
      <view class="option-list">
        <view v-for="item in activeOptions" :key="item.value" class="option-row"
          :class="{ 'option-row--active': isOptionActive(item) }" hover-class="option-row--hover" :hover-stay-time="100"
          @click="selectOption(item)">
          <text class="option-text">{{ item.label }}</text>
          <u-icon v-if="isOptionActive(item)" name="checkmark" size="34rpx" color="#1478ff" />
        </view>
      </view>
    </custom-bottom-popup>

    <custom-bottom-popup v-model:show="faultPopupShow" :title="$t('device.alarm.deviceAlarmAlarmProcess.cb4808')" :scroll="false" max-height="86vh"
      body-padding="0">
      <view class="popup-search">
        <u-icon name="search" size="32rpx" color="#98a2b3" />
        <input v-model="faultKeyword" class="popup-search-input" type="text" confirm-type="search"
          :placeholder="$t('device.alarm.deviceAlarmAlarmProcess.6e016c')" placeholder-class="popup-search-placeholder" @input="onFaultKeywordInput"
          @confirm="loadFaultList" />
      </view>

      <scroll-view class="popup-list popup-list--with-footer" scroll-y :show-scrollbar="false">
        <view v-if="faultLoading" class="popup-empty">
          <u-loading-icon mode="circle" size="40" />
        </view>
        <view v-else-if="!faultList.length" class="popup-empty">
          <u-empty mode="list" :text="$t('device.alarm.deviceAlarmAlarmProcess.0dc759')" margin-top="80" />
        </view>
        <template v-else>
          <view v-for="item in faultList" :key="item.id" class="list-row" hover-class="list-row--hover"
            :hover-stay-time="100" @click="toggleFault(item)">
            <view class="list-main">
              <text class="list-title">{{ item.name || '—' }}</text>
              <text class="list-sub">{{ item.code || '—' }}</text>
            </view>
            <view class="multi-check" :class="{ 'multi-check--active': isFaultChecked(item) }">
              <u-icon v-if="isFaultChecked(item)" name="checkmark" size="24rpx" color="#ffffff" />
            </view>
          </view>
        </template>
      </scroll-view>

      <template #footer>
        <view class="popup-footer-btn" hover-class="popup-footer-btn--hover" :hover-stay-time="100"
          @click="confirmFaults">
          <text class="popup-footer-btn-text">{{ $t('device.confirm') }}</text>
        </view>
      </template>
    </custom-bottom-popup>

    <custom-bottom-popup v-model:show="accountPopupShow" :title="$t('device.alarm.deviceAlarmAlarmProcess.b27bd0')" :scroll="false" max-height="86vh"
      body-padding="0">
      <view class="popup-search">
        <u-icon name="search" size="32rpx" color="#98a2b3" />
        <input v-model="accountKeyword" class="popup-search-input" type="text" confirm-type="search"
          :placeholder="$t('device.alarm.deviceAlarmAlarmProcess.7ca1e0')" placeholder-class="popup-search-placeholder" @input="onAccountKeywordInput"
          @confirm="loadAccountFirstPage" />
      </view>

      <scroll-view class="popup-list" scroll-y :show-scrollbar="false" :lower-threshold="120"
        @scrolltolower="loadMoreAccounts">
        <view v-if="accountLoading && !accountList.length" class="popup-empty">
          <u-loading-icon mode="circle" size="40" />
        </view>
        <view v-else-if="!accountList.length" class="popup-empty">
          <u-empty mode="list" :text="$t('device.alarm.deviceAlarmAlarmProcess.2c829f')" margin-top="80" />
        </view>
        <template v-else>
          <view v-for="item in accountList" :key="item.id" class="list-row" hover-class="list-row--hover"
            :hover-stay-time="100" @click="selectAccount(item)">
            <view class="list-main">
              <text class="list-title">{{ item.personName || item.accountName || '—' }}</text>
              <text v-if="item.accountName && item.personName !== item.accountName" class="list-sub">{{ item.accountName
              }}</text>
            </view>
            <u-icon v-if="isCurrentAccount(item)" name="checkmark" size="34rpx" color="#1478ff" />
          </view>
          <view class="popup-load-more">
            <text v-if="accountLoadingMore" class="popup-load-text">{{ $t('device.loading') }}</text>
            <text v-else-if="!accountHasMore" class="popup-load-text">{{ $t('device.repairNoMore') }}</text>
          </view>
        </template>
      </scroll-view>
    </custom-bottom-popup>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, reactive, ref } from 'vue';
import { API } from '@/api';
import { userInfoStore } from '@/stores/user';
const { t } = useI18n();

const PROCESS_STORAGE_KEY = 'deviceAlarmProcessItems';
const PROCESS_RESULT_KEY = 'deviceAlarmProcessDone';
const PAGE_SIZE = 10;
const ALARM_CONFIRM_FALSE_ALARM = 'FALSE_ALARM';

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

const userStore = userInfoStore();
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

const optionPopupShow = ref(false);
const activeOptionKey = ref('');
const faultPopupShow = ref(false);
const accountPopupShow = ref(false);

const faultKeyword = ref('');
const faultList = ref([]);
const faultLoading = ref(false);
const pendingFaults = ref([]);

const accountKeyword = ref('');
const accountList = ref([]);
const accountPage = ref(0);
const accountHasMore = ref(true);
const accountLoading = ref(false);
const accountLoadingMore = ref(false);

let faultSearchTimer = null;
let accountSearchTimer = null;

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

function openFaultPopup() {
  pendingFaults.value = form.faults.slice();
  faultPopupShow.value = true;
  loadFaultList();
}

function openAccountPopup() {
  accountPopupShow.value = true;
  if (!accountList.value.length) {
    loadAccountFirstPage();
  }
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

function navigateBack() {
  const pages = getCurrentPages();
  if (pages.length > 1) {
    uni.navigateBack();
    return;
  }
  uni.reLaunch({ url: '/pages/device-alarm/device-alarm' });
}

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

onLoad(() => {
  initPageData();
});
</script>

<style lang="scss" scoped>
.alarm-process-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f5;
  font-family: "PingFang SC", sans-serif;
  box-sizing: border-box;
}

.alarm-process-scroll {
  flex: 1;
  min-height: 0;
  padding-bottom: calc(128rpx + env(safe-area-inset-bottom));
  background-color: #f5f5f5;
  -webkit-overflow-scrolling: touch;
  box-sizing: border-box;
}

.alarm-process-form {
  padding: 24rpx 44rpx;
  background-color: #ffffff;
  box-sizing: border-box;
}

.form-row {
  display: flex;
  align-items: center;
  min-height: 100rpx;
  border-bottom: 1rpx solid #eeeeee;
  box-sizing: border-box;
}

.form-row--hover {
  opacity: 0.78;
}

.form-label {
  width: 218rpx;
  min-width: 218rpx;
  display: flex;
  align-items: center;
  color: #707070;
  font-size: 30rpx;
  line-height: 42rpx;
}

.required-star {
  color: #ff4d4f;
  font-size: 30rpx;
  line-height: 42rpx;
}

.form-value-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
}

.form-value {
  flex: 1;
  min-width: 0;
  color: #333333;
  font-size: 30rpx;
  line-height: 42rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.form-value--placeholder {
  color: #9b9b9b;
}

.textarea-block {
  display: flex;
  flex-direction: column;
  padding: 30rpx 0 36rpx;
  min-height: 190rpx;
  border-bottom: 1rpx solid #eeeeee;
  box-sizing: border-box;
}

.textarea-block--last {
  border-bottom: 0;
}

.textarea-title {
  color: #707070;
  font-size: 30rpx;
  line-height: 42rpx;
  margin-bottom: 12rpx;
}

.textarea-input {
  width: 100%;
  min-height: 96rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
  box-sizing: border-box;
}

.textarea-placeholder {
  color: #9b9b9b;
  font-size: 28rpx;
  line-height: 40rpx;
}

.alarm-process-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16rpx;
  padding: 20rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-sizing: border-box;
}

.footer-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.footer-btn--cancel {
  border: 1rpx solid #dddddd;
  background-color: #ffffff;
}

.footer-btn--confirm {
  background-color: #1478ff;
}

.footer-btn--disabled {
  opacity: 0.56;
}

.footer-btn--hover {
  opacity: 0.82;
}

.footer-btn-text {
  font-size: 30rpx;
  line-height: 42rpx;
  font-weight: 500;
}

.footer-btn-text--cancel {
  color: #333333;
}

.footer-btn-text--confirm {
  color: #ffffff;
}

.option-list {
  padding-top: 8rpx;
}

.option-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 92rpx;
  padding: 0 8rpx;
  border-bottom: 1rpx solid #f1f3f6;
  box-sizing: border-box;
}

.option-row--hover {
  background-color: #f7f9fc;
}

.option-row--active .option-text {
  color: #1478ff;
  font-weight: 600;
}

.option-text {
  color: #222222;
  font-size: 30rpx;
  line-height: 42rpx;
}

.popup-search {
  display: flex;
  align-items: center;
  gap: 16rpx;
  height: 72rpx;
  margin: 0 24rpx 16rpx;
  padding: 0 24rpx;
  border-radius: 8rpx;
  background-color: #f4f6f8;
  box-sizing: border-box;
}

.popup-search-input {
  flex: 1;
  min-width: 0;
  height: 72rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 72rpx;
}

.popup-search-placeholder {
  color: #9b9b9b;
  font-size: 28rpx;
}

.popup-list {
  height: 56vh;
  min-height: 0;
  padding: 0 24rpx 24rpx;
  box-sizing: border-box;
}

.popup-list--with-footer {
  height: 50vh;
}

.popup-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300rpx;
}

.list-row {
  display: flex;
  align-items: center;
  min-height: 100rpx;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  box-sizing: border-box;
}

.list-row--hover {
  opacity: 0.82;
}

.list-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.list-title {
  color: #333333;
  font-size: 30rpx;
  line-height: 42rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.list-sub {
  color: #8b8b8b;
  font-size: 24rpx;
  line-height: 34rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.multi-check {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  border: 2rpx solid #d0d5dd;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.multi-check--active {
  border-color: #1478ff;
  background-color: #1478ff;
}

.popup-load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 80rpx;
}

.popup-load-text {
  color: #999999;
  font-size: 24rpx;
  line-height: 34rpx;
}

.popup-footer-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 84rpx;
  border-radius: 8rpx;
  background-color: #1478ff;
}

.popup-footer-btn--hover {
  opacity: 0.84;
}

.popup-footer-btn-text {
  color: #ffffff;
  font-size: 30rpx;
  line-height: 42rpx;
  font-weight: 500;
}
</style>
