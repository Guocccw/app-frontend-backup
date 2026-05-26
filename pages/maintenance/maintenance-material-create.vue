<template>
  <view class="create-page">
    <custom-nav-bar title="新增物料" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="page-scroll">
      <view class="form-panel">
        <view class="form-row input-row">
          <text class="form-label required">料件编号</text>
          <input
            v-model="form.code"
            class="form-input"
            :disabled="!codeEditable"
            :placeholder="codeEditable ? '请输入料件编号' : '自动生成'"
          />
        </view>

        <view class="form-row input-row">
          <text class="form-label required">料件名称</text>
          <input v-model="form.name" class="form-input" placeholder="请输入料件名称" />
        </view>

        <view class="form-row input-row">
          <text class="form-label">规格</text>
          <input v-model="form.spec" class="form-input" placeholder="请输入规格" />
        </view>

        <view class="form-row input-row">
          <text class="form-label">单价</text>
          <input v-model="form.price" class="form-input" type="digit" placeholder="请输入单价" />
        </view>

        <view class="form-row selectable" @tap="openCategoryPicker">
          <text class="form-label required">料件类别</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !form.materialCategory }">
              {{ form.materialCategory?.name || '请选择' }}
            </text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openUnitPicker">
          <text class="form-label required">单位</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !form.unit }">
              {{ form.unit?.name || '请选择' }}
            </text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="bottom-actions">
      <button class="action-btn cancel-btn" hover-class="btn-hover" @tap="goBack">取消</button>
      <button
        class="action-btn confirm-btn"
        hover-class="confirm-hover"
        :loading="submitting"
        :disabled="submitting || initLoading"
        @tap="handleSave"
      >
        保存
      </button>
    </view>

    <u-popup :show="showCategoryPicker" mode="bottom" round="20" @close="showCategoryPicker = false">
      <view class="picker-panel">
        <view class="picker-header">
          <text class="picker-action" @tap="showCategoryPicker = false">取消</text>
          <text class="picker-title">料件类别</text>
          <text class="picker-action"></text>
        </view>
        <view v-if="categoryLoading" class="picker-empty">加载中...</view>
        <view v-else-if="!categories.length" class="picker-empty">暂无料件类别</view>
        <scroll-view v-else scroll-y class="picker-list">
          <view
            v-for="item in categories"
            :key="item.id"
            class="picker-row"
            @tap="selectCategory(item)"
          >
            <view>
              <text class="picker-name">{{ item.name }}</text>
              <text v-if="item.code" class="picker-sub">{{ item.code }}</text>
            </view>
            <uni-icons
              v-if="form.materialCategory?.id === item.id"
              type="checkbox-filled"
              size="18"
              color="#1778FD"
            ></uni-icons>
          </view>
        </scroll-view>
      </view>
    </u-popup>

    <u-popup :show="showUnitPicker" mode="bottom" round="20" @close="showUnitPicker = false">
      <view class="picker-panel">
        <view class="picker-header">
          <text class="picker-action" @tap="showUnitPicker = false">取消</text>
          <text class="picker-title">单位</text>
          <text class="picker-action"></text>
        </view>
        <view class="picker-search">
          <uni-icons type="search" size="16" color="#98a2b3"></uni-icons>
          <input v-model="unitKeyword" class="picker-search-input" placeholder="搜索单位名称" />
        </view>
        <view v-if="unitLoading && !units.length" class="picker-empty">加载中...</view>
        <view v-else-if="!filteredUnits.length" class="picker-empty">暂无单位</view>
        <scroll-view v-else scroll-y class="picker-list" lower-threshold="80" @scrolltolower="loadMoreUnits">
          <view v-for="item in filteredUnits" :key="item.id" class="picker-row" @tap="selectUnit(item)">
            <view>
              <text class="picker-name">{{ item.name }}</text>
              <text v-if="item.code && item.code !== item.name" class="picker-sub">{{ item.code }}</text>
            </view>
            <uni-icons
              v-if="form.unit?.id === item.id"
              type="checkbox-filled"
              size="18"
              color="#1778FD"
            ></uni-icons>
          </view>
          <view v-if="unitLoading && units.length" class="picker-load-more">加载中...</view>
          <view v-else-if="!unitHasMore && units.length" class="picker-load-more">没有更多了</view>
        </scroll-view>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { API } from '@/api/index.js';
import {
  buildCreateMaterialPayload,
  buildMaterialCategoriesQuery,
  buildMaterialDocNoPayload,
  buildMaterialSequenceRulesQuery,
  buildUnitsQuery,
  resolveMaterialCodeConfig,
} from './utils/material-form.js';
import { getCurrentOrgId } from './utils/equipment-maint-item.js';

