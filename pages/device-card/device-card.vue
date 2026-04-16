<template>
  <view class="device-card-page">
    <!-- 自定义导航栏 -->
    <view class="header-section">
      <view class="nav-bar">
        <view class="nav-left" hover-class="nav-left-hover" :hover-start-time="0" :hover-stay-time="100"
          @click="handleBack">
          <u-icon name="arrow-left" size="40rpx" color="#333"></u-icon>
        </view>
        <text class="nav-title">{{ $t('device.pageTitle') }}</text>
        <view class="nav-right"></view>
      </view>
    </view>

    <!-- 搜索栏 -->
    <view class="search-section">
      <view class="search-box">
        <u-icon name="search" size="32rpx" color="#999"></u-icon>
        <input class="search-input" type="text" :placeholder="$t('device.searchPlaceholder')" v-model="searchKeyword"
          @input="handleSearchInput" />
      </view>
      <view class="filter-btn" hover-class="filter-btn-hover" :hover-start-time="0" :hover-stay-time="100"
        @click="showFilterPopup = true">
        <u-icon name="list" size="32rpx" color="#666"></u-icon>
        <text class="filter-text">{{ $t('device.filter') }}</text>
      </view>
    </view>

    <!-- 面包屑导航 -->
    <scroll-view scroll-x class="breadcrumb-section" v-if="breadcrumbs.length > 0">
      <view class="breadcrumb-list">
        <template v-for="(item, index) in breadcrumbs" :key="item.id">
          <view class="breadcrumb-item" hover-class="breadcrumb-item-hover" :hover-start-time="0" :hover-stay-time="100"
            @click="handleBreadcrumbClick(index)">
            <text class="breadcrumb-text">{{ item.name }}</text>
          </view>
          <text v-if="index < breadcrumbs.length - 1" class="breadcrumb-separator">/</text>
        </template>
      </view>
    </scroll-view>

    <!-- 列表区域 -->
    <scroll-view scroll-y class="list-section" @scrolltolower="onScrollToLower">
      <!-- 加载态 -->
      <view v-if="loading" class="loading-wrap">
        <u-loading-icon mode="circle" size="48"></u-loading-icon>
        <text class="loading-text">{{ $t('device.loading') }}</text>
      </view>

      <!-- 空态 -->
      <u-empty v-else-if="orgList.length === 0 && deviceList.length === 0" mode="list"
        :text="isDeviceLevel ? $t('device.noDevices') : $t('device.noData')" margin-top="120">
      </u-empty>

      <!-- 数据态 -->
      <template v-else>
        <!-- 组织列表 -->
        <view class="list-card" v-if="orgList.length > 0">
          <view class="list-item" v-for="org in orgList" :key="org.id" hover-class="list-item-hover"
            :hover-start-time="0" :hover-stay-time="100" @click="handleOrgClick(org)">
            <view class="item-left">
              <u-icon name="folder" size="44rpx" color="#FFA500"></u-icon>
              <text class="item-name">{{ org.name }}</text>
            </view>
            <u-icon name="arrow-right" size="32rpx" color="#ccc"></u-icon>
          </view>
        </view>

        <!-- 设备列表 -->
        <view class="list-card" v-if="deviceList.length > 0">
          <view class="list-item device-item" v-for="device in deviceList" :key="device.id"
            hover-class="list-item-hover" :hover-start-time="0" :hover-stay-time="100"
            @click="handleDeviceClick(device)">
            <view class="device-info">
              <view class="device-header">
                <u-icon name="grid" size="36rpx" color="#006fff"></u-icon>
                <text class="device-code">{{ device.code }}</text>
              </view>
              <text class="device-name">{{ device.name }}</text>
            </view>
            <view class="device-status">
              <view class="status-tag" :class="device.cardStatus === 'issued' ? 'status-issued' : 'status-not-issued'">
                {{ device.cardStatus === 'issued' ? $t('device.issued') : $t('device.notIssued') }}
              </view>
            </view>
          </view>
        </view>
      </template>
    </scroll-view>

    <!-- 筛选弹出面板 -->
    <u-popup :show="showFilterPopup" mode="bottom" round="24" @close="showFilterPopup = false">
      <view class="filter-popup">
        <view class="popup-header">
          <text class="popup-title">{{ $t('device.filterTitle') }}</text>
          <view class="popup-close" hover-class="popup-close-hover" :hover-start-time="0" :hover-stay-time="100"
            @click="showFilterPopup = false">
            <u-icon name="close" size="36rpx" color="#999"></u-icon>
          </view>
        </view>

        <!-- 发卡状态 -->
        <view class="filter-group">
          <text class="filter-label">{{ $t('device.cardStatus') }}</text>
          <view class="filter-options">
            <view class="option-tag" :class="{ 'option-active': tempFilters.cardStatus === 'all' }"
              hover-class="option-tag-hover" :hover-start-time="0" :hover-stay-time="100"
              @click="tempFilters.cardStatus = 'all'">
              {{ $t('device.all') }}
            </view>
            <view class="option-tag" :class="{ 'option-active': tempFilters.cardStatus === 'issued' }"
              hover-class="option-tag-hover" :hover-start-time="0" :hover-stay-time="100"
              @click="tempFilters.cardStatus = 'issued'">
              {{ $t('device.issued') }}
            </view>
            <view class="option-tag" :class="{ 'option-active': tempFilters.cardStatus === 'notIssued' }"
              hover-class="option-tag-hover" :hover-start-time="0" :hover-stay-time="100"
              @click="tempFilters.cardStatus = 'notIssued'">
              {{ $t('device.notIssued') }}
            </view>
          </view>
        </view>

        <!-- 巡检方案 -->
        <view class="filter-group">
          <text class="filter-label">{{ $t('device.schemeStatus') }}</text>
          <view class="filter-options">
            <view class="option-tag" :class="{ 'option-active': tempFilters.schemeStatus === 'all' }"
              hover-class="option-tag-hover" :hover-start-time="0" :hover-stay-time="100"
              @click="tempFilters.schemeStatus = 'all'">
              {{ $t('device.all') }}
            </view>
            <view class="option-tag" :class="{ 'option-active': tempFilters.schemeStatus === 'bound' }"
              hover-class="option-tag-hover" :hover-start-time="0" :hover-stay-time="100"
              @click="tempFilters.schemeStatus = 'bound'">
              {{ $t('device.bound') }}
            </view>
            <view class="option-tag" :class="{ 'option-active': tempFilters.schemeStatus === 'unbound' }"
              hover-class="option-tag-hover" :hover-start-time="0" :hover-stay-time="100"
              @click="tempFilters.schemeStatus = 'unbound'">
              {{ $t('device.unbound') }}
            </view>
          </view>
        </view>

        <!-- 底部按钮 -->
        <view class="filter-footer">
          <view class="btn-reset" hover-class="btn-hover" :hover-start-time="0" :hover-stay-time="100"
            @click="handleResetFilter">
            {{ $t('device.reset') }}
          </view>
          <view class="btn-confirm" hover-class="btn-hover" :hover-start-time="0" :hover-stay-time="100"
            @click="handleConfirmFilter">
            {{ $t('device.confirm') }}
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { $t } from '@/locale/index.js';

