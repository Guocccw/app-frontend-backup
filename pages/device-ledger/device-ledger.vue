<template>
  <view class="dl-page app-energy-page">
    <view class="dl-header dl-header--gap">
      <!-- 自定义导航栏 -->
      <custom-nav-bar :title="$t('device.ledger.pageTitle')" :show-back="true" bg-color="transparent"
        tint-color="#2F2F2F" :blur="false" @back="goBack" />
      <!-- 自定义导航栏 -->

      <!-- 搜索区域 -->
      <view class="dl-search-row">
        <view class="dl-search-box">
          <u-icon class="dl-search-icon" name="search" size="32rpx" color="#999999" />
          <input v-model="searchKeyword" class="dl-search-input" type="text" confirm-type="search"
            :placeholder="$t('device.ledger.searchPlaceholder')" placeholder-class="dl-search-ph"
            @confirm="onSearchConfirm" />
          <view class="dl-search-btn" hover-class="dl-search-btn--active" :hover-stay-time="100"
            @click="onSearchConfirm">
            <text class="dl-search-btn-txt">{{ $t('common.search') }}</text>
          </view>
        </view>
        <view class="dl-scan-wrap" hover-class="dl-scan-wrap--active" :hover-stay-time="100" @click="onScanTap">
          <image class="dl-scan-icon" src="/static/image/topbar/scan-code-black.png" mode="aspectFit" />
        </view>
      </view>
      <!-- 搜索区域 -->

      <!-- tabs -->
      <view class="dl-tabs-bar">
        <view v-for="tab in tabs" :key="tab.key" class="dl-tab" :class="{ 'dl-tab--active': activeTabKey === tab.key }"
          hover-class="dl-tab--hover" :hover-stay-time="100" @click="onTabChange(tab.key)">
          <text class="dl-tab-txt">{{ tab.label }}</text>
        </view>
      </view>
    </view>
    <!-- tabs -->

    <!-- 主内容区-滚动 -->
    <view class="dl-body">
      <scroll-view class="dl-list-scroll" scroll-y :show-scrollbar="false" :lower-threshold="120"
        @scrolltolower="onScrollToLower">
        <view class="dl-list-pad">
          <!-- 树层级面包屑，非关键词搜索模式展示 -->
          <scroll-view v-if="activeTabKey === 'all' && !isSearchMode && breadcrumbs.length > 1" scroll-x
            class="dl-breadcrumb-scroll" :show-scrollbar="false">
            <view class="dl-breadcrumb-inner">
              <template v-for="(crumb, index) in breadcrumbs" :key="crumb.id">
                <view class="dl-breadcrumb-item" hover-class="dl-breadcrumb-item--hover" :hover-stay-time="100"
                  @click="onBreadcrumbClick(index)">
                  <text class="dl-breadcrumb-text"
                    :class="{ 'dl-breadcrumb-text--current': index === breadcrumbs.length - 1 }">
                    {{ crumb.name }}
                  </text>
                </view>
                <text v-if="index < breadcrumbs.length - 1" class="dl-breadcrumb-sep">/</text>
              </template>
            </view>
          </scroll-view>

          <!-- 加载中状态 -->
          <view v-if="loading && !displayList.length" class="dl-empty">
            <u-loading-icon mode="circle" size="40" />
          </view>

          <!-- 缺省状态 -->
          <view v-else-if="!displayList.length" class="dl-empty">
            <u-empty mode="list"
              :text="activeTabKey === 'favorite' ? $t('device.ledger.emptyFavorite') : $t('device.ledger.emptyAll')"
              margin-top="80" />
          </view>

          <!-- 我的收藏展示 -->
          <view v-else class="dl-list-card">
            <template v-if="activeTabKey === 'favorite'">
              <view v-for="(item, index) in displayList" :key="item.id" class="dl-fav-row"
                :class="{ 'dl-row--last': index === displayList.length - 1 }" hover-class="dl-row--hover"
                :hover-stay-time="100" @click="onRowClick(item)">
                <view class="dl-fav-main">
                  <view class="dl-status-dot" :class="item.statusDotClass" />
                  <text class="dl-fav-title">{{ item.title }}</text>
                </view>
                <view class="dl-status-tag" :class="item.statusTagClass">
                  <text class="dl-status-tag-txt">{{ item.statusLabel }}</text>
                </view>
              </view>
            </template>

            <!-- 全部设备展示 -->
            <template v-else>
              <view v-for="(item, index) in displayList" :key="item.id" class="dl-row"
                :class="{ 'dl-row--last': index === displayList.length - 1 }" hover-class="dl-row--hover"
                :hover-stay-time="100" @click="onRowClick(item)">
                <text class="dl-row-title" :class="{ 'dl-row-title--eqt': item.isEqt }">{{ item.title }}</text>
                <!-- 高保：仅灰色箭头；EQT 有子节点时箭头 @click.stop 下钻（旧版「下一级」逻辑，无额外文案） -->
                <view v-if="item.showArrow && !isSearchMode" class="dl-row-arrow" @click.stop="onDrillNext(item)">
                  <u-icon name="arrow-right" size="28rpx" color="#000000" />
                </view>
              </view>
            </template>
          </view>

          <!-- 加载更多 -->
          <view v-if="loadMoreLoading" class="dl-load-more">
            <text class="dl-load-more-txt">{{ $t('common.loadingMore') }}</text>
          </view>
          <!-- 没有更多 -->
          <view v-else-if="showNoMoreHint" class="dl-load-more">
            <text class="dl-load-more-txt">{{ $t('common.noMore') }}</text>
          </view>
        </view>
      </scroll-view>
    </view>
    <!-- 主内容区-滚动 -->
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user.js';
import {
  LEDGER_PAGE_SIZE,
  buildEquipmentSearchRequest,
  buildFavoriteCollectionRequest,
  buildFavoriteStatusPreviewRows,
  buildTreeNodeMap,
  equipmentDtoToRow,
  favoriteEquipmentToRow,
  rowsFromTreeChildren,
} from './utils/equipment-tree-list.js';

