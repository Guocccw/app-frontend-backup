<template>
  <view class="am-page">
    <custom-nav-bar
      :title="$t('repair.repairTaskMaterialAddTitle')"
      :show-back="true"
      :bg-color="REPAIR_THEME.navBg"
      :blur="false"
    />

    <scroll-view scroll-y class="am-scroll" :show-scrollbar="false">
      <view class="am-panel">
        <view class="am-row">
          <text class="am-label am-label--required">{{
            $t('device.maintMaterialCode')
          }}</text>
          <input
            v-model="form.code"
            class="am-input"
            :disabled="!codeEditable"
            :placeholder="
              codeEditable
                ? $t('device.maintMaterialCodePh')
                : $t('device.maintenance.autoGenerate')
            "
          />
        </view>

        <view class="am-row">
          <text class="am-label am-label--required">{{
            $t('device.maintMaterialName')
          }}</text>
          <input
            v-model="form.name"
            class="am-input"
            :placeholder="$t('device.maintMaterialNamePh')"
          />
        </view>

        <view class="am-row">
          <text class="am-label">{{ $t('device.maintMaterialSpec') }}</text>
          <input
            v-model="form.spec"
            class="am-input"
            :placeholder="$t('device.maintMaterialSpecPh')"
          />
        </view>

        <view
          class="am-row am-row--link"
          hover-class="am-row--hover"
          :hover-stay-time="100"
          @click="openCategoryPicker"
        >
          <text class="am-label am-label--required">{{
            $t('device.maintMaterialCategory')
          }}</text>
          <view class="am-value-wrap">
            <text
              class="am-value"
              :class="{ 'am-value--ph': !form.materialCategory }"
            >
              {{
                form.materialCategory?.name || $t('common.pleaseSelect')
              }}
            </text>
            <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconSub" />
          </view>
        </view>

        <view class="am-row">
          <text class="am-label">{{ $t('repair.repairTaskMaterialProperty') }}</text>
          <text class="am-value">{{
            $t('repair.repairTaskMaterialPropertyEquipment')
          }}</text>
        </view>

        <view
          class="am-row am-row--link"
          hover-class="am-row--hover"
          :hover-stay-time="100"
          @click="openUnitPicker"
        >
          <text class="am-label am-label--required">{{
            $t('device.maintMaterialUnit')
          }}</text>
          <view class="am-value-wrap">
            <text class="am-value" :class="{ 'am-value--ph': !form.unit }">
              {{ form.unit?.name || $t('common.pleaseSelect') }}
            </text>
            <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconSub" />
          </view>
        </view>

        <view class="am-row">
          <text class="am-label">{{ $t('device.maintMaterialPrice') }}</text>
          <input
            v-model="form.price"
            class="am-input"
            type="digit"
            maxlength="9"
            :placeholder="$t('device.maintMaterialPricePh')"
          />
        </view>
      </view>
    </scroll-view>

    <view class="am-footer">
      <view
        class="am-footer-btn"
        hover-class="am-footer-btn--active"
        :hover-stay-time="100"
        @click="onSubmit"
      >
        <text class="am-footer-btn-txt">{{ $t('common.ok') }}</text>
      </view>
    </view>

    <custom-bottom-popup
      :show="showCategoryPicker"
      :title="$t('device.maintMaterialCategory')"
      :round="20"
      :show-close="false"
      header-border
      max-height="68vh"
      body-padding="0"
      @close="showCategoryPicker = false"
    >
      <template #header-left>
        <text class="am-picker-action" @click="showCategoryPicker = false">{{
          $t('common.cancel')
        }}</text>
      </template>
      <view v-if="categoryLoading" class="am-picker-empty">{{
        $t('common.loading')
      }}</view>
      <view v-else-if="!categories.length" class="am-picker-empty">{{
        $t('device.maintMaterialNoCategory')
      }}</view>
      <scroll-view v-else scroll-y class="am-picker-list">
        <view
          v-for="item in categories"
          :key="item.id"
          class="am-picker-row"
          @click="selectCategory(item)"
        >
          <view>
            <text class="am-picker-name">{{ item.name }}</text>
            <text v-if="item.code" class="am-picker-sub">{{ item.code }}</text>
          </view>
          <u-icon
            v-if="form.materialCategory?.id === item.id"
            name="checkmark"
            size="36rpx"
            :color="REPAIR_THEME.iconPrimary"
          />
        </view>
      </scroll-view>
    </custom-bottom-popup>

    <custom-bottom-popup
      :show="showUnitPicker"
      :title="$t('device.maintMaterialUnit')"
      :round="20"
      :show-close="false"
      header-border
      max-height="68vh"
      body-padding="0"
      @close="showUnitPicker = false"
    >
      <template #header-left>
        <text class="am-picker-action" @click="showUnitPicker = false">{{
          $t('common.cancel')
        }}</text>
      </template>
      <view class="am-picker-search">
        <u-icon name="search" size="32rpx" :color="REPAIR_THEME.iconSub" />
        <input
          v-model="unitKeyword"
          class="am-picker-search-input"
          :placeholder="$t('device.maintMaterialSearchUnit')"
        />
      </view>
      <view v-if="unitLoading && !units.length" class="am-picker-empty">{{
        $t('common.loading')
      }}</view>
      <view v-else-if="!filteredUnits.length" class="am-picker-empty">{{
        $t('device.maintMaterialNoUnit')
      }}</view>
      <scroll-view
        v-else
        scroll-y
        class="am-picker-list"
        lower-threshold="80"
        @scrolltolower="loadMoreUnits"
      >
        <view
          v-for="item in filteredUnits"
          :key="item.id"
          class="am-picker-row"
          @click="selectUnit(item)"
        >
          <view>
            <text class="am-picker-name">{{ item.name }}</text>
            <text
              v-if="item.code && item.code !== item.name"
              class="am-picker-sub"
              >{{ item.code }}</text
            >
          </view>
          <u-icon
            v-if="form.unit?.id === item.id"
            name="checkmark"
            size="36rpx"
            :color="REPAIR_THEME.iconPrimary"
          />
        </view>
        <view v-if="unitLoading && units.length" class="am-picker-empty">{{
          $t('common.loading')
        }}</view>
        <view v-else-if="!unitHasMore && units.length" class="am-picker-empty">{{
          $t('common.noMore')
        }}</view>
      </scroll-view>
    </custom-bottom-popup>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { REPAIR_THEME } from './utils/repair-theme.js';
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import {
  buildCreateMaterialPayload,
  buildMaterialCategoriesQuery,
  buildMaterialDocNoPayload,
  buildMaterialSequenceRulesQuery,
  buildUnitsQuery,
  resolveMaterialCodeConfig,
} from '../maintenance/utils/material-form.js';
import { getCurrentOrgId } from '../maintenance/utils/equipment-maint-item.js';
import { MATERIAL_CREATED_KEY } from './utils/repair-material-nav.js';

