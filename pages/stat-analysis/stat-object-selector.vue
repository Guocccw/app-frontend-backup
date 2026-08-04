<template>
  <view class="selector-page">
    <custom-nav-bar
      :title="$t('common.selectObject')"
      :show-back="true"
      :bg-color="STAT_ANALYSIS_THEME.navBg"
      :tint-color="STAT_ANALYSIS_THEME.navTintDark"
      :blur="false"
    />

    <view class="breadcrumb">
      <text
        class="crumb"
        :class="{ active: pickerPath.length === 0 }"
        @tap="resetPicker"
        >{{ $t('common.all') }}</text
      >
      <text
        v-for="(node, index) in pickerPath"
        :key="node.id"
        class="crumb"
        @tap="backToLevel(index)"
      >
        / {{ node.name }}
      </text>
    </view>

    <view v-if="currentNode" class="current-card">
      <view class="current-main">
        <text class="current-title">{{ currentNode.name }}</text>
        <text class="current-subtitle">{{
          formatNodeType(currentNode.type)
        }}</text>
      </view>
      <view class="select-btn" @tap="selectNode(currentNode)">{{
        $t('statAnalysis.taskStatSelectCurrent')
      }}</view>
    </view>

    <scroll-view scroll-y enable-flex class="selector-list" :show-scrollbar="false">
      <view v-if="loading" class="empty-state">{{ $t('common.loading') }}</view>
      <view v-else-if="!currentChildren.length" class="empty-state">{{
        $t('statAnalysis.taskStatNoChildNode')
      }}</view>

      <view v-for="node in currentChildren" :key="node.id" class="selector-row">
        <view class="selector-main" @tap="enterNode(node)">
          <text class="selector-title">{{ node.name }}</text>
          <text class="selector-subtitle">{{
            node.children?.length
              ? $t('statAnalysis.taskStatEnterNextLevel')
              : $t('statAnalysis.taskStatNoChildNode')
          }}</text>
        </view>
        <view class="row-actions">
          <view class="select-btn small" @tap.stop="selectNode(node)">{{
            $t('statAnalysis.taskStatSelectCurrent')
          }}</view>
          <u-icon
            v-if="node.children?.length"
            name="arrow-right"
            size="18"
            color="#98a2b3"
            @tap="enterNode(node)"
          />
        </view>
      </view>
      <view class="selector-list__safe" />
    </scroll-view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { STAT_ANALYSIS_THEME } from './utils/stat-analysis-theme.js';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user.js';
import { STAT_OBJECT_SELECTION_KEY } from './composables/use-stat-query.js';

const { t } = useI18n();
const userStore = userInfoStore();

const orgId = ref('');
const orgName = ref('');
const loading = ref(false);
const treeRoot = ref(null);
const pickerPath = ref([]);

const currentNode = computed(() => {
  if (!treeRoot.value) return null;
  if (!pickerPath.value.length) return treeRoot.value;
  return pickerPath.value[pickerPath.value.length - 1];
});

const currentChildren = computed(() => currentNode.value?.children || []);

function normalizeTree(node, isRoot = false) {
  if (!node) return null;
  return {
    id: String(node.id ?? node.data?.id ?? ''),
    name: node.name || node.data?.name || orgName.value || '',
    type: node.type || node.data?.type || (isRoot ? 'ORG' : 'AREA'),
    data: node.data || {},
    root: isRoot,
    children: Array.isArray(node.children)
      ? node.children.map(child => normalizeTree(child)).filter(Boolean)
      : [],
  };
}

function formatNodeType(type) {
  const normalized = String(type || 'ORG').toUpperCase();
  if (normalized === 'EQP' || normalized === 'EQUIPMENT') {
    return t('statAnalysis.objectTypeEqp');
  }
  if (normalized === 'AREA') {
    return t('statAnalysis.objectTypeArea');
  }
  return t('statAnalysis.objectTypeOrg');
}