const { t } = useI18n();
const userStore = userInfoStore();

const orgId = computed(
  () => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || userStore.userInfo?.orgId || ''
);

const searchKeyword = ref('');
const searchByExactCode = ref(false);
const activeTabKey = ref('all');

const loading = ref(false);
const loadMoreLoading = ref(false);
// 搜索模式，搜索模式调用扁平化接口，隐藏列表上方树层级导航，隐藏右侧箭头，点击直接进入详情
const isSearchMode = ref(false);
const displayList = ref([]); // 展示状态


const breadcrumbs = ref([]); // 面包屑
const treeNodeMap = ref(new Map());
const rootTreeNode = ref(null);
const currentNodeId = ref('');
const listPage = ref(0);
const noMore = ref(false);

const tabs = computed(() => [
  { key: 'favorite', label: t('device.ledger.tabFavorite') },
  { key: 'all', label: t('device.ledger.tabAll') },
]);


const showNoMoreHint = computed(() => {
  if (!displayList.value.length || loading.value || loadMoreLoading.value || !noMore.value) {
    return false;
  }
  if (activeTabKey.value === 'favorite') return true;
  return isSearchMode.value;
});

function goBack() {
  uni.navigateBack({
    fail: () => uni.switchTab({ url: '/pages/home/home' }),
  });
}

function onTabChange(key) {
  if (activeTabKey.value === key) return;
  activeTabKey.value = key;
  refreshCurrentTab(true);
}

// 刷新列表
function refreshCurrentTab(forceReload = false) {
  // 查询收藏列表
  if (activeTabKey.value === 'favorite') {
    loadFavoriteList(true);
    return;
  }

  // 查询扁平化设备
  const keyword = searchKeyword.value.trim();
  if (keyword) {
    searchEquipmentList(true);
    return;
  }

  // 查询整个树+设备
  if (forceReload || !rootTreeNode.value) {
    initAllList();
    return;
  }

  isSearchMode.value = false;
  restoreTreeAtCurrentNode();
}