const { t } = useI18n();

const matIndex = ref('');
const itemIndex = ref('');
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

const initFormMeta = async () => {
  const orgId = getCurrentOrgId();
  if (!orgId) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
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
      const docRes = await API.maintenance.getMaterialDocNo(
        buildMaterialDocNoPayload(orgId)
      );
      form.code = docRes.data || '';
    }
  } catch (error) {
    console.warn('[维修新增物料] 编号规则或自动编号加载失败:', error);
    codeEditable.value = true;
  } finally {
    initLoading.value = false;
  }
};

const loadCategories = async () => {
  const orgId = getCurrentOrgId();
  if (!orgId) return;
  categoryLoading.value = true;
  try {
    const res = await API.maintenance.getMaterialCategories(
      buildMaterialCategoriesQuery(orgId)
    );
    categories.value = Array.isArray(res.data) ? res.data : [];
  } catch (error) {
    console.warn('[维修新增物料] 料件类别加载失败:', error);
    categories.value = [];
    showNoticeModal({
      title: t('device.maintMaterialLoadCategoryFail'),
      icon: 'none',
    });
  } finally {
    categoryLoading.value = false;
  }
};

const loadUnits = async ({ reset = false } = {}) => {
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
    unitHasMore.value =
      pageable.last === undefined
        ? rows.length >= unitPageSize.value
        : !pageable.last;
    if (unitHasMore.value) {
      unitPage.value += 1;
    }
  } catch (error) {
    console.warn('[维修新增物料] 单位加载失败:', error);
    if (reset) units.value = [];
    showNoticeModal({
      title: t('device.maintMaterialLoadUnitFail'),
      icon: 'none',
    });
  } finally {
    unitLoading.value = false;
  }
};

const loadMoreUnits = async () => {
  if (unitKeyword.value.trim()) return;
  await loadUnits();
};

const openCategoryPicker = async () => {
  showCategoryPicker.value = true;
  if (!categories.value.length) {
    await loadCategories();
  }
};