// 数据状态
const loading = ref(false);
const breadcrumbs = ref([]);
const orgList = ref([]);
const deviceList = ref([]);
const currentOrgId = ref(null);
const isDeviceLevel = ref(false);
const searchKeyword = ref('');
const filters = ref({ cardStatus: 'all', schemeStatus: 'all' });
const tempFilters = ref({ cardStatus: 'all', schemeStatus: 'all' });
const showFilterPopup = ref(false);

// 防抖定时器
let searchTimer = null;

// 初始化页面
onMounted(() => {
  initPage();
});

// 初始化页面数据
const initPage = () => {
  breadcrumbs.value = [{ id: 'org-root', name: $t('device.rootOrg') }];
  currentOrgId.value = 'org-root';
  loadChildOrganizations('org-root');
};

// 加载子组织
const loadChildOrganizations = async (parentId) => {
  loading.value = true;
  try {
    const res = await uni.$API.deviceCard.getChildOrganizations(parentId);
    if (res.status === 'success') {
      orgList.value = res.data;
      deviceList.value = [];
      isDeviceLevel.value = false;
    }
  } catch (error) {
    console.error('加载组织失败:', error);
  } finally {
    loading.value = false;
  }
};

// 加载设备列表
const loadDevices = async (orgId) => {
  loading.value = true;
  try {
    const res = await uni.$API.deviceCard.getDevicesByOrg(orgId, {
      search: searchKeyword.value,
      cardStatus: filters.value.cardStatus,
      schemeStatus: filters.value.schemeStatus,
    });
    if (res.status === 'success') {
      deviceList.value = res.data;
      orgList.value = [];
      isDeviceLevel.value = true;
    }
  } catch (error) {
    console.error('加载设备失败:', error);
  } finally {
    loading.value = false;
  }
};