/** 首屏加载区域设备树（旧版 eqtmain mainpage） */
async function initAllList() {
  if (!orgId.value) {
    displayList.value = [];
    return;
  }

  loading.value = true;
  isSearchMode.value = false;
  listPage.value = 0;
  noMore.value = false;

  try {
    // 拉 区域+设备树
    const res = await API.deviceLedger.getAreaAndEquipmentTree(orgId.value);
    if (res?.status !== 'success' || !res.data) {
      displayList.value = [];
      uni.showToast({ title: t('device.ledger.loadFail'), icon: 'none' });
      return;
    }

    rootTreeNode.value = res.data;
    treeNodeMap.value = buildTreeNodeMap(res.data);
    currentNodeId.value = res.data.id;
    breadcrumbs.value = [{ id: res.data.id, name: res.data.name || t('device.rootOrg') }];
    displayList.value = rowsFromTreeChildren(res.data);
  } catch (error) {
    console.error('[设备台账] 加载树失败:', error);
    displayList.value = [];
    uni.showToast({ title: t('device.ledger.loadFail'), icon: 'none' });
  } finally {
    loading.value = false;
  }
}

/** 我的收藏（childEquipmentsOfTreeNode + myCollection） */
async function loadFavoriteList(isRefresh = false) {
  if (!orgId.value) {
    displayList.value = [];
    return;
  }

  if (isRefresh) {
    listPage.value = 0;
    noMore.value = false;
  }

  // 首屏加载
  if (isRefresh || listPage.value === 0) {
    loading.value = true;
  } else {
    // 加载更多
    loadMoreLoading.value = true;
  }

  try {
    const request = buildFavoriteCollectionRequest(
      orgId.value,
      searchKeyword.value,
      listPage.value,
      LEDGER_PAGE_SIZE,
      searchByExactCode.value
    );
    const res = await API.deviceLedger.getChildEquipmentsOfTreeNode(request);
    const rows = (Array.isArray(res?.data) ? res.data : [])
      .map(item => favoriteEquipmentToRow(item, t))
      .filter(Boolean);

    // 首屏无搜索时前置状态预览行（mock-fav-*），便于验收各态样式
    const previewRows =
      (isRefresh || listPage.value === 0) && !searchKeyword.value.trim() ? buildFavoriteStatusPreviewRows(t) : [];

    if (isRefresh || listPage.value === 0) {
      displayList.value = [...previewRows, ...rows];
    } else {
      displayList.value = [...displayList.value, ...rows];
    }

    noMore.value = rows.length < LEDGER_PAGE_SIZE;
    if (!noMore.value) {
      listPage.value += 1;
    }
  } catch (error) {
    console.error('[设备台账] 加载收藏失败:', error);
    if (isRefresh || listPage.value === 0) {
      displayList.value = [];
    }
    noMore.value = true;
    uni.showToast({ title: t('device.ledger.loadFail'), icon: 'none' });
  } finally {
    loading.value = false;
    loadMoreLoading.value = false;
  }
}

/** 全部设备搜索（旧版 eqtmain searchpage） */
async function searchEquipmentList(isRefresh = false) {
  // 首刷/输入框重搜时isRefresh为true
  if (!orgId.value || activeTabKey.value !== 'all') return;

  const keyword = searchKeyword.value.trim();
  // 加载全部设备
  if (!keyword) {
    isSearchMode.value = false;
    restoreTreeAtCurrentNode();
    return;
  }

  // 首刷/重搜
  if (isRefresh) {
    listPage.value = 0;
    noMore.value = false;
    isSearchMode.value = true;
    breadcrumbs.value = [];
  }

  if (isRefresh || listPage.value === 0) {
    loading.value = true;
  } else {
    loadMoreLoading.value = true;
  }

  try {
    const request = buildEquipmentSearchRequest(
      orgId.value,
      keyword,
      listPage.value,
      LEDGER_PAGE_SIZE,
      searchByExactCode.value
    );
    // 扁平搜索设备，根据input的key搜索仅搜索设备
    const res = await API.deviceLedger.searchEquipments(request);
    // 筛掉空设备
    const rows = (Array.isArray(res?.data) ? res.data : []).map(equipmentDtoToRow).filter(Boolean);

    if (isRefresh || listPage.value === 0) {
      displayList.value = rows;
    } else {
      displayList.value = [...displayList.value, ...rows];
    }

    noMore.value = rows.length < LEDGER_PAGE_SIZE;
    if (!noMore.value) {
      listPage.value += 1;
    }
  } catch (error) {
    console.error('[设备台账] 搜索失败:', error);
    if (isRefresh || listPage.value === 0) {
      displayList.value = [];
    }
    noMore.value = true;
    uni.showToast({ title: t('device.searchFail'), icon: 'none' });
  } finally {
    loading.value = false;
    loadMoreLoading.value = false;
  }
}