const MATERIAL_DRAFT_KEY = 'maintenanceMaterialDraft';
const CREATED_MATERIAL_KEY = 'maintenanceCreatedMaterial';

const draft = uni.getStorageSync(MATERIAL_DRAFT_KEY) || {};
const itemLocalKey = ref(draft.itemLocalKey || '');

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
  return units.value.filter(item =>
    `${item.name || ''} ${item.code || ''}`.toLowerCase().includes(kw)
  );
});

onLoad(() => {
  initFormMeta();
});

async function initFormMeta() {
  const orgId = getCurrentOrgId();
  if (!orgId) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return;
  }

  initLoading.value = true;
  try {
    const ruleRes = await API.maintenance.getMaterialSequenceRules(
      buildMaterialSequenceRulesQuery(orgId)
    );
    const rule = Array.isArray(ruleRes.data) ? ruleRes.data[0] : null;
    const codeConfig = resolveMaterialCodeConfig(rule);
    codeEditable.value = codeConfig.codeEditable;

    if (codeConfig.shouldFetchDocNo) {
      const docRes = await API.maintenance.getMaterialDocNo(buildMaterialDocNoPayload(orgId));
      form.code = docRes.data || '';
    }
  } catch (error) {
    console.warn('[新增物料] 编号规则或自动编号加载失败:', error);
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
    console.warn('[新增物料] 料件类别加载失败:', error);
    categories.value = [];
    uni.showToast({ title: '加载料件类别失败', icon: 'none' });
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
    const res = await API.maintenance.getUnits(
      buildUnitsQuery({ page: unitPage.value, size: unitPageSize.value })
    );
    const rows = Array.isArray(res.data) ? res.data : [];
    units.value = reset ? rows : [...units.value, ...rows];
    const pageable = res.pageable || {};
    unitHasMore.value = pageable.last === undefined ? rows.length >= unitPageSize.value : !pageable.last;
    if (unitHasMore.value) {
      unitPage.value += 1;
    }
  } catch (error) {
    console.warn('[新增物料] 单位加载失败:', error);
    if (reset) units.value = [];
    uni.showToast({ title: '加载单位失败', icon: 'none' });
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
  if (!form.code.trim()) return '请输入料件编号';
  if (!form.name.trim()) return '请输入料件名称';
  if (!form.materialCategory) return '请选择料件类别';
  if (!form.unit) return '请选择单位';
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
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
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

    uni.setStorageSync(CREATED_MATERIAL_KEY, {
      material,
      itemLocalKey: itemLocalKey.value,
      time: Date.now(),
    });
    uni.showToast({ title: '新增成功', icon: 'success' });
    setTimeout(() => uni.navigateBack(), 400);
  } catch (error) {
    console.error('[新增物料] 保存失败:', error);
    uni.showToast({ title: error?.errors?.[0]?.errmsg || '新增失败，请稍后重试', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function goBack() {
  uni.navigateBack();
}
</script>

<style lang="scss" scoped>
.create-page {
  min-height: 100vh;
  background: #f4f7fb;
  display: flex;
  flex-direction: column;
}

.page-scroll {
  flex: 1;
  min-height: 0;
}

.form-panel {
  margin: 20rpx 24rpx 0;
  background: #ffffff;
  border-radius: 8rpx;
  border: 1rpx solid #e8eef7;
}

.form-row {
  min-height: 96rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #eef2f7;
}

.form-label {
  width: 220rpx;
  flex-shrink: 0;
  color: #253044;
  font-size: 28rpx;
}

.required::after {
  content: '*';
  color: #e5483f;
  margin-left: 4rpx;
}

.form-value-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10rpx;
}

.form-value {
  color: #1f2a3d;
  font-size: 27rpx;
}

.form-value.placeholder {
  color: #a6b0c0;
}

.form-input {
  flex: 1;
  min-width: 0;
  color: #1f2a3d;
  font-size: 27rpx;
  text-align: right;
}

.bottom-actions {
  padding: 18rpx 24rpx calc(18rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
  box-shadow: 0 -8rpx 24rpx rgba(31, 42, 61, 0.06);
}

.action-btn {
  height: 82rpx;
  border-radius: 8rpx;
  font-size: 30rpx;
  border: 0;
}

.cancel-btn {
  color: #354052;
  background: #f1f4f8;
}

.confirm-btn {
  color: #ffffff;
  background: #1778fd;
}

.picker-panel {
  height: 68vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  padding-bottom: env(safe-area-inset-bottom);
}

.picker-header {
  height: 92rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #eef2f7;
}

.picker-title {
  color: #1f2a3d;
  font-size: 30rpx;
  font-weight: 600;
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
