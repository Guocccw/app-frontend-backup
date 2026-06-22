<template>
  <u-popup :show="show" mode="bottom" round="12" @close="handleClose">
    <view class="sheet-panel create-sheet" @tap.stop>
      <view class="sheet-header">
        <uni-icons type="left" size="22" color="#111111" @tap="handleClose"></uni-icons>
        <text class="sheet-title">{{ $t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.cd6d03') }}</text>
        <uni-icons type="closeempty" size="24" color="#111111" @tap="handleClose"></uni-icons>
      </view>

      <scroll-view scroll-y class="create-scroll">
        <view class="form-panel sheet-form">
          <view class="form-row input-row">
            <text class="form-label required">{{ $t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.61a225') }}</text>
            <input v-model="form.code" class="form-input" :disabled="!codeEditable"
              :placeholder="codeEditable ? $t('device.maintenance.inputMaterialCode') : $t('device.maintenance.autoGenerate')" />
          </view>

          <view class="form-row input-row">
            <text class="form-label required">{{ $t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.4d80da') }}</text>
            <input v-model="form.name" class="form-input" :placeholder="$t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.14b8c1')" />
          </view>

          <view class="form-row input-row">
            <text class="form-label">{{ $t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.bf918a') }}</text>
            <input v-model="form.spec" class="form-input" :placeholder="$t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.a515ee')" />
          </view>

          <view class="form-row input-row">
            <text class="form-label">{{ $t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.f54ac2') }}</text>
            <input v-model="form.price" class="form-input" type="digit" :placeholder="$t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.4c0cee')" />
          </view>

          <view class="form-row selectable" @tap="openCategoryPicker">
            <text class="form-label required">{{ $t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.d42bd0') }}</text>
            <view class="form-value-wrap">
              <text class="form-value" :class="{ placeholder: !form.materialCategory }">
                {{ form.materialCategory?.name || $t('device.repairTaskPleaseSelect') }}
              </text>
              <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
            </view>
          </view>

          <view class="form-row selectable" @tap="openUnitPicker">
            <text class="form-label required">{{ $t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.6fcdc2') }}</text>
            <view class="form-value-wrap">
              <text class="form-value" :class="{ placeholder: !form.unit }">
                {{ form.unit?.name || $t('device.repairTaskPleaseSelect') }}
              </text>
              <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
            </view>
          </view>
        </view>
      </scroll-view>

      <view class="sheet-actions">
        <button class="action-btn reset-btn" hover-class="btn-hover" :disabled="submitting" @tap="handleClose">
          {{ $t('device.cancel') }}
        </button>
        <button class="action-btn confirm-btn" hover-class="confirm-hover" :loading="submitting"
          :disabled="submitting || initLoading" @tap="handleSave">
          {{ $t('device.repairTaskSave') }}
        </button>
      </view>
    </view>
  </u-popup>

  <custom-bottom-popup :show="showCategoryPicker" :title="$t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.d42bd0')" :round="20" :show-close="false" header-border
    max-height="68vh" body-padding="0" @close="showCategoryPicker = false">
    <template #header-left>
      <text class="picker-action" @tap="showCategoryPicker = false">{{ $t('device.cancel') }}</text>
    </template>
    <view v-if="categoryLoading" class="picker-empty">{{ $t('device.loading') }}</view>
    <view v-else-if="!categories.length" class="picker-empty">{{ $t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.9d8067') }}</view>
    <scroll-view v-else scroll-y class="picker-list">
      <view v-for="item in categories" :key="item.id" class="picker-row" @tap="selectCategory(item)">
        <view>
          <text class="picker-name">{{ item.name }}</text>
          <text v-if="item.code" class="picker-sub">{{ item.code }}</text>
        </view>
        <uni-icons v-if="form.materialCategory?.id === item.id" type="checkbox-filled" size="18" color="#1778FD" />
      </view>
    </scroll-view>
  </custom-bottom-popup>

  <custom-bottom-popup :show="showUnitPicker" :title="$t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.6fcdc2')" :round="20" :show-close="false" header-border max-height="68vh"
    body-padding="0" @close="showUnitPicker = false">
    <template #header-left>
      <text class="picker-action" @tap="showUnitPicker = false">{{ $t('device.cancel') }}</text>
    </template>
    <view class="picker-search">
      <uni-icons type="search" size="16" color="#98a2b3"></uni-icons>
      <input v-model="unitKeyword" class="picker-search-input" :placeholder="$t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.8bbdd2')" />
    </view>
    <view v-if="unitLoading && !units.length" class="picker-empty">{{ $t('device.loading') }}</view>
    <view v-else-if="!filteredUnits.length" class="picker-empty">{{ $t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.a0c7c8') }}</view>
    <scroll-view v-else scroll-y class="picker-list" lower-threshold="80" @scrolltolower="loadMoreUnits">
      <view v-for="item in filteredUnits" :key="item.id" class="picker-row" @tap="selectUnit(item)">
        <view>
          <text class="picker-name">{{ item.name }}</text>
          <text v-if="item.code && item.code !== item.name" class="picker-sub">{{ item.code }}</text>
        </view>
        <uni-icons v-if="form.unit?.id === item.id" type="checkbox-filled" size="18" color="#1778FD" />
      </view>
      <view v-if="unitLoading && units.length" class="picker-load-more">{{ $t('device.loading') }}</view>
      <view v-else-if="!unitHasMore && units.length" class="picker-load-more">{{ $t('device.repairNoMore') }}</view>
    </scroll-view>
  </custom-bottom-popup>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, reactive, ref, watch } from 'vue';
import { API } from '@/api/index.js';
import {
  buildCreateMaterialPayload,
  buildMaterialCategoriesQuery,
  buildMaterialDocNoPayload,
  buildMaterialSequenceRulesQuery,
  buildUnitsQuery,
  resolveMaterialCodeConfig,
} from '../utils/material-form.js';
import { getCurrentOrgId } from '../utils/equipment-maint-item.js';
const { t } = useI18n();

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  itemLocalKey: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update:show', 'close', 'success']);

const initLoading = ref(false);
const submitting = ref(false);
const codeEditable = ref(true);

const form = reactive({
  code: '',
  name: '',
  spec: '',
  price: '',
  materialCategory: null,
  unit: null,
});

const showCategoryPicker = ref(false);
const categoryLoading = ref(false);
const categories = ref([]);

const showUnitPicker = ref(false);
const unitKeyword = ref('');
const unitLoading = ref(false);
const units = ref([]);
const unitPage = ref(0);
const unitPageSize = ref(50);
const unitHasMore = ref(true);

const filteredUnits = computed(() => {
  const kw = unitKeyword.value.trim().toLowerCase();
  if (!kw) return units.value;
  return units.value.filter(item => `${item.name || ''} ${item.code || ''}`.toLowerCase().includes(kw));
});

watch(
  () => props.show,
  value => {
    if (!value) return;
    initWhenOpen();
  }
);

async function initWhenOpen() {
  resetForm();
  await initFormMeta();
}

function resetForm() {
  form.code = '';
  form.name = '';
  form.spec = '';
  form.price = '';
  form.materialCategory = null;
  form.unit = null;
  unitKeyword.value = '';
  categories.value = [];
  units.value = [];
  unitPage.value = 0;
  unitHasMore.value = true;
}

async function initFormMeta() {
  const orgId = getCurrentOrgId();
  if (!orgId) {
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }

  initLoading.value = true;
  try {
    const ruleRes = await API.maintenance.getMaterialSequenceRules(buildMaterialSequenceRulesQuery(orgId));
    const rule = Array.isArray(ruleRes.data) ? ruleRes.data[0] : null;
    const codeConfig = resolveMaterialCodeConfig(rule);
    codeEditable.value = codeConfig.codeEditable;

    if (codeConfig.shouldFetchDocNo) {
      const docRes = await API.maintenance.getMaterialDocNo(buildMaterialDocNoPayload(orgId));
      form.code = docRes.data || '';
    }
  } catch (error) {
    console.warn('[新增物料弹框] 编号规则或自动编号加载失败:', error);
    codeEditable.value = true;
  } finally {
    initLoading.value = false;
  }
}

async function loadCategories() {
  const orgId = getCurrentOrgId();
  if (!orgId) return;
  categoryLoading.value = true;
  try {
    const res = await API.maintenance.getMaterialCategories(buildMaterialCategoriesQuery(orgId));
    categories.value = Array.isArray(res.data) ? res.data : [];
  } catch (error) {
    console.warn('[新增物料弹框] 料件类别加载失败:', error);
    categories.value = [];
    uni.showToast({ title: t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.9d0116'), icon: 'none' });
  } finally {
    categoryLoading.value = false;
  }
}

async function loadUnits({ reset = false } = {}) {
  if (unitLoading.value) return;
  if (reset) {
    unitPage.value = 0;
    unitHasMore.value = true;
    units.value = [];
  }
  if (!unitHasMore.value && !reset) return;

  unitLoading.value = true;
  try {
    const res = await API.maintenance.getUnits(buildUnitsQuery({ page: unitPage.value, size: unitPageSize.value }));
    const rows = Array.isArray(res.data) ? res.data : [];
    units.value = reset ? rows : [...units.value, ...rows];
    const pageable = res.pageable || {};
    unitHasMore.value = pageable.last === undefined ? rows.length >= unitPageSize.value : !pageable.last;
    if (unitHasMore.value) {
      unitPage.value += 1;
    }
  } catch (error) {
    console.warn('[新增物料弹框] 单位加载失败:', error);
    if (reset) units.value = [];
    uni.showToast({ title: t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.4737f5'), icon: 'none' });
  } finally {
    unitLoading.value = false;
  }
}

async function loadMoreUnits() {
  if (unitKeyword.value.trim()) return;
  await loadUnits();
}

async function openCategoryPicker() {
  showCategoryPicker.value = true;
  if (!categories.value.length) {
    await loadCategories();
  }
}

async function openUnitPicker() {
  showUnitPicker.value = true;
  unitKeyword.value = '';
  if (!units.value.length) {
    await loadUnits({ reset: true });
  }
}

function selectCategory(item) {
  form.materialCategory = item;
  showCategoryPicker.value = false;
}

function selectUnit(item) {
  form.unit = item;
  showUnitPicker.value = false;
}

function validateForm() {
  if (!form.code.trim()) return t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.635da7');
  if (!form.name.trim()) return t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.14b8c1');
  if (!form.materialCategory) return t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.47cb7c');
  if (!form.unit) return t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.e407c3');
  return '';
}

async function handleSave() {
  const message = validateForm();
  if (message) {
    uni.showToast({ title: message, icon: 'none' });
    return;
  }

  const orgId = getCurrentOrgId();
  if (!orgId) {
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }

  submitting.value = true;
  try {
    const payload = buildCreateMaterialPayload({
      orgId,
      code: form.code,
      name: form.name,
      spec: form.spec,
      price: form.price,
      materialCategory: form.materialCategory,
      unit: form.unit,
    });
    const res = await API.maintenance.createMaterial(payload);
    const material = res.data || payload;

    emit('success', {
      material,
      itemLocalKey: props.itemLocalKey,
      time: Date.now(),
    });

    uni.showToast({ title: t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.026178'), icon: 'success' });
    emit('update:show', false);
    emit('close');
  } catch (error) {
    console.error('[新增物料弹框] 保存失败:', error);
    uni.showToast({ title: error?.errors?.[0]?.errmsg || t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.49c251'), icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function handleClose() {
  if (submitting.value) return;
  emit('update:show', false);
  emit('close');
}
</script>

<style lang="scss" scoped>
@import "@/style/form-layout.scss";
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

.create-scroll {
  flex: 1;
  min-height: 0;
}

.form-panel {
  margin: 20rpx 24rpx 0;
  background: #ffffff;
  border-radius: 8rpx;
  border: 1rpx solid #e8eef7;
}

.sheet-form {
  margin-top: 0;
}

.form-row {
  @include app-form-row;
}

.form-row:last-child {
  border-bottom: 0;
}

.form-label {
  @include app-form-label;
}

.required::before {
  @include form-required-mark;
}

.form-value-wrap {
  @include app-form-value-wrap;
}

.form-value {
  @include app-form-value;
}

.form-value.placeholder {
  color: #a6b0c0;
}

.form-input {
  min-width: 0;
  flex: 1;
  color: #333333;
  font-size: 28rpx;
  text-align: right;
}

.sheet-actions {
  padding: 20rpx 24rpx 22rpx;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  background: #ffffff;
}

.action-btn {
  width: 100%;
  margin: 0;
  height: 82rpx;
  border-radius: 8rpx;
  font-size: 30rpx;
  border: 0;
  display: flex;
  align-items: center;
  justify-content: center;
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

.picker-action {
  min-width: 90rpx;
  color: #1778fd;
  font-size: 27rpx;
}

.picker-search {
  margin: 18rpx 24rpx;
  height: 68rpx;
  padding: 0 18rpx;
  border-radius: 8rpx;
  background: #f4f5f8;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.picker-search-input {
  flex: 1;
  min-width: 0;
  color: #1f2a3d;
  font-size: 26rpx;
}

.picker-list {
  flex: 1;
  min-height: 0;
}

.picker-row {
  min-height: 100rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #eef2f7;
}

.picker-name {
  display: block;
  color: #253044;
  font-size: 28rpx;
}

.picker-sub {
  display: block;
  margin-top: 6rpx;
  color: #7b8798;
  font-size: 24rpx;
}

.picker-empty,
.picker-load-more {
  padding: 40rpx 0;
  text-align: center;
  color: #98a2b3;
  font-size: 27rpx;
}
</style>