function restoreTreeAtCurrentNode() {
  const node = treeNodeMap.value.get(currentNodeId.value) || rootTreeNode.value;
  if (!node) {
    displayList.value = [];
    return;
  }
  displayList.value = rowsFromTreeChildren(node);
}

function drillIntoNode(node) {
  if (!node?.id) return;
  currentNodeId.value = node.id;
  breadcrumbs.value.push({ id: node.id, name: node.name || node.data?.name || '' });
  displayList.value = rowsFromTreeChildren(node);
}

function openEquipmentDetail(item) {
  if (!item?.id) return;
  uni.navigateTo({
    url: `/pages/device-ledger/device-detail?id=${item.id}`,
  });
}

function onRowClick(item) {
  if (!item) return;

  // 我的搜查和搜索模式均为扁平化，直接进详情
  if (activeTabKey.value === 'favorite' || isSearchMode.value) {
    openEquipmentDetail(item);
    return;
  }

  // AREA 点行下钻，EQT 点行进详情，点右侧箭头下钻
  if (item.type === 'AREA') {
    const node = item.rawNode || treeNodeMap.value.get(item.id);
    const childCount = node?.children?.length || 0;
    if (childCount > 0) {
      drillIntoNode(node);
    }
    return;
  }

  if (item.type === 'EQT') {
    openEquipmentDetail(item);
  }
}

/** 旧版 clickNext：有子节点时点「下一级」进入 children（含 EQT 下挂子设备） */
function onDrillNext(item) {
  const node = item.rawNode || treeNodeMap.value.get(item.id);
  const childCount = node?.children?.length || 0;
  if (childCount > 0) {
    drillIntoNode(node);
  }
}

function onBreadcrumbClick(index) {
  if (index >= breadcrumbs.value.length - 1) return;
  breadcrumbs.value = breadcrumbs.value.slice(0, index + 1);
  const target = breadcrumbs.value[index];
  currentNodeId.value = target.id;
  restoreTreeAtCurrentNode();
}

function onSearchConfirm() {
  searchByExactCode.value = false;
  refreshCurrentTab(true);
}

function onScanTap() {
  uni.scanCode({
    scanType: ['qrCode', 'barCode'],
    success: res => {
      const code = String(res.result || '').trim();
      if (!code) return;
      searchKeyword.value = code;
      searchByExactCode.value = true;
      if (activeTabKey.value === 'favorite') {
        loadFavoriteList(true);
      } else {
        searchEquipmentList(true);
      }
    },
    fail: error => {
      if (error?.errMsg && !String(error.errMsg).includes('cancel')) {
        uni.showToast({ title: t('device.ledger.scanFail'), icon: 'none' });
      }
    },
  });
}

// 滚动到底部
function onScrollToLower() {
  if (loading.value || loadMoreLoading.value || noMore.value) return;
  // 我的收藏
  if (activeTabKey.value === 'favorite') {
    loadFavoriteList(false);
    return;
  }
  // 全部设备
  if (isSearchMode.value) {
    searchEquipmentList(false);
  }
}

onLoad(() => {
  initAllList();
});
</script>

<style lang="scss" scoped>
.dl-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  box-sizing: border-box;
}

.dl-header {
  flex-shrink: 0;
  background: transparent;
  margin-bottom: 12rpx;
}

.dl-search-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 8rpx 24rpx 16rpx;
  box-sizing: border-box;
  gap: 16rpx;
}