const openUnitPicker = async () => {
  showUnitPicker.value = true;
  unitKeyword.value = '';
  if (!units.value.length) {
    await loadUnits({ reset: true });
  }
};

const selectCategory = item => {
  form.materialCategory = item;
  showCategoryPicker.value = false;
};

const selectUnit = item => {
  form.unit = item;
  showUnitPicker.value = false;
};

const validateForm = () => {
  if (!String(form.code || '').trim()) {
    return t('device.maintMaterialCodePh');
  }
  if (!String(form.name || '').trim()) {
    return t('device.maintMaterialNamePh');
  }
  if (!form.materialCategory) {
    return t('device.maintMaterialSelectCategory');
  }
  if (!form.unit) {
    return t('device.maintMaterialSelectUnit');
  }
  return '';
};

const onSubmit = async () => {
  if (submitting.value || initLoading.value) {
    return;
  }
  const message = validateForm();
  if (message) {
    showNoticeModal({ title: message, icon: 'none' });
    return;
  }

  const orgId = getCurrentOrgId();
  if (!orgId) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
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

    // 回传选择页：自动写入当前物料行并返回维修项目
    uni.setStorageSync(MATERIAL_CREATED_KEY, {
      matIndex: matIndex.value,
      itemIndex: itemIndex.value,
      item: material,
      time: Date.now(),
    });
    showNoticeModal({
      title: t('device.maintMaterialAddSuccess'),
      icon: 'success',
    });
    setTimeout(() => {
      uni.navigateBack();
    }, 400);
  } catch (error) {
    console.error('[维修新增物料] 保存失败:', error);
    showNoticeModal({
      title: error?.errors?.[0]?.errmsg || t('device.maintMaterialAddFail'),
      icon: 'none',
    });
  } finally {
    submitting.value = false;
  }
};

function initAddMaterialPage(options) {
  matIndex.value = options?.matIndex ?? '';
  itemIndex.value = options?.itemIndex ?? '';
  initFormMeta();
}

addMaterialPageApi.initAddMaterialPage = initAddMaterialPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const addMaterialPageApi = {};

export default {
  onLoad(options) {
    addMaterialPageApi.initAddMaterialPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
.am-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: $appLightBgColor;
  box-sizing: border-box;
  padding-bottom: calc(136rpx + env(safe-area-inset-bottom));
}

.am-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.am-panel {
  margin: 24rpx;
  background-color: $appLightBgColor;
  border-radius: 12rpx;
  overflow: hidden;
  box-sizing: border-box;
}

.am-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  min-height: 96rpx;
  padding: 0 32rpx;
  border-bottom: 1rpx solid rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.am-row--hover {
  background-color: rgba(0, 0, 0, 0.02);
}

.am-label {
  flex-shrink: 0;
  width: 220rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.am-label--required::before {
  content: '*';
  color: $uni-color-error;
  margin-right: 4rpx;
}

.am-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  text-align: right;
  line-height: 40rpx;
}

.am-value-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}

.am-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  text-align: right;
  line-height: 40rpx;
}

.am-value--ph {
  color: $textLighterColor;
}

.am-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  padding: 24rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
  background-color: $appLightBgColor;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.am-footer-btn {
  width: 100%;
  height: 88rpx;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: $mainColor;
  box-sizing: border-box;
}

.am-footer-btn--active {
  opacity: 0.92;
}

.am-footer-btn-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: $appLightBgColor;
  line-height: 44rpx;
}

.am-picker-action {
  min-width: 90rpx;
  color: $mainColor;
  font-size: 28rpx;
}

.am-picker-search {
  margin: 18rpx 24rpx;
  height: 68rpx;
  padding: 0 18rpx;
  border-radius: 8rpx;
  background-color: $uni-bg-color-grey;
  display: flex;
  align-items: center;
  gap: 10rpx;
  box-sizing: border-box;
}

.am-picker-search-input {
  flex: 1;
  min-width: 0;
  color: $textColor;
  font-size: 26rpx;
}

.am-picker-list {
  max-height: 52vh;
}

.am-picker-row {
  min-height: 100rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.am-picker-name {
  display: block;
  color: $textColor;
  font-size: 28rpx;
}

.am-picker-sub {
  display: block;
  margin-top: 6rpx;
  color: $textLighterColor;
  font-size: 24rpx;
}

.am-picker-empty {
  padding: 40rpx 0;
  text-align: center;
  color: $textLighterColor;
  font-size: 28rpx;
}
</style>
