<template>
  <view class="dispatch-page">
    <custom-nav-bar :title="$t('device.maintenance.maintenanceMaintenanceDispatch.f0a48c')" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="page-scroll">
      <view class="form-panel">
        <view class="form-row selectable" @tap="openEquipmentPanel">
          <text class="form-label required">{{ $t('device.repairTaskEquipment') }}</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !selectedEquipment }">{{ equipmentLabel }}</text>
            <view class="scan-corners"></view>
          </view>
        </view>

        <view class="form-row selectable" @tap="openSpecialtyPanel">
          <text class="form-label">{{ $t('device.repairTaskSpecialty') }}</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !selectedSpecialty }">{{ specialtyLabel }}</text>
            <uni-icons type="right" size="24" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openTeamPanel">
          <text class="form-label">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.433ac0') }}</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !selectedTeam }">{{ teamLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openExecutorPanel">
          <text class="form-label required">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.382dd4') }}</text>
          <view class="form-value-wrap">
            <text class="form-value multi-value" :class="{ placeholder: !selectedExecutors.length }">{{ executorLabel
              }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row date-row">
          <text class="form-label required">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.0ca9a2') }}</text>
          <view class="date-controls">
            <picker mode="date" :value="planDate" @change="onPlanDateChange">
              <view class="date-control">{{ planDate }}</view>
            </picker>
            <picker mode="time" :value="planTime" @change="onPlanTimeChange">
              <view class="date-control">{{ planTime }}:00</view>
            </picker>
          </view>
        </view>

        <view class="desc-section">
          <text class="desc-title">{{ $t('device.maintenance.maintenanceMaintenanceDetail.ec2fd2') }}</text>
          <view class="desc-input-wrap">
            <textarea v-model="form.remark" class="desc-textarea" maxlength="500"
              :placeholder="$t('device.maintenance.maintenanceMaintenanceDispatch.21f0a3')" placeholder-class="desc-placeholder" :cursor-spacing="120"
              :show-confirm-bar="false" />
          </view>
        </view>
      </view>

      <view class="item-panel">
        <view class="panel-header">
          <view class="panel-title-wrap">
            <text class="panel-title">{{ $t('device.repairTaskMaintItemList') }}</text>
            <text class="panel-count">{{ $t('device.maintenance.addedItemCount', { count: selectedItems.length }) }}</text>
          </view>
          <view class="add-item-btn primary" @tap="openItemSelector">
            <text>{{ $t('device.repairTaskSelectMaintItems') }}</text>
          </view>
        </view>

        <view v-if="!selectedItems.length" class="empty-items">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.45291c') }}</view>
        <view v-else class="item-list">
          <view v-for="item in selectedItems" :key="item.localKey" class="maint-item">
            <view class="maint-item__header">
              <view class="maint-item__title-wrap">
                <text class="dot"></text>
                <text class="maint-item__title">{{ item.description || buildItemDescription(item) }}</text>
              </view>
              <uni-icons class="maint-item__close" type="trash" size="24" color="#ff3b30"
                @tap.stop="removeItem(item.localKey)"></uni-icons>
            </view>
            <view class="material-row" v-for="(material, materialIndex) in item.materialRows"
              :key="`${item.localKey}-${material.materialId || materialIndex}`">
              <view class="material-name">
                <image class="material-close" src="/static/image/icon/close.svg" mode="aspectFit"
                  @tap.stop="removeMaterial(item.localKey, materialIndex)" />
                <text class="material-label">{{ material.name }}</text>
              </view>
              <view class="material-amount-wrap">
                <input v-model="material.amount" class="material-input material-amount" type="digit"
                  :placeholder="material.unit ? $t('device.maintenance.quantityWithUnit', { unit: material.unit }) : $t('device.maintenance.inputQuantity')" />
              </view>
            </view>
            <view class="add-material" @tap="openMaterialPanel(item.localKey)">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.014f19') }}</view>
          </view>
        </view>
      </view>

      <view class="safe-bottom"></view>
    </scroll-view>

    <view class="bottom-actions">
      <button class="action-btn confirm-btn" hover-class="confirm-hover" :class="{ disabled: submitting }"
        :loading="submitting" :disabled="submitting" @tap="handleDispatch">
        {{ $t('device.maintenance.maintenanceMaintenanceDispatch.a09b09') }}
      </button>
    </view>

    <custom-selector-popup v-model:show="showItemSelectorPanel" v-model:keyword="itemKeyword" :title="$t('device.maintenance.maintenanceMaintenanceDispatch.04e9f2')" searchable
      :search-placeholder="$t('device.maintenance.maintenanceMaintenanceDispatch.ea8836')" content-fit>
      <template #search-extra>
        <view class="inline-add" @tap="openCreatePanel">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.3d302f') }}</view>
      </template>

      <view v-if="itemLoading" class="popup-empty">{{ $t('device.loading') }}</view>
      <view v-else-if="!filteredMaintItems.length" class="popup-empty">{{ $t('device.maintenance.maintenanceMaintenanceDetail.655426') }}</view>
      <view v-for="item in filteredMaintItems" :key="item.localKey" class="selector-row" @tap="toggleMaintItem(item)">
        <text class="selector-name">{{ item.description || buildItemDescription(item) }}</text>
        <view class="selector-check" :class="{ checked: isMaintItemChecked(item) }">
          <uni-icons v-if="isMaintItemChecked(item)" type="checkmarkempty" size="16" color="#ffffff"></uni-icons>
        </view>
      </view>

      <template #footer>
        <view class="sheet-actions selector-footer-actions">
          <button class="action-btn reset-btn" hover-class="btn-hover" @tap="resetMaintSelection">{{ $t('device.reset') }}</button>
          <button class="action-btn confirm-btn" hover-class="confirm-hover" @tap="confirmMaintSelection">{{ $t('device.confirm') }}</button>
        </view>
      </template>
    </custom-selector-popup>

    <custom-selector-popup v-model:show="showCreatePanel" :title="$t('device.maintenance.maintenanceMaintenanceDispatch.73d131')" content-fit>
      <template #head-left>
        <view class="selector-back" @tap="showCreatePanel = false">
          <uni-icons type="left" size="22" color="#111111"></uni-icons>
        </view>
      </template>

      <view class="form-panel sheet-form create-selector-form">
        <view class="form-row selectable" @tap="openTypePicker">
          <text class="form-label required">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.e4b920') }}</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !createForm.maintItem }">{{
              currentMaintItemType?.name || $t('device.repairTaskPleaseSelect')
              }}</text>
          </view>
        </view>
        <view class="form-row input-row">
          <text class="form-label">{{ $t('device.maintenance.maintenanceMaintenanceDetail.da8058') }}</text>
          <input v-model="createForm.part" class="form-input" :placeholder="$t('device.repairTaskCooperateStaffPh')" @input="syncCreateDescription" />
        </view>
        <view class="form-row input-row">
          <text class="form-label">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.d57756') }}</text>
          <input v-model="createForm.method" class="form-input" :placeholder="$t('device.repairTaskCooperateStaffPh')" />
        </view>
        <view class="form-row input-row">
          <text class="form-label">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.c2d8a8') }}</text>
          <input v-model="createForm.pointCount" class="form-input" type="number" :placeholder="$t('device.repairTaskCooperateStaffPh')"
            @input="handleCreatePointCountInput" />
        </view>
        <view class="form-row">
          <text class="form-label">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.b77fe8') }}</text>
          <text class="readonly-value">{{ firstTimeText }}</text>
        </view>
        <view class="desc-section create-desc">
          <text class="desc-title required">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.49ba9d') }}</text>
          <view class="desc-input-wrap">
            <textarea v-model="createForm.description" class="desc-textarea" maxlength="300"
              :placeholder="$t('device.maintenance.maintenanceMaintenanceDispatch.21f0a3')" placeholder-class="desc-placeholder" :cursor-spacing="120"
              :show-confirm-bar="false" />
          </view>
        </view>
      </view>

      <template #footer>
        <view class="sheet-actions selector-footer-actions">
          <button class="action-btn reset-btn" hover-class="btn-hover" @tap="resetCreateForm">{{ $t('device.reset') }}</button>
          <button class="action-btn confirm-btn" hover-class="confirm-hover" :loading="creatingItem"
            :disabled="creatingItem" @tap="handleCreateItem">{{ $t('device.confirm') }}</button>
        </view>
      </template>
    </custom-selector-popup>

    <u-popup :show="showTypePicker" mode="bottom" round="12" @close="showTypePicker = false">
      <view class="type-panel">
        <view class="popup-header">
          <text class="popup-cancel" @tap="showTypePicker = false">{{ $t('device.cancel') }}</text>
          <text class="popup-title">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.e4b920') }}</text>
          <text class="popup-action"></text>
        </view>
        <view v-if="maintItemCatalogLoading" class="popup-empty">{{ $t('device.loading') }}</view>
        <view v-else-if="!maintItemCatalog.length" class="popup-empty">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.808e82') }}</view>
        <view v-for="item in maintItemCatalog" :key="item.id" class="popup-row" @tap="selectCreateMaintItem(item)">
          <view class="popup-row-main">
            <text class="popup-row-title">{{ item.name }}</text>
            <text class="popup-row-sub">{{ getMaterialLabelFromMaintItem(item) }}</text>
          </view>
          <uni-icons v-if="createForm.maintItem?.id === item.id" type="checkbox-filled" size="24"
            color="#1778FD"></uni-icons>
        </view>
      </view>
    </u-popup>

    <u-popup :show="showEquipmentPanel" mode="bottom" round="20" @close="showEquipmentPanel = false">
      <view class="popup-panel">
        <view class="popup-header">
          <text class="popup-cancel" @tap="showEquipmentPanel = false">{{ $t('device.cancel') }}</text>
          <text class="popup-title">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.88fbb9') }}</text>
          <text class="popup-action" @tap="scanEquipment">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.b4f4e8') }}</text>
        </view>
        <view class="popup-search">
          <uni-icons type="search" size="16" color="#98a2b3"></uni-icons>
          <input v-model="equipmentKeyword" class="popup-search-input" :placeholder="$t('device.searchPlaceholder')" confirm-type="search"
            @confirm="loadEquipmentList({ reset: true })" />
        </view>
        <scroll-view scroll-y class="popup-list" lower-threshold="80" @scrolltolower="loadMoreEquipment">
          <view v-if="equipmentLoading && !equipmentList.length" class="popup-empty">{{ $t('device.loading') }}</view>
          <view v-else-if="!equipmentList.length" class="popup-empty">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.ca34b2') }}</view>
          <view v-for="item in equipmentList" :key="item.id" class="popup-row" @tap="selectEquipment(item)">
            <view class="popup-row-main">
              <text class="popup-row-title">【{{ item.code || $t('device.deviceCode') }}】{{ item.name || $t('device.deviceName') }}</text>
              <text v-if="item.area?.name || item.equipmentCategory?.name" class="popup-row-sub">{{ item.area?.name ||
                item.equipmentCategory?.name }}</text>
            </view>
            <uni-icons type="checkbox-filled" size="24" color="#1778FD"></uni-icons>
          </view>
          <view v-if="equipmentLoading && equipmentList.length" class="load-more">{{ $t('device.loading') }}</view>
          <view v-else-if="!equipmentHasMore && equipmentList.length" class="load-more">{{ $t('device.repairNoMore') }}</view>
        </scroll-view>
      </view>
    </u-popup>

    <u-popup :show="showSpecialtyPanel" mode="bottom" round="20" @close="showSpecialtyPanel = false">
      <view class="popup-panel short specialty-panel">
        <view class="popup-header">
          <text class="popup-cancel" @tap="showSpecialtyPanel = false">{{ $t('device.cancel') }}</text>
          <text class="popup-title">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.b90c58') }}</text>
          <text class="popup-action"></text>
        </view>
        <view class="specialty-list">
          <view v-if="!specialties.length" class="popup-empty">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.d8f292') }}</view>
          <view v-for="item in specialties" :key="item.id || item.value" class="popup-row" @tap="selectSpecialty(item)">
            <view class="popup-row-main">
              <text class="popup-row-title">{{ item.name || item.label }}</text>
            </view>
            <uni-icons v-if="selectedSpecialty?.id === (item.id || item.value)" type="checkbox-filled" size="24"
              color="#1778FD"></uni-icons>
          </view>
        </view>
      </view>
    </u-popup>

    <u-popup :show="showTeamPanel" mode="bottom" round="20" @close="showTeamPanel = false">
      <view class="popup-panel short">
        <view class="popup-header">
          <text class="popup-cancel" @tap="showTeamPanel = false">{{ $t('device.cancel') }}</text>
          <text class="popup-title">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.0f2871') }}</text>
          <text class="popup-action"></text>
        </view>
        <scroll-view scroll-y class="popup-list">
          <view v-if="teamLoading" class="popup-empty">{{ $t('device.loading') }}</view>
          <view v-else-if="!teams.length" class="popup-empty">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.d8f292') }}</view>
          <view v-for="item in teams" :key="item.id || item.value" class="popup-row" @tap="selectTeam(item)">
            <view class="popup-row-main">
              <text class="popup-row-title">{{ item.name || item.label }}</text>
              <text v-if="item.areaName || item.code" class="popup-row-sub">
                {{ [item.areaName, item.code].filter(Boolean).join(' · ') }}
              </text>
            </view>
            <uni-icons v-if="selectedTeam?.id === (item.id || item.value)" type="checkbox-filled" size="24"
              color="#1778FD"></uni-icons>
          </view>
        </scroll-view>
      </view>
    </u-popup>

    <u-popup :show="showMaterialPanel" mode="bottom" round="20" @close="showMaterialPanel = false">
      <view class="popup-panel">
        <view class="popup-header">
          <text class="popup-cancel" @tap="showMaterialPanel = false">{{ $t('device.cancel') }}</text>
          <text class="popup-title">{{ $t('device.repairTaskSelectMaterialTitle') }}</text>
          <text class="popup-action" @tap="openCreateMaterial">{{ $t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.cd6d03') }}</text>
        </view>
        <view class="popup-search">
          <uni-icons type="search" size="16" color="#98a2b3"></uni-icons>
          <input v-model="materialKeyword" class="popup-search-input" :placeholder="$t('device.maintenance.maintenanceMaintenanceDispatch.e7b002')" confirm-type="search"
            @confirm="loadMaterialList({ reset: true })" />
        </view>
        <scroll-view scroll-y class="popup-list" lower-threshold="80" @scrolltolower="loadMoreMaterials">
          <view v-if="materialLoading && !materialList.length" class="popup-empty">{{ $t('device.loading') }}</view>
          <view v-else-if="!materialList.length" class="popup-empty">{{ $t('device.repairTaskSelectMaterialEmpty') }}</view>
          <view v-for="item in materialList" :key="item.id" class="popup-row" @tap="selectMaterial(item)">
            <view class="popup-row-main">
              <text class="popup-row-title">{{ item.name }}</text>
              <text v-if="item.code || item.unit?.name" class="popup-row-sub">
                {{ [item.code, item.unit?.name].filter(Boolean).join(' · ') }}
              </text>
            </view>
            <uni-icons type="right" size="16" color="#c6ceda"></uni-icons>
          </view>
          <view v-if="materialLoading && materialList.length" class="load-more">{{ $t('device.loading') }}</view>
          <view v-else-if="!materialHasMore && materialList.length" class="load-more">{{ $t('device.repairNoMore') }}</view>
        </scroll-view>
      </view>
    </u-popup>

    <MaintenanceMaterialCreatePopup v-model:show="showCreateMaterialPopup" :item-local-key="pendingMaterialItemKey"
      @success="handleCreatedMaterialFromPopup" />

    <custom-selector-popup v-model:show="showExecutorPanel" v-model:keyword="executorKeyword" :title="$t('device.maintenance.maintenanceMaintenanceDispatch.382dd4')" searchable
      :search-placeholder="$t('device.maintenance.maintenanceMaintenanceDispatch.f77a6d')" :lower-threshold="80" @search="loadExecutorList({ reset: true })"
      @scrolltolower="loadMoreExecutors">
      <view v-if="executorLoading && !executors.length" class="popup-empty">{{ $t('device.loading') }}</view>
      <view v-else-if="!executors.length" class="popup-empty">{{ $t('device.orgAccountPickerEmpty') }}</view>
      <view v-for="item in executors" :key="item.id" class="selector-row" @tap="toggleExecutor(item)">
        <view class="popup-row-main executor-row-main">
          <text class="popup-row-title">{{ item.name }}</text>
          <text v-if="item.teamName" class="popup-row-sub">{{ item.teamName }}</text>
        </view>
        <view class="selector-check" :class="{ checked: isExecutorChecked(item) }">
          <uni-icons v-if="isExecutorChecked(item)" type="checkmarkempty" size="16" color="#ffffff"></uni-icons>
        </view>
      </view>
      <view v-if="executorLoading && executors.length" class="load-more">{{ $t('device.loading') }}</view>
      <view v-else-if="!executorHasMore && executors.length" class="load-more">{{ $t('device.repairNoMore') }}</view>

      <template #footer>
        <view class="sheet-actions selector-footer-actions">
          <button class="action-btn reset-btn" hover-class="btn-hover" @tap="resetExecutors">{{ $t('device.reset') }}</button>
          <button class="action-btn confirm-btn" hover-class="confirm-hover" @tap="confirmExecutors">{{ $t('device.confirm') }}</button>
        </view>
      </template>
    </custom-selector-popup>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, reactive, ref } from 'vue';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user.js';
import MaintenanceMaterialCreatePopup from './components/maintenance-material-create-popup.vue';
import {
  buildBatchNewMaintItem,
  buildEquipmentMaintItemsQuery,
  buildMaintItemCatalogQuery,
  buildMaintItemDescription,
  buildMaterialsQuery,
  buildSubmitMaintTaskPayload,
  getMaterialLabelFromMaintItem,
  normalizeEquipmentMaintItem,
  normalizeMaterialOption,
  toDayStart,
} from './utils/equipment-maint-item.js';
const { t } = useI18n();

const ITEM_SELECTION_KEY = 'maintenanceDispatchItemSelection';
const ITEM_DRAFT_KEY = 'maintenanceItemDraft';
const CREATED_MATERIAL_KEY = 'maintenanceCreatedMaterial';
const userStore = userInfoStore();

const taskId = ref('');
const selectedEquipment = ref(null);
const selectedSpecialty = ref(null);
const selectedTeam = ref(null);
const selectedExecutors = ref([]);
const pendingExecutors = ref([]);
const selectedItems = ref([]);
const maintItems = ref([]);
const pendingMaintItems = ref([]);
const specialties = ref([]);
const teams = ref([]);
const executors = ref([]);
const showEquipmentPanel = ref(false);
const showSpecialtyPanel = ref(false);
const showTeamPanel = ref(false);
const showExecutorPanel = ref(false);
const showItemSelectorPanel = ref(false);
const showCreatePanel = ref(false);
const maintItemCatalog = ref([]);
const maintItemCatalogLoading = ref(false);
const showTypePicker = ref(false);
const equipmentKeyword = ref('');
const executorKeyword = ref('');
const materialKeyword = ref('');
const materialList = ref([]);
const materialPage = ref(0);
const materialPageSize = ref(20);
const materialHasMore = ref(true);
const materialLoading = ref(false);
const showMaterialPanel = ref(false);
const pendingMaterialItemKey = ref('');
const showCreateMaterialPopup = ref(false);
const executorPage = ref(0);
const executorPageSize = ref(10);
const executorHasMore = ref(true);
const itemKeyword = ref('');
const equipmentList = ref([]);
const equipmentPage = ref(0);
const equipmentPageSize = ref(20);
const equipmentHasMore = ref(true);
const equipmentLoading = ref(false);
const executorLoading = ref(false);
const teamLoading = ref(false);
const itemLoading = ref(false);
const submitting = ref(false);
const creatingItem = ref(false);
const consumedSelectionTime = ref(0);
const consumedMaterialTime = ref(0);
const firstMaintTime = ref(Date.now());

const now = new Date();
const planDate = ref(formatDate(now.getTime()));
const planTime = ref(formatTime(now.getTime()));
const form = reactive({
  remark: '',
});
const createForm = reactive({
  maintItem: null,
  part: '',
  method: '',
  pointCount: '',
  description: '',
});
const MAX_POINT_COUNT = 2147483647;
const majorOptions = [
  { id: 'JIXIE', name: '机械' },
  { id: 'GONGYI', name: '工艺' },
  { id: 'DIANQI', name: '电气' },
  { id: 'QITA', name: '其他' },
];

const equipmentLabel = computed(() => {
  if (!selectedEquipment.value) return t('device.repairTaskEquipmentPlaceholder');
  return `【${selectedEquipment.value.code || t('device.deviceCode')}】${selectedEquipment.value.name || t('device.deviceName')}`;
});
const specialtyLabel = computed(() => selectedSpecialty.value?.name || selectedSpecialty.value?.label || t('device.repairTaskPleaseSelect'));
const teamLabel = computed(() => selectedTeam.value?.name || selectedTeam.value?.label || t('device.repairTaskPleaseSelect'));
const executorLabel = computed(() => {
  if (!selectedExecutors.value.length) return t('device.repairTaskPleaseSelect');
  return selectedExecutors.value.map(item => item.name).join('，');
});
const filteredMaintItems = computed(() => {
  const kw = itemKeyword.value.trim().toLowerCase();
  if (!kw) return maintItems.value;
  return maintItems.value.filter(item =>
    `${item.part || ''} ${item.method || ''} ${item.description || ''} ${item.typeLabel || ''}`.toLowerCase().includes(kw)
  );
});
const currentMaintItemType = computed(() => createForm.maintItem || null);
const firstTimeText = computed(() => `${formatDate(firstMaintTime.value)} ${formatTime(firstMaintTime.value)}:00`);

onLoad(options => {
  taskId.value = options?.id || '';
  initBaseOptions();
});

onShow(() => {
  consumeSelectedItems();
  consumeCreatedMaterial();
});

function readLoginUserInfo() {
  try {
    const raw = uni.getStorageSync('userInfo');
    if (raw) {
      return typeof raw === 'string' ? JSON.parse(raw) : raw;
    }
  } catch (error) {
    console.warn('[保养派工] 读取登录用户信息失败:', error);
  }
  return userStore.userInfo || {};
}

function pickFirst(source, paths) {
  for (const path of paths) {
    const value = path.split('.').reduce((acc, key) => acc?.[key], source);
    if (value !== null && value !== undefined && value !== '') return value;
  }
  return '';
}

function getCurrentOrgId() {
  const info = readLoginUserInfo();
  return (
    pickFirst(info, ['currentOrgId', 'orgId', 'orgUnit.id', 'orgUnit.orgId', 'org.id', 'person.org.id']) ||
    uni.getStorageSync('currentOrgId') ||
    uni.getStorageSync('orgId') ||
    ''
  );
}

function getCurrentOrgUuid() {
  const info = readLoginUserInfo();
  const orgId = getCurrentOrgId();
  const orgUnits = Array.isArray(info.orgUnits) ? info.orgUnits : [];
  const matchedOrg = orgUnits.find(
    item => String(item.id) === String(orgId) || String(item.orgId) === String(orgId)
  );
  // 组织 UUID 优先从登录态读取，与 AccountDTO.orgUuid / OrganizationDTO.uuid 对齐
  return (
    pickFirst(info, [
      'orgUuid',
      'currentOrgUuid',
      'orgUnit.uuid',
      'org.uuid',
      'person.org.uuid',
      'orgUnit.orgUuid',
      'org.orgUuid',
    ]) ||
    matchedOrg?.uuid ||
    ''
  );
}

function formatDate(value) {
  const date = new Date(value);
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatTime(value) {
  const date = new Date(value);
  const pad = num => String(num).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function onPlanDateChange(event) {
  planDate.value = event.detail.value;
}

function onPlanTimeChange(event) {
  planTime.value = event.detail.value;
}

function initBaseOptions() {
  specialties.value = majorOptions;
  teams.value = [];
  executors.value = [];
}

function normalizeOption(item) {
  return {
    ...item,
    id: item.id || item.value || item.code || item.name,
    name: item.name || item.label || item.text || item.code,
  };
}

function normalizeAccount(item) {
  return {
    ...item,
    raw: item,
    id: item.id,
    name: item.personName || item.accountName || item.loginName || '',
    teamName: item.dept?.depName || item.dept?.name || item.org?.orgName || '',
    personUuid: item.personUuid,
  };
}

function buildExecutorListPayload(pageNo) {
  const children = [
    { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
    { property: 'id', value: [], operator: 'IS_NOT_NULL', connect: 'SINGLE', children: null },
  ];
  const kw = executorKeyword.value.trim();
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
      page: pageNo,
      size: executorPageSize.value,
    },
    addition: {
      orgUuid: String(getCurrentOrgUuid() || ''),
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

function openEquipmentPanel() {
  showEquipmentPanel.value = true;
  loadEquipmentList({ reset: true });
}

async function loadEquipmentList({ reset = false } = {}) {
  const orgId = getCurrentOrgId();
  if (!orgId) {
    equipmentList.value = [];
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  if (equipmentLoading.value) return;
  if (reset) {
    equipmentPage.value = 0;
    equipmentHasMore.value = true;
    equipmentList.value = [];
  }
  if (!equipmentHasMore.value && !reset) return;

  equipmentLoading.value = true;
  try {
    const children = [
      { property: 'orgId', value: [orgId], operator: 'EQ', connect: 'SINGLE', children: null },
      { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
    ];
    const kw = equipmentKeyword.value.trim();
    if (kw) {
      children.push({
        property: 'code',
        value: [kw],
        operator: 'LIKE',
        connect: 'OR',
        children: null,
      });
      children.push({
        property: 'name',
        value: [kw],
        operator: 'LIKE',
        connect: 'OR',
        children: null,
      });
    }
    const res = await API.maintenance.getChildEquipmentsOfTreeNode({
      page: {
        orders: [{ property: 'id', direction: 'ASC' }],
        page: equipmentPage.value,
        size: equipmentPageSize.value,
      },
      condition: {
        property: null,
        value: null,
        type: null,
        operator: null,
        connect: 'AND',
        children,
      },
      addition: {
        id: String(orgId || ''),
        type: 'ORG',
      },
    });
    const rows = Array.isArray(res.data) ? res.data : [];
    equipmentList.value = reset ? rows : [...equipmentList.value, ...rows];
    const pageable = res.pageable || {};
    equipmentHasMore.value = pageable.last === undefined ? rows.length >= equipmentPageSize.value : !pageable.last;
    if (equipmentHasMore.value) {
      equipmentPage.value += 1;
    }
  } catch (error) {
    console.error('[保养派工] 加载设备失败:', error);
    if (reset) equipmentList.value = [];
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.e35ea2'), icon: 'none' });
  } finally {
    equipmentLoading.value = false;
  }
}

async function loadMoreEquipment() {
  if (equipmentLoading.value || !equipmentHasMore.value) return;
  await loadEquipmentList();
}

function selectEquipment(item) {
  selectedEquipment.value = item;
  selectedTeam.value = null;
  selectedExecutors.value = [];
  executors.value = [];
  teams.value = [];
  selectedItems.value = [];
  maintItems.value = [];
  showEquipmentPanel.value = false;
}

function scanEquipment() {
  uni.scanCode({
    success: result => {
      equipmentKeyword.value = result.result || '';
      loadEquipmentList({ reset: true });
    },
    fail: () => uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.8425d2'), icon: 'none' }),
  });
}

function openSpecialtyPanel() {
  showSpecialtyPanel.value = true;
}

function openTeamPanel() {
  if (!selectedEquipment.value) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.6a6bef'), icon: 'none' });
    return;
  }
  showTeamPanel.value = true;
  loadAnalysisTeams();
}

async function loadAnalysisTeams() {
  const payload = buildAnalysisTeamPayload();
  const orgId = payload.condition?.children?.find(item => item.property === 'orgId')?.value?.[0];
  if (!orgId) {
    teams.value = [];
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.6a6bef'), icon: 'none' });
    return;
  }

  teamLoading.value = true;
  try {
    const res = await API.maintenance.getAnalysisTeam(payload);
    const rows = Array.isArray(res.data) ? res.data : [];
    teams.value = rows.map(normalizeTeam);
  } catch (error) {
    console.warn('[保养派工] 获取分析班组失败:', error);
    teams.value = [];
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.ed1ce1'), icon: 'none' });
  } finally {
    teamLoading.value = false;
  }
}

function buildAnalysisTeamPayload() {
  const orgId = selectedEquipment.value?.orgId || getCurrentOrgId();
  return {
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: [
        { property: 'orgId', value: [String(orgId || '')], operator: 'EQ', connect: 'SINGLE', children: null },
        { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
      ],
    },
  };
}

function normalizeTeam(item) {
  return {
    ...item,
    id: item.id || item.value || item.code || item.name,
    name: item.name || item.label || item.text || item.code,
    code: item.code || '',
    areaName: item.area?.name || '',
    accounts: Array.isArray(item.accounts) ? item.accounts : [],
    positionsKey: Array.isArray(item.positionsKey) ? item.positionsKey : [],
  };
}

function uniqueExecutors(rows) {
  const map = new Map();
  rows.forEach(item => {
    if (!item?.id || map.has(item.id)) return;
    map.set(item.id, item);
  });
  return Array.from(map.values());
}

async function loadExecutorList({ reset = false } = {}) {
  const orgUuid = getCurrentOrgUuid();
  if (!orgUuid) {
    executors.value = [];
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  if (executorLoading.value) return;
  if (reset) {
    executorPage.value = 0;
    executorHasMore.value = true;
    executors.value = [];
  }
  if (!executorHasMore.value && !reset) return;

  executorLoading.value = true;
  try {
    const res = await API.maintenance.getChildAccountsByMainAccIdOrOrgUuid(
      buildExecutorListPayload(executorPage.value)
    );
    const rows = (Array.isArray(res.data) ? res.data : [])
      .map(normalizeAccount)
      .filter(item => item.id && item.name);
    executors.value = reset ? rows : uniqueExecutors([...executors.value, ...rows]);
    const pageable = res.pageable || {};
    executorHasMore.value = pageable.last === undefined ? rows.length >= executorPageSize.value : !pageable.last;
    if (executorHasMore.value) {
      executorPage.value += 1;
    }
  } catch (error) {
    console.error('[保养派工] 加载执行计划人失败:', error);
    if (reset) executors.value = [];
    uni.showToast({ title: t('device.orgAccountPickerLoadFail'), icon: 'none' });
  } finally {
    executorLoading.value = false;
  }
}

async function loadMoreExecutors() {
  if (executorLoading.value || !executorHasMore.value) return;
  await loadExecutorList();
}

function selectSpecialty(item) {
  selectedSpecialty.value = item;
  showSpecialtyPanel.value = false;
}

function selectTeam(item) {
  selectedTeam.value = item;
  showTeamPanel.value = false;
}

async function openExecutorPanel() {
  if (!selectedEquipment.value) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.6a6bef'), icon: 'none' });
    return;
  }
  pendingExecutors.value = selectedExecutors.value.slice();
  showExecutorPanel.value = true;
  await loadExecutorList({ reset: true });
}

function isExecutorChecked(item) {
  return pendingExecutors.value.some(row => row.id === item.id);
}

function toggleExecutor(item) {
  if (isExecutorChecked(item)) {
    pendingExecutors.value = pendingExecutors.value.filter(row => row.id !== item.id);
  } else {
    pendingExecutors.value = [...pendingExecutors.value, item];
  }
}

function resetExecutors() {
  pendingExecutors.value = [];
}

function confirmExecutors() {
  selectedExecutors.value = pendingExecutors.value.slice();
  showExecutorPanel.value = false;
}

function openItemSelector() {
  if (!selectedEquipment.value) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.6a6bef'), icon: 'none' });
    return;
  }
  pendingMaintItems.value = selectedItems.value.map(cloneMaintItem);
  showItemSelectorPanel.value = true;
  loadMaintItems();
}

async function loadMaintItems() {
  if (!selectedEquipment.value) return;
  const orgId = getCurrentOrgId();
  if (!orgId) {
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  itemLoading.value = true;
  try {
    const res = await API.maintenance.getEquipmentMaintItems(
      buildEquipmentMaintItemsQuery({
        orgId,
        equipmentId: selectedEquipment.value.id,
        major: selectedSpecialty.value?.id || 'JIXIE',
      })
    );
    const rows = Array.isArray(res.data) ? res.data : [];
    const remoteItems = rows.map(normalizeMaintItem);
    const merged = [...remoteItems];
    pendingMaintItems.value.forEach(item => {
      if (!merged.some(row => row.localKey === item.localKey || row.id === item.id)) {
        merged.push(item);
      }
    });
    maintItems.value = merged;
  } catch (error) {
    console.warn('[保养派工] 保养项目加载失败:', error);
    maintItems.value = pendingMaintItems.value.slice();
  } finally {
    itemLoading.value = false;
  }
}

async function loadMaintItemCatalog() {
  const orgId = getCurrentOrgId();
  const major = selectedSpecialty.value?.id || 'JIXIE';
  if (!orgId) {
    maintItemCatalog.value = [];
    return;
  }
  maintItemCatalogLoading.value = true;
  try {
    const res = await API.maintenance.getMaintItemCatalog(buildMaintItemCatalogQuery({ orgId, major }));
    maintItemCatalog.value = Array.isArray(res.data) ? res.data : [];
  } catch (error) {
    console.warn('[保养派工] 保养类型加载失败:', error);
    maintItemCatalog.value = [];
  } finally {
    maintItemCatalogLoading.value = false;
  }
}

function isMaintItemChecked(item) {
  return pendingMaintItems.value.some(row => row.localKey === item.localKey);
}

function toggleMaintItem(item) {
  if (isMaintItemChecked(item)) {
    pendingMaintItems.value = pendingMaintItems.value.filter(row => row.localKey !== item.localKey);
  } else {
    pendingMaintItems.value = [...pendingMaintItems.value, normalizeMaintItem(item)];
  }
}

function resetMaintSelection() {
  pendingMaintItems.value = [];
}

function confirmMaintSelection() {
  selectedItems.value = pendingMaintItems.value.map(cloneMaintItem);
  showItemSelectorPanel.value = false;
}

function openCreatePanel() {
  resetCreateForm();
  showCreatePanel.value = true;
  loadMaintItemCatalog();
}

async function openTypePicker() {
  showTypePicker.value = true;
  if (!maintItemCatalog.value.length) {
    await loadMaintItemCatalog();
  }
}

function consumeSelectedItems() {
  const payload = uni.getStorageSync(ITEM_SELECTION_KEY);
  if (!payload || payload.time === consumedSelectionTime.value) return;
  consumedSelectionTime.value = payload.time;
  selectedItems.value = (payload.items || []).map(normalizeMaintItem);
}

function normalizeMaintItem(item) {
  if (item.maintItem || item.lubriPosition !== undefined || item.raw) {
    return normalizeEquipmentMaintItem(item.raw || item);
  }
  const materialRows = normalizeMaterialRows(item);
  return {
    ...item,
    localKey: item.localKey || item.id || `${item.type || 'item'}-${item.part || item.position}-${Date.now()}`,
    typeLabel: item.typeLabel || item.maintItem?.name || '',
    part: item.part || item.position || '',
    method: item.method || item.maintenanceMethod || '',
    pointCount: item.pointCount || item.maintenancePointCount || 0,
    description: item.description || item.desc || '',
    materialLabel: item.materialLabel || getMaterialLabelFromMaintItem(item.maintItem),
    materialRows,
  };
}

function normalizeMaterialRows(item) {
  const rows = item.materialRows || item.materials || item.maintenanceMaterials || item.eqtMaintItemMaterialList || [];
  if (!Array.isArray(rows) || !rows.length) return [];
  return rows.map(row => {
    if (row.materialId || row.material) {
      return normalizeMaterialOption(row.raw || row.material || row, row);
    }
    return normalizeMaterialOption(null, row);
  });
}

function cloneMaintItem(item) {
  return normalizeMaintItem({
    ...item,
    materialRows: (item.materialRows || []).map(row => ({ ...row })),
  });
}

function buildItemDescription(item) {
  return buildMaintItemDescription(selectedEquipment.value || {}, item);
}

function removeItem(localKey) {
  selectedItems.value = selectedItems.value.filter(item => item.localKey !== localKey);
}

function openMaterialPanel(localKey) {
  pendingMaterialItemKey.value = localKey;
  materialKeyword.value = '';
  showMaterialPanel.value = true;
  loadMaterialList({ reset: true });
}

function openCreateMaterial() {
  if (!pendingMaterialItemKey.value) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.11f4aa'), icon: 'none' });
    return;
  }
  showMaterialPanel.value = false;
  showCreateMaterialPopup.value = true;
}

function consumeCreatedMaterial() {
  const payload = uni.getStorageSync(CREATED_MATERIAL_KEY);
  if (!payload || payload.time === consumedMaterialTime.value) return;
  consumedMaterialTime.value = payload.time;
  uni.removeStorageSync(CREATED_MATERIAL_KEY);

  const itemKey = payload.itemLocalKey || pendingMaterialItemKey.value;
  const item = selectedItems.value.find(row => row.localKey === itemKey);
  if (!item || !payload.material) return;

  const normalized = normalizeMaterialOption(payload.material);
  const isDuplicate = item.materialRows.some(
    row => String(row.materialId) === String(normalized.materialId)
  );
  if (isDuplicate) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.b5e69c'), icon: 'none' });
    return;
  }

  item.materialRows.push(normalized);
  uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.854f91'), icon: 'success' });
}

function handleCreatedMaterialFromPopup(payload) {
  if (!payload || !payload.material) return;
  const itemKey = payload.itemLocalKey || pendingMaterialItemKey.value;
  const item = selectedItems.value.find(row => row.localKey === itemKey);
  if (!item) return;

  const normalized = normalizeMaterialOption(payload.material);
  const isDuplicate = item.materialRows.some(row => String(row.materialId) === String(normalized.materialId));
  if (isDuplicate) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.b5e69c'), icon: 'none' });
    return;
  }

  item.materialRows.push(normalized);
  uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.854f91'), icon: 'success' });
}

async function loadMaterialList({ reset = false } = {}) {
  const orgId = getCurrentOrgId();
  if (!orgId) {
    materialList.value = [];
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  if (materialLoading.value) return;
  if (reset) {
    materialPage.value = 0;
    materialHasMore.value = true;
    materialList.value = [];
  }
  if (!materialHasMore.value && !reset) return;

  materialLoading.value = true;
  try {
    const res = await API.maintenance.getMaterials(
      buildMaterialsQuery({
        orgId,
        keyword: materialKeyword.value,
        page: materialPage.value,
        size: materialPageSize.value,
      })
    );
    const rows = Array.isArray(res.data) ? res.data : [];
    materialList.value = reset ? rows : [...materialList.value, ...rows];
    const pageable = res.pageable || {};
    materialHasMore.value = pageable.last === undefined ? rows.length >= materialPageSize.value : !pageable.last;
    if (materialHasMore.value) {
      materialPage.value += 1;
    }
  } catch (error) {
    console.error('[保养派工] 加载物料失败:', error);
    if (reset) materialList.value = [];
    uni.showToast({ title: t('device.repairTaskSelectMaterialLoadFail'), icon: 'none' });
  } finally {
    materialLoading.value = false;
  }
}

async function loadMoreMaterials() {
  if (materialLoading.value || !materialHasMore.value) return;
  await loadMaterialList();
}

function selectMaterial(material) {
  const item = selectedItems.value.find(row => row.localKey === pendingMaterialItemKey.value);
  if (!item) return;

  const normalized = normalizeMaterialOption(material);
  const isDuplicate = item.materialRows.some(row => String(row.materialId) === String(normalized.materialId));
  if (isDuplicate) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.b5e69c'), icon: 'none' });
    return;
  }

  item.materialRows.push(normalized);
  showMaterialPanel.value = false;
  pendingMaterialItemKey.value = '';
}

function removeMaterial(localKey, materialIndex) {
  const item = selectedItems.value.find(row => row.localKey === localKey);
  if (!item) return;
  item.materialRows.splice(materialIndex, 1);
}

function selectCreateMaintItem(maintItem) {
  createForm.maintItem = maintItem;
  showTypePicker.value = false;
  syncCreateDescription();
}

function syncCreateDescription() {
  const equipmentCode = selectedEquipment.value?.code || '';
  const equipmentName = selectedEquipment.value?.name || '';
  const typeName = createForm.maintItem?.name || '';
  createForm.description = equipmentCode
    ? `[${equipmentCode}]${equipmentName}${createForm.part || ''}${typeName}`
    : `${equipmentName}${createForm.part || ''}${typeName}`;
}

function resetCreateForm() {
  firstMaintTime.value = Date.now();
  createForm.maintItem = null;
  createForm.part = '';
  createForm.method = '';
  createForm.pointCount = '';
  createForm.description = '';
}

function handleCreatePointCountInput(e) {
  const value = e?.detail?.value ?? '';
  const raw = String(value);
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) {
    createForm.pointCount = '';
    return;
  }
  // 10 位以内即可覆盖 int32 最大值（2147483647）
  const trimmed = digits.length > 10 ? digits.slice(0, 10) : digits;
  const num = Number(trimmed);
  if (Number.isNaN(num)) {
    createForm.pointCount = '';
    return;
  }
  if (num > MAX_POINT_COUNT) {
    createForm.pointCount = String(MAX_POINT_COUNT);
    return;
  }
  createForm.pointCount = trimmed;
}

function validateCreateForm() {
  if (!createForm.maintItem) return t('device.maintenance.maintenanceMaintenanceDispatch.777bb1');
  if (!createForm.description.trim()) return t('device.maintenance.maintenanceMaintenanceDispatch.28ea5e');
  if (createForm.pointCount !== '' && createForm.pointCount !== null && createForm.pointCount !== undefined) {
    const raw = String(createForm.pointCount).trim();
    if (raw && !/^\d+$/.test(raw)) return t('device.maintenance.maintenanceMaintenanceDispatch.307115');
    const num = raw ? Number(raw) : null;
    if (num !== null && (!Number.isSafeInteger(num) || num < 0)) return t('device.maintenance.maintenanceMaintenanceDispatch.307115');
    if (num !== null && num > MAX_POINT_COUNT) return `保养点数最大为${MAX_POINT_COUNT}`;
  }
  return '';
}

async function handleCreateItem() {
  const message = validateCreateForm();
  if (message) {
    uni.showToast({ title: message, icon: 'none' });
    return;
  }

  const orgId = getCurrentOrgId();
  const equipmentId = selectedEquipment.value?.id;
  if (!equipmentId || !orgId) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.e70cbe'), icon: 'none' });
    return;
  }

  const part = createForm.part.trim();
  const isDuplicate = maintItems.value.some(
    item => String(item.maintItem?.id) === String(createForm.maintItem.id) && item.part === part
  );
  if (isDuplicate) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.128297'), icon: 'none' });
    return;
  }

  creatingItem.value = true;
  try {
    const existingRes = await API.maintenance.getEquipmentMaintItems(
      buildEquipmentMaintItemsQuery({ orgId, equipmentId })
    );
    const existingRows = Array.isArray(existingRes.data) ? existingRes.data : [];
    const maxSort = existingRows.reduce((max, row) => Math.max(max, Number(row.sortOrder) || 0), 0);
    const newItem = buildBatchNewMaintItem({
      maintItem: createForm.maintItem,
      equipment: selectedEquipment.value,
      orgId,
      part,
      method: createForm.method.trim(),
      pointCount: createForm.pointCount,
      description: createForm.description.trim(),
      firstMaintDate: toDayStart(firstMaintTime.value),
      sortOrder: maxSort + 1,
    });

    await API.maintenance.batchUpdateEquipmentMaintItems(equipmentId, [...existingRows, newItem]);
    await loadMaintItems();

    const created = maintItems.value.find(
      item => String(item.maintItem?.id) === String(createForm.maintItem.id) && item.part === part
    );
    if (created) {
      appendCreatedItem(created);
    } else {
      appendCreatedItem(
        normalizeMaintItem({
          ...newItem,
          maintItem: createForm.maintItem,
          lubriPosition: part,
          lubriType: createForm.method.trim(),
          lubriPoint: createForm.pointCount,
          remark: createForm.description.trim(),
        })
      );
    }
    uni.showToast({ title: t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.026178'), icon: 'success' });
  } catch (error) {
    console.error('[新增保养项目] 保存失败:', error);
    uni.showToast({ title: t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.49c251'), icon: 'none' });
  } finally {
    creatingItem.value = false;
  }
}

function appendCreatedItem(item) {
  const normalized = normalizeMaintItem(item);
  maintItems.value = [normalized, ...maintItems.value.filter(row => row.localKey !== normalized.localKey)];
  pendingMaintItems.value = [normalized, ...pendingMaintItems.value.filter(row => row.localKey !== normalized.localKey)];
  showCreatePanel.value = false;
}

function validateForm() {
  if (!selectedEquipment.value) return t('device.repairTaskValidateEquipment');
  if (!selectedExecutors.value.length) return t('device.maintenance.maintenanceMaintenanceDispatch.4086b8');
  if (!planDate.value || !planTime.value) return t('device.maintenance.maintenanceMaintenanceDispatch.b18f02');
  if (!selectedItems.value.length) return t('device.maintenance.maintenanceMaintenanceDispatch.5b6dde');
  return '';
}

function buildSubmitPayload() {
  const orgId = getCurrentOrgId();
  const scheduleStartDate = new Date(`${planDate.value} ${planTime.value}:00`).getTime();
  return buildSubmitMaintTaskPayload({
    orgId,
    equipment: selectedEquipment.value,
    major: selectedSpecialty.value?.id || selectedEquipment.value?.major || 'JIXIE',
    team: selectedTeam.value || null,
    accountList: selectedExecutors.value.map(item => item.raw || item),
    scheduleStartDate,
    taskItems: selectedItems.value,
  });
}

async function handleDispatch() {
  const message = validateForm();
  if (message) {
    uni.showToast({ title: message, icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    await API.maintenance.submitMaintTask(buildSubmitPayload());
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.41c913'), icon: 'success' });
    setTimeout(() => {
      uni.navigateBack();
    }, 500);
  } catch (error) {
    console.error('[保养派工] 派工失败:', error);
    uni.showToast({ title: error?.message || error?.msg || t('device.maintenance.maintenanceMaintenanceDispatch.b7703f'), icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function goBack() {
  uni.navigateBack();
}
</script>

<style lang="scss" scoped>
@import "@/style/form-layout.scss";
.dispatch-page {
  min-height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.page-scroll {
  flex: 1;
  min-height: 0;
}

.form-panel,
.item-panel {
  margin-top: 24rpx;
  background: #ffffff;
}

.form-row {
  @include app-form-row(100rpx, 0 24rpx, #eeeeee);
}

.form-row:last-child {
  border-bottom: 0;
}

.form-label {
  @include app-form-label(216rpx, #666666, 28rpx);
}

.required::before {
  @include form-required-mark;
}

.form-value-wrap {
  @include app-form-value-wrap;
}

.form-value {
  @include app-form-value(#333333);
}

.multi-value {
  white-space: normal;
  line-height: 1.4;
}

.placeholder {
  color: #999999;
}

.scan-corners {
  position: relative;
  width: 34rpx;
  height: 34rpx;
  flex-shrink: 0;
}

.scan-corners::before,
.scan-corners::after {
  content: '';
  position: absolute;
  inset: 0;
  border: 4rpx solid #1778fd;
}

.scan-corners::before {
  clip-path: polygon(0 0, 42% 0, 42% 14%, 14% 14%, 14% 42%, 0 42%, 0 0, 58% 0, 100% 0, 100% 42%, 86% 42%, 86% 14%, 58% 14%);
}

.scan-corners::after {
  clip-path: polygon(0 58%, 14% 58%, 14% 86%, 42% 86%, 42% 100%, 0 100%, 0 58%, 58% 86%, 86% 86%, 86% 58%, 100% 58%, 100% 100%, 58% 100%);
}

.date-row {
  align-items: center;
}

.date-controls {
  display: flex;
  justify-content: flex-end;
  gap: 8rpx;
}

.date-control {
  height: 100rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #333333;
  font-size: 27rpx;
}

.desc-section {
  padding: 24rpx 24rpx 28rpx;
}

.desc-title,
.panel-title {
  color: #333333;
  font-size: 28rpx;
  font-weight: 500;
}

.desc-input-wrap {
  position: relative;
  margin-top: 14rpx;
}

.desc-textarea {
  width: 100%;
  height: 132rpx;
  color: #333333;
  font-size: 27rpx;
  line-height: 1.5;
}

.desc-placeholder,
.word-count {
  color: #999999;
}

.panel-header {
  height: 82rpx;
  padding: 0 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f3f5fa;
}

.panel-title-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.panel-count {
  color: #999999;
  font-size: 24rpx;
}

.add-item-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 58rpx;
  padding: 0 20rpx;
  border-radius: 6rpx;
  color: #1778fd;
  font-size: 26rpx;
}

.add-item-btn.primary {
  color: #ffffff;
  background: #1778fd;
}

.empty-items {
  padding: 46rpx 24rpx;
  text-align: center;
  color: #a6b0c0;
  font-size: 26rpx;
}

.item-list {
  display: flex;
  padding: 24rpx;
  flex-direction: column;
  align-items: flex-start;
  gap: 11px;
  align-self: stretch;
  background: #FFF;
}

.maint-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  align-self: stretch;
  background: #fff;
}

.maint-item:last-child {
  border-bottom: 0;
}

.maint-item__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  // gap: 20rpx;
  // margin-bottom: 24rpx;
}

.maint-item__title-wrap {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 10rpx;
}

.dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: #1778fd;
  flex-shrink: 0;
}

.maint-item__title {
  color: #2f2f2f;
  font-size: 14px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: "PingFang SC";
}

.material-row {
  min-height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 24rpx;
  width: 100%;
  box-sizing: border-box;
}

.material-name {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.material-close {
  width: 36rpx;
  height: 36rpx;
  flex-shrink: 0;
}

.material-label {
  min-width: 0;
  flex: 1;
  color: #333333;
  font-size: 28rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.9;
}

.material-input {
  min-width: 0;
  flex: 1;
  color: #333333;
  font-size: 28rpx;
}

.material-amount-wrap {
  flex: 0 0 180rpx;
  width: 180rpx;
  display: flex;
  justify-content: flex-end;
  min-width: 0;
}

.material-amount {
  width: 100%;
  text-align: right;
}

.add-material {
  margin-top: 12rpx;
  color: #1778fd;
  font-size: 26rpx;
}

.safe-bottom {
  height: 132rpx;
}

.bottom-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 30rpx 24rpx calc(30rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.action-btn {
  height: 82rpx;
  border-radius: 8rpx;
  font-size: 30rpx;
  border: 0;
}

.reset-btn {
  color: #333333;
  background: #ffffff;
  border: 1rpx solid #dddddd;
}

.confirm-btn {
  color: #ffffff;
  background: #1778fd;
}

.disabled {
  opacity: 0.6;
}

.popup-panel {
  height: 76vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
}

.popup-panel.short {
  height: 34vh;
}

.popup-panel.short.specialty-panel {
  height: auto;
  max-height: 34vh;
}

.specialty-list {
  padding-bottom: env(safe-area-inset-bottom);
}

.popup-header {
  height: 92rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #eeeeee;
}

.popup-title {
  color: #111111;
  font-size: 32rpx;
  font-weight: 600;
}

.popup-cancel,
.popup-action {
  min-width: 90rpx;
  color: #1778fd;
  font-size: 27rpx;
}

.popup-action {
  text-align: right;
}

.popup-search {
  margin: 18rpx 24rpx;
  height: 68rpx;
  padding: 0 18rpx;
  border-radius: 8rpx;
  background: #f4f5f8;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.popup-search-input {
  flex: 1;
  min-width: 0;
  color: #1f2a3d;
  font-size: 26rpx;
}

.popup-list {
  flex: 1;
  min-height: 0;
}

.popup-empty {
  padding: 100rpx 0;
  text-align: center;
  color: #98a2b3;
  font-size: 26rpx;
}

.load-more {
  padding: 24rpx 0 32rpx;
  text-align: center;
  color: #98a2b3;
  font-size: 24rpx;
}

.popup-row {
  padding: 24rpx 28rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
  border-bottom: 1rpx solid #eef2f7;
}

.popup-row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.popup-row-title {
  color: #333333;
  font-size: 28rpx;
}

.popup-row-sub {
  color: #7b8798;
  font-size: 24rpx;
}

.executor-row-main {
  padding: 2rpx 0;
}

.sheet-panel {
  background: #ffffff;
  display: flex;
  flex-direction: column;
  padding-bottom: env(safe-area-inset-bottom);
}

.create-sheet {
  height: 70vh;
}

.sheet-header {
  height: 88rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sheet-title {
  color: #111111;
  font-size: 32rpx;
  font-weight: 600;
}

.sheet-spacer {
  width: 48rpx;
  height: 48rpx;
}

.selector-back {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.inline-add {
  color: #1778fd;
  font-size: 28rpx;
  white-space: nowrap;
  line-height: 72rpx;
}

.selector-list {
  flex: 1;
  min-height: 0;
}

.selector-row {
  min-height: 68rpx;
  padding: 16rpx 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.selector-row:last-child {
  margin-bottom: 30rpx;
}

.selector-name {
  min-width: 0;
  flex: 1;
  color: #333333;
  font-size: 28rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selector-check {
  width: 32rpx;
  height: 32rpx;
  border: 2rpx solid #d8d8d8;
  border-radius: 6rpx;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.selector-check.checked {
  border-color: #1778fd;
  background: #1778fd;
}

.sheet-actions {
  padding: 20rpx 24rpx 22rpx;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  background: #ffffff;
}

.selector-footer-actions {
  width: 100%;
  padding: 8rpx 0 0;
  box-sizing: border-box;
}

.selector-footer-actions .action-btn {
  width: 100%;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sheet-form {
  margin-top: 0;
}

.create-selector-form {
  margin: 0;
}

.create-selector-form .form-row {
  padding: 0;
}

.create-selector-form .desc-section {
  padding: 24rpx 0 0;
}

.form-input {
  min-width: 0;
  flex: 1;
  color: #333333;
  font-size: 28rpx;
  text-align: right;
}

.readonly-value {
  color: #333333;
  font-size: 28rpx;
}

.create-desc {
  min-height: 210rpx;
}

.type-panel {
  background: #ffffff;
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