// 返回上一页
const handleBack = () => {
  uni.navigateBack();
};

// 组织点击
const handleOrgClick = (org) => {
  if (org.hasChildren) {
    // 有子组织，下钻加载子组织
    breadcrumbs.value.push({ id: org.id, name: org.name });
    currentOrgId.value = org.id;
    loadChildOrganizations(org.id);
  } else {
    // 末级组织，加载设备
    breadcrumbs.value.push({ id: org.id, name: org.name });
    currentOrgId.value = org.id;
    loadDevices(org.id);
  }
};

// 设备点击
const handleDeviceClick = (device) => {
  uni.navigateTo({
    url: `/pages/device-card/rfid-management?deviceId=${device.id}&deviceCode=${device.code}&deviceName=${encodeURIComponent(device.name)}`,
  });
};

// 面包屑点击
const handleBreadcrumbClick = (index) => {
  if (index === breadcrumbs.value.length - 1) return;

  // 截断面包屑到点击位置
  breadcrumbs.value = breadcrumbs.value.slice(0, index + 1);
  const targetOrg = breadcrumbs.value[index];
  currentOrgId.value = targetOrg.id;

  // 重置搜索和筛选
  searchKeyword.value = '';
  filters.value = { cardStatus: 'all', schemeStatus: 'all' };

  // 重新加载
  if (targetOrg.id === 'org-root') {
    loadChildOrganizations('org-root');
  } else {
    // 需要判断是加载子组织还是设备
    // 先尝试加载子组织，如果没有子组织则加载设备
    loadChildOrganizations(targetOrg.id);
  }
};

// 搜索输入（防抖）
const handleSearchInput = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    if (isDeviceLevel.value && currentOrgId.value) {
      loadDevices(currentOrgId.value);
    }
  }, 300);
};

// 重置筛选
const handleResetFilter = () => {
  tempFilters.value = { cardStatus: 'all', schemeStatus: 'all' };
};

// 确认筛选
const handleConfirmFilter = () => {
  filters.value = { ...tempFilters.value };
  showFilterPopup.value = false;

  if (isDeviceLevel.value && currentOrgId.value) {
    loadDevices(currentOrgId.value);
  }
};

// 滚动到底部（预留加载更多）
const onScrollToLower = () => {
  // 暂无分页需求
};
</script>

<style lang="scss" scoped>
.device-card-page {
  min-height: 100vh;
  background-color: $appBgColor;
  display: flex;
  flex-direction: column;
}

