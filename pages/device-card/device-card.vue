<template>
  <view class="device-card-page">
    <!-- 自定义导航栏 -->
    <custom-nav-bar :title="$t('device.pageTitle')" @back="handleBack" />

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
const currentNodeType = ref('ORG'); // 当前节点类型: ORG/AREA/EQT
const isDeviceLevel = ref(false);
const searchKeyword = ref('');
const filters = ref({ cardStatus: 'all', schemeStatus: 'all' });
const tempFilters = ref({ cardStatus: 'all', schemeStatus: 'all' });
const showFilterPopup = ref(false);

// 缓存完整树数据
const fullTreeData = ref(null);
const treeNodeMap = ref(new Map()); // 节点ID -> 节点数据的映射

// 防抖定时器
let searchTimer = null;

// 初始化页面
onMounted(() => {
  initPage();
});

// 初始化页面数据
const initPage = () => {
  // 从用户信息中获取当前组织ID
  const userInfo = uni.getStorageSync('userInfo');
  const orgData = userInfo?.orgUnit || userInfo?.org;
  const rootOrgId = orgData?.id || userInfo?.orgId || '604034056782368769';

  currentOrgId.value = rootOrgId;
  currentNodeType.value = 'ORG';
  loadAreaAndEquipmentTree(rootOrgId);
};

// 加载区域和设备树（只调用一次）
const loadAreaAndEquipmentTree = async (orgId) => {
  loading.value = true;
  try {
    const res = await uni.$API.deviceCard.getAreaAndEquipmentTree(orgId);
    if (res.status === 'success') {
      // 缓存完整树数据
      fullTreeData.value = res.data;
      // 使用接口返回的 name 作为面包屑根节点
      breadcrumbs.value = [{ id: res.data.id, name: res.data.name, type: 'ORG' }];
      currentOrgId.value = res.data.id;
      // 构建节点映射表
      buildNodeMap(res.data);
      // 解析当前节点的子数据
      parseChildren(res.data);
    }
  } catch (error) {
    console.error('加载树结构失败:', error);
    uni.showToast({ title: '加载数据失败', icon: 'none', duration: 2000 });
  } finally {
    loading.value = false;
  }
};

// 构建节点映射表，方便快速查找
const buildNodeMap = (node) => {
  if (!node) return;
  treeNodeMap.value.set(node.id, node);
  if (node.children && node.children.length > 0) {
    node.children.forEach(child => buildNodeMap(child));
  }
};

// 解析指定节点的 children，分离组织和设备
const parseNodeChildren = (nodeId) => {
  const node = treeNodeMap.value.get(nodeId);
  if (!node) {
    orgList.value = [];
    deviceList.value = [];
    isDeviceLevel.value = true;
    return;
  }
  parseChildren(node);
};

// 解析树数据，分离组织和设备
const parseChildren = (node) => {
  const children = node.children || [];

  // 分离 AREA 和 EQT 类型节点
  const areas = [];
  const equipments = [];

  children.forEach(item => {
    if (item.type === 'AREA') {
      areas.push({
        id: item.id,
        name: item.name,
        type: item.type,
        hasChildren: item.children && item.children.length > 0
      });
    } else if (item.type === 'EQT') {
      equipments.push({
        id: item.id,
        code: item.data?.code || item.name,
        name: item.data?.name || item.name,
        cardStatus: item.data?.rfidStatus === 'ATTACTED' ? 'issued' : 'notIssued',
        rawData: item.data
      });
    }
  });

  orgList.value = areas;
  deviceList.value = equipments;
  isDeviceLevel.value = equipments.length > 0 || (areas.length === 0 && equipments.length === 0 && children.length === 0);
};

// 搜索设备列表
const searchDeviceList = async () => {
  loading.value = true;
  try {
    const webRequest = buildSearchRequest();
    const res = await uni.$API.deviceCard.searchEquipments(webRequest);
    if (res.status === 'success') {
      // 转换设备数据格式
      deviceList.value = (res.data || []).map(item => ({
        id: item.id,
        code: item.code,
        name: item.name,
        cardStatus: item.rfid ? 'issued' : 'notIssued',
        rawData: item
      }));
      orgList.value = [];
      isDeviceLevel.value = true;
    }
  } catch (error) {
    console.error('搜索设备失败:', error);
    uni.showToast({ title: '搜索失败', icon: 'none', duration: 2000 });
  } finally {
    loading.value = false;
  }
};

// 构建搜索请求体
const buildSearchRequest = () => {
  const userInfo = uni.getStorageSync('userInfo');
  const orgId = userInfo?.orgId || currentOrgId.value;

  const conditions = [{
    property: 'orgId',
    value: [orgId],
    operator: 'EQ',
    connect: 'SINGLE',
    children: null
  }];

  // 搜索关键词条件
  if (searchKeyword.value) {
    conditions.push({
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'OR',
      children: [
        {
          property: 'code',
          value: [searchKeyword.value],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null
        },
        {
          property: 'name',
          value: [searchKeyword.value],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null
        }
      ]
    });
  }

  return {
    page: {
      page: 0,
      size: 50,
      orders: [{ property: 'id', direction: 'ASC' }]
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: conditions
    }
  };
};

// 返回上一页
const handleBack = () => {
  uni.navigateBack();
};

// 组织/区域点击
const handleOrgClick = (org) => {
  // 下钻到子节点，从缓存中解析 children
  breadcrumbs.value.push({ id: org.id, name: org.name, type: org.type || 'AREA' });
  currentOrgId.value = org.id;
  currentNodeType.value = org.type || 'AREA';
  parseNodeChildren(org.id);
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
  currentNodeType.value = targetOrg.type || 'ORG';

  // 重置搜索和筛选
  searchKeyword.value = '';
  filters.value = { cardStatus: 'all', schemeStatus: 'all' };

  // 从缓存中解析对应节点的 children
  parseNodeChildren(targetOrg.id);
};

// 搜索输入（防抖）
const handleSearchInput = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    if (searchKeyword.value) {
      // 有搜索关键词时，调用搜索接口
      searchDeviceList();
    } else {
      // 清空搜索时，回到树结构浏览模式，从缓存解析
      parseNodeChildren(currentOrgId.value);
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

  // 筛选时调用搜索接口
  if (currentOrgId.value) {
    searchDeviceList();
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
  gap: 16rpx;
}

/* 搜索栏 */
.search-section {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 24rpx $left-right-gap;
  background-color: $appLightBgColor;
  margin: 16rpx $left-right-gap;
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
  width: 100%;
  box-sizing: border-box;
  padding: 16rpx $left-right-gap;
  white-space: nowrap;
  flex-shrink: 0;
}

.breadcrumb-list {
  display: inline-flex;
  align-items: center;
  flex-wrap: nowrap;
  min-width: 100%;
}

.breadcrumb-item {
  display: inline-flex;
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  flex-shrink: 0;
}

.breadcrumb-item-hover {
  background-color: rgba(0, 111, 255, 0.08);
}

.breadcrumb-text {
  font-size: 26rpx;
  color: $mainColor;
  white-space: nowrap;
}

.breadcrumb-separator {
  font-size: 26rpx;
  color: $textLighterColor;
  margin: 0 4rpx;
  flex-shrink: 0;
}

/* 列表区域 */
.list-section {
  flex: 1;
  padding: 0 $left-right-gap calc(32rpx + env(safe-area-inset-bottom));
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