.dl-search-box {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  background-color: #ffffff;
  border-radius: 100rpx;
  padding: 4rpx 4rpx 4rpx 20rpx;
  box-sizing: border-box;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.dl-search-icon {
  flex-shrink: 0;
  margin-right: 12rpx;
}

.dl-search-input {
  flex: 1;
  min-width: 0;
  height: 50rpx;
  font-size: 28rpx;
  color: $textColor;
}

.dl-search-ph {
  color: #bbbbbb;
}

.dl-search-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56rpx;
  padding: 0 28rpx;
  flex-shrink: 0;
  border-radius: 56rpx;
  background: linear-gradient(280deg, #185bff 1.47%, #179eff 89.84%);
}

.dl-search-btn--active {
  opacity: 0.88;
}

.dl-search-btn-txt {
  font-size: 26rpx;
  color: #ffffff;
  font-weight: 500;
}

.dl-scan-wrap {
  width: 72rpx;
  height: 72rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dl-scan-wrap--active {
  opacity: 0.85;
}

.dl-scan-icon {
  width: 48rpx;
  height: 48rpx;
}

.dl-tabs-bar {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  height: 72rpx;
  margin: 0 24rpx;
}

.dl-tab {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dl-tab-txt {
  font-size: 30rpx;
  color: #6e6e6e;
  font-weight: 600;
  line-height: 42rpx;
}

.dl-tab--active .dl-tab-txt {
  color: #1677ff;
}

.dl-tab--active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3rpx;
  background: #1677ff;
  border-radius: 3rpx;
}

.dl-tab--hover {
  opacity: 0.88;
}

.dl-body {
  flex: 1;
  min-height: 0;
  height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dl-list-scroll {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.dl-list-pad {
  padding: 12rpx 24rpx calc(32rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.dl-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
}

.dl-breadcrumb-scroll {
  width: 100%;
  margin-bottom: 16rpx;
  white-space: nowrap;
}

.dl-breadcrumb-inner {
  display: inline-flex;
  align-items: center;
  padding: 4rpx 0;
}

.dl-breadcrumb-item {
  display: inline-flex;
  padding: 6rpx 8rpx;
  border-radius: 8rpx;
}

.dl-breadcrumb-item--hover {
  background-color: rgba(22, 119, 255, 0.08);
}

.dl-breadcrumb-text {
  font-size: 26rpx;
  color: #1677ff;
  white-space: nowrap;
}

.dl-breadcrumb-text--current {
  color: #666666;
}

.dl-breadcrumb-sep {
  font-size: 26rpx;
  color: #bbbbbb;
  margin: 0 4rpx;
}

.dl-list-card {
  background-color: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.04);
  padding: 0 24rpx;
}

.dl-row,
.dl-fav-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 28rpx 6rpx;
  border-bottom: 1rpx solid #e9e8e8;

  // box-shadow: 0 4rpx 6rpx 0 #00000008;

  box-sizing: border-box;
}

.dl-row--last {
  border-bottom: none;
}

.dl-row--hover {
  background-color: #f7f8fa;
}

.dl-row-arrow {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding-left: 8rpx;
}

.dl-row-title {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  color: #000000;
  line-height: 44rpx;
  word-break: break-all;
  font-family: "PingFang SC";
}

.dl-row-title--eqt {
  color: #1677ff;
}

.dl-fav-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.dl-fav-title {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  color: #333333;
  line-height: 44rpx;
  word-break: break-all;
}

.dl-status-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.dl-status-dot--running {
  background-color: #00B7FFFF;
}

.dl-status-dot--alarm {
  background-color: #FC584EFF;
}

.dl-status-dot--warning {
  background-color: #FD7717FF;
}

.dl-status-dot--stop {
  background-color: #999999FF;
}

.dl-status-dot--unknown {
  background-color: #d9d9d9;
}

.dl-status-tag {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  border: 1rpx solid transparent;
  box-sizing: border-box;
}

.dl-status-tag-txt {
  font-size: 24rpx;
  line-height: 34rpx;
  font-weight: 500;
}

.dl-status-tag--running {
  border-color: #91caff;
  background-color: #DCF4FF;

  .dl-status-tag-txt {
    color: #00b7ff;
  }
}

.dl-status-tag--alarm {
  border-color: #ea20161f;
  background-color: #FD23171F;

  .dl-status-tag-txt {
    color: #FC584EFF;
  }
}

.dl-status-tag--warning {
  border-color: #9643081f;
  background-color: #db67151f;

  .dl-status-tag-txt {
    color: #fd7717ff;
  }
}

.dl-status-tag--stop {
  border-color: #d9d9d9;
  background-color: #EEEFF1;

  .dl-status-tag-txt {
    color: #999999;
  }
}

.dl-status-tag--unknown {
  border-color: #dddcdc;
  background-color: #f5f5f5;

  .dl-status-tag-txt {
    color: #bfbfbf;
  }
}

.dl-load-more {
  padding: 20rpx 0 8rpx;
  text-align: center;
}

.dl-load-more-txt {
  font-size: 24rpx;
  color: #999999;
}
</style>