/* 自定义导航栏 */
.header-section {
  background: linear-gradient(180deg, #E6F0FF 0%, $appBgColor 100%);
  padding-top: calc(var(--status-bar-height) + 24rpx);
  flex-shrink: 0;
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx;
  height: 88rpx;
}

.nav-left {
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.nav-left-hover {
  background-color: rgba(0, 0, 0, 0.06);
}

.nav-title {
  font-size: 36rpx;
  font-weight: 600;
  color: $textColor;
  letter-spacing: 2rpx;
}

.nav-right {
  width: 72rpx;
}

/* 搜索栏 */
.search-section {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 16rpx 32rpx;
  background-color: $appLightBgColor;
  margin: 0 24rpx;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 24rpx 0 rgba(0, 0, 0, 0.04);
}

.search-box {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 12rpx 0;
}

.search-input {
  flex: 1;
  font-size: 28rpx;
  color: $textColor;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 12rpx 20rpx;
  border-radius: 12rpx;
  background-color: #F5F7FA;
}

.filter-btn-hover {
  background-color: #E8EBEF;
}

.filter-text {
  font-size: 26rpx;
  color: $selectColor;
}

/* 面包屑导航 */
.breadcrumb-section {
  padding: 20rpx 32rpx;
  white-space: nowrap;
  flex-shrink: 0;
}

.breadcrumb-list {
  display: inline-flex;
  align-items: center;
}

.breadcrumb-item {
  display: inline-flex;
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
}

.breadcrumb-item-hover {
  background-color: rgba(0, 111, 255, 0.08);
}

.breadcrumb-text {
  font-size: 26rpx;
  color: $mainColor;
}

.breadcrumb-separator {
  font-size: 26rpx;
  color: $textLighterColor;
  margin: 0 4rpx;
}

/* 列表区域 */
.list-section {
  flex: 1;
  padding: 16rpx 24rpx calc(32rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.loading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
  gap: 20rpx;
}

.loading-text {
  font-size: 26rpx;
  color: $textLighterColor;
}

/* 列表卡片 */
.list-card {
  background-color: $appLightBgColor;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 24rpx 0 rgba(0, 0, 0, 0.04);
  margin-bottom: 24rpx;
  overflow: hidden;
}

.list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx;
  border-bottom: 1rpx solid $borderLightColor;
  transition: background-color 0.15s ease;

  &:last-child {
    border-bottom: none;
  }
}

.list-item-hover {
  background-color: #F7F8FA;
}

.item-left {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.item-name {
  font-size: 30rpx;
  color: $textColor;
  font-weight: 500;
}

/* 设备项样式 */
.device-item {
  flex-direction: row;
  align-items: center;
}

.device-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.device-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.device-code {
  font-size: 28rpx;
  color: $textColor;
  font-weight: 500;
}

.device-name {
  font-size: 26rpx;
  color: $selectColor;
  margin-left: 48rpx;
}

.device-status {
  flex-shrink: 0;
  margin-left: 20rpx;
}

.status-tag {
  padding: 8rpx 20rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
}

.status-issued {
  background-color: rgba(82, 196, 26, 0.1);
  color: #52c41a;
}

.status-not-issued {
  background-color: #F5F5F5;
  color: $textLighterColor;
}

/* 筛选弹出面板 */
.filter-popup {
  background-color: $appLightBgColor;
  border-radius: 24rpx 24rpx 0 0;
  padding-bottom: env(safe-area-inset-bottom);
}

.popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
  border-bottom: 1rpx solid $borderLightColor;
}

.popup-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
}

.popup-close {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.popup-close-hover {
  background-color: #F5F5F5;
}

.filter-group {
  padding: 24rpx 32rpx;
}

.filter-label {
  font-size: 28rpx;
  color: $textColor;
  font-weight: 500;
  margin-bottom: 20rpx;
  display: block;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.option-tag {
  padding: 16rpx 32rpx;
  border-radius: 12rpx;
  background-color: #F5F7FA;
  font-size: 28rpx;
  color: $selectColor;
  border: 1rpx solid transparent;
  transition: all 0.15s ease;
}

.option-tag-hover {
  background-color: #E8EBEF;
}

.option-active {
  background-color: rgba(0, 111, 255, 0.08);
  color: $mainColor;
  border-color: $mainColor;
}

.filter-footer {
  display: flex;
  gap: 24rpx;
  padding: 24rpx 32rpx 32rpx;
  border-top: 1rpx solid $borderLightColor;
}

.btn-reset {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;
  background-color: #F5F7FA;
  font-size: 30rpx;
  color: $selectColor;
}

.btn-confirm {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;
  background: linear-gradient(135deg, $mainColor 0%, #40a9ff 100%);
  font-size: 30rpx;
  color: $appLightBgColor;
  font-weight: 500;
}

.btn-hover {
  opacity: 0.85;
}
</style>