async function loadTree() {
  if (!orgId.value) {
    showNoticeModal({
      title: t('common.orgMissing'),
      icon: 'none',
    });
    return;
  }
  loading.value = true;
  try {
    const res = await API.deviceCard.getAreaAndEquipmentTree(orgId.value);
    treeRoot.value = normalizeTree(res?.data, true) || {
      id: String(orgId.value),
      name: orgName.value || '',
      type: 'ORG',
      root: true,
      data: { levelCode: null },
      children: [],
    };
  } catch (error) {
    console.error('[统计分析] 加载对象树失败:', error);
    treeRoot.value = {
      id: String(orgId.value),
      name: orgName.value || '',
      type: 'ORG',
      root: true,
      data: { levelCode: null },
      children: [],
    };
    showNoticeModal({
      title: t('statAnalysis.objectSelectorLoadFailed'),
      icon: 'none',
    });
  } finally {
    loading.value = false;
  }
}

function resetPicker() {
  pickerPath.value = [];
}

function backToLevel(index) {
  pickerPath.value = pickerPath.value.slice(0, index + 1);
}

function enterNode(node) {
  if (node.children?.length) {
    pickerPath.value = [...pickerPath.value, node];
  }
}

function selectNode(node) {
  if (!node?.id) return;
  uni.setStorageSync(STAT_OBJECT_SELECTION_KEY, {
    id: node.id,
    name: node.name,
    type: node.type || 'ORG',
    data: {
      id: node.data?.id || node.id,
      levelCode: node.data?.levelCode ?? null,
      code: node.data?.code ?? null,
    },
    time: Date.now(),
  });
  uni.navigateBack();
}

async function initStatObjectSelectorPage() {
  const info = userStore.userInfo || {};
  orgId.value = info.currentOrgId || info.orgId || info.orgUnit?.id || '';
  orgName.value =
    info.orgUnit?.name || info.orgName || info.currentOrgName || '';
  await loadTree();
}

statObjectSelectorPageApi.initStatObjectSelectorPage =
  initStatObjectSelectorPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const statObjectSelectorPageApi = {};

export default {
  onLoad() {
    statObjectSelectorPageApi.initStatObjectSelectorPage?.();
  },
};
</script>

<style lang="scss">
page {
  height: 100%;
  overflow: hidden;
  background: #f5f5f5;
}
</style>

<style lang="scss" scoped>
.selector-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: $uni-bg-color-grey;
}

.breadcrumb {
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  padding: 20rpx 24rpx;
  background: $appLightBgColor;
}

.crumb {
  font-size: 24rpx;
  color: $mainColor;
}

.crumb.active {
  font-weight: 600;
}

.current-card,
.selector-row {
  margin: 16rpx 24rpx 0;
  padding: 24rpx;
  border-radius: 16rpx;
  background: $appLightBgColor;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.current-card {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.current-main {
  flex: 1;
  min-width: 0;
}

.current-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
}

.current-subtitle {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: $textLighterColor;
}

/* 用 flex 占满剩余高度，避免 iOS 上 100vh 硬减导致列表裁切/空白 */
.selector-list {
  flex: 1;
  min-height: 0;
  height: 0;
}

.selector-list__safe {
  height: calc(24rpx + constant(safe-area-inset-bottom));
  height: calc(24rpx + env(safe-area-inset-bottom));
}

.selector-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.selector-title {
  display: block;
  font-size: 28rpx;
  color: $textColor;
}

.selector-subtitle {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  color: $textLighterColor;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.select-btn {
  padding: 10rpx 20rpx;
  border-radius: 999rpx;
  background: #edf4ff;
  color: $mainColor;
  font-size: 24rpx;
  white-space: nowrap;
}

.select-btn.small {
  padding: 8rpx 16rpx;
}

.empty-state {
  padding: 80rpx 24rpx;
  text-align: center;
  font-size: 26rpx;
  color: $textLighterColor;
}
</style>

