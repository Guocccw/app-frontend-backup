<template>
  <view class="monitor-page">
    <view class="monitor-header">
      <!-- #ifdef H5 -->
      <view class="monitor-dev-status-bar-mock">
        <dev-status-bar-mock />
      </view>
      <!-- #endif -->

      <view class="monitor-back" @click="goBack">
        <u-icon name="arrow-left" color="#1f2d4d" size="20"></u-icon>
      </view>
      <text class="monitor-title">{{ t('system.productionMonitorTitle') }}</text>
      <view class="monitor-refresh" @click="loadMenus">
        <u-icon name="reload" color="#52627a" size="18"></u-icon>
      </view>
    </view>

    <view class="breadcrumb-wrap" v-if="navList.length > 0">
      <scroll-view scroll-x class="breadcrumb-scroll" :show-scrollbar="false">
        <view class="breadcrumb-list">
          <view class="breadcrumb-item" hover-class="breadcrumb-item--hover" @click="backToRoot">
            <text class="breadcrumb-text">{{ t('system.productionMonitorTitle') }}</text>
          </view>
          <template v-for="(item, index) in navList" :key="item.key">
            <text class="breadcrumb-separator">/</text>
            <view class="breadcrumb-item" hover-class="breadcrumb-item--hover" @click="onBreadcrumbClick(index)">
              <text class="breadcrumb-text">{{ item.name }}</text>
            </view>
          </template>
        </view>
      </scroll-view>
    </view>

    <view v-if="loading" class="state-panel">
      <u-loading-icon color="#1677ff" size="30"></u-loading-icon>
      <text class="state-text">{{ t('system.productionMonitorLoading') }}</text>
    </view>

    <view v-else-if="list.length === 0" class="state-panel">
      <u-empty mode="list" :text="t('system.productionMonitorEmpty')"></u-empty>
    </view>

    <scroll-view v-else scroll-y class="monitor-scroll">
      <view class="monitor-list">
        <view v-for="item in list" :key="item.key" class="monitor-row" hover-class="monitor-row--hover"
          @click="clickNext(item)">
          <view class="monitor-row-icon" :class="{ 'monitor-row-icon--leaf': !hasChildren(item) }">
            <u-icon :name="hasChildren(item) ? 'folder' : 'play-circle'"
              :color="hasChildren(item) ? '#1677ff' : '#00a37a'" size="22"></u-icon>
          </view>
          <view class="monitor-row-body">
            <text class="monitor-row-title">{{ item.name }}</text>
            <text class="monitor-row-subtitle">{{ hasChildren(item) ? t('system.productionMonitorChildrenCount', { count: item.children.length }) : t('system.productionMonitorOpenFrame') }}</text>
          </view>
          <u-icon name="arrow-right" color="#9aa8c7" size="18"></u-icon>
        </view>
      </view>
    </scroll-view>
  </view>
  <custom-global-modal />
</template>

<script setup>

// Mose 开发
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useConfigStore } from '@/stores/config';
import { userInfoStore } from '@/stores/user';

// 存储与上下文常量
const { t, te } = useI18n();
const configStore = useConfigStore();
const userStore = userInfoStore();

// 页面状态
const originalList = ref([]);
const list = ref([]);
const navList = ref([]);
const loading = ref(false);
const disFrom = ref('opMonitor');

// 派生状态
const userInfo = computed(() => userStore.userInfo || {});

// 工具函数
const pickFirst = (source, paths) => {
  for (const path of paths) {
    const value = path.split('.').reduce((acc, key) => acc?.[key], source);
    if (value !== null && value !== undefined && value !== '') return value;
  }
  return '';
};

const resolveOrgId = () =>
  pickFirst(userInfo.value, ['currentOrgId', 'orgId', 'orgUnit.id', 'orgUnit.orgId']);

const resolveUserId = () =>
  pickFirst(userInfo.value, ['accountId', 'id', 'userId', 'accountMainId', 'mainAccountId']);

const normalizeApiRows = result => {
  if (Array.isArray(result)) return result;
  if (typeof result === 'string') {
    const s = result.trim();
    if (!s || !/^[\[{]/.test(s)) return [];
    try {
      return normalizeApiRows(JSON.parse(s));
    } catch (e) {
      return [];
    }
  }
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.records)) return result.records;
  if (Array.isArray(result?.list)) return result.list;
  if (Array.isArray(result?.rows)) return result.rows;
  if (Array.isArray(result?.data?.records)) return result.data.records;
  if (Array.isArray(result?.data?.list)) return result.data.list;
  return [];
};

const normalizeMenuName = item => {
  const key = String(item?.internationalKey || '').trim();
  if (key && te(key)) {
    const translated = t(key);
    if (translated && translated !== key) return translated;
  }
  const menuNo = String(item?.menuNo || '').trim();
  if (menuNo) {
    const fallbackKey = `menu.${menuNo}`;
    if (te(fallbackKey)) {
      const translated = t(fallbackKey);
      if (translated && translated !== fallbackKey) return translated;
    }
  }
  return String(item?.menuName || item?.shortName || item?.menuNo || '').trim();
};

const isVisibleMenu = item => {
  const menuNo = String(item?.menuNo || '').trim();
  const menuType = String(item?.menuType || '').trim();
  return menuNo && menuNo !== 'trendQurey' && menuNo !== 'opknowledgeMain' && menuType !== 'ANNIU';
};

const sortAllAuthorizedMenus = rows => {
  const source = normalizeApiRows(rows)
    .filter(isVisibleMenu)
    .map(item => ({ ...item }));
  source.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  return source;
};

const findDataByParent = (rows, parentNo) =>
  rows
    .filter(item => String(item?.parentNo || '') === parentNo)
    .map(item => {
      const children = findDataByParent(rows, String(item.menuNo || ''));
      return {
        ...item,
        key: String(item.id ?? item.menuNo),
        name: normalizeMenuName(item),
        children,
      };
    });

const buildMonitorTree = rows => findDataByParent(sortAllAuthorizedMenus(rows), 'manuMonitor');

const hasChildren = item => Array.isArray(item?.children) && item.children.length > 0;

// 业务函数
const backToRoot = () => {
  navList.value = [];
  list.value = originalList.value;
};

const onBreadcrumbClick = index => {
  if (index === navList.value.length - 1) return;
  const nextNav = navList.value.slice(0, index + 1);
  navList.value = nextNav;
  list.value = nextNav[index]?.children || originalList.value;
};

const appendUrlParams = (url, params) => {
  const query = Object.entries(params)
    .filter(([, value]) => value !== null && value !== undefined && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
  if (!query) return url;
  return `${url}${url.includes('?') ? '&' : '?'}${query}`;
};

const getApiBase = () => {
  const base = configStore.getRequestBaseUrl?.() || configStore.fullBaseUrl || '';
  return String(base || '').replace(/\/$/, '');
};

const buildMonitorUrl = item => {
  const href = String(item?.menuHref || '').trim();
  const menuType = String(item?.menuType || '').trim();
  let url = '';
  if (menuType === 'WAIBULIANJIE' && /^https?:\/\//i.test(href)) {
    url = href;
  } else {
    url = `${getApiBase()}/imom/hightopo.html?d=${encodeURIComponent(href)}`;
  }
  return appendUrlParams(url, {
    oid: resolveOrgId(),
    aid: resolveUserId(),
  });
};

const openMonitorFrame = item => {
  const url = buildMonitorUrl(item);
  if (!url) {
    showNoticeModal({ title: t('system.productionMonitorNoUrl'), icon: 'none' });
    return;
  }
  uni.navigateTo({
    url: `/pages/common/landscapeIframePage?title=${encodeURIComponent(item.name || t('system.productionMonitorFallbackTitle'))}&url=${encodeURIComponent(url)}&showBall=false`,
  });
};

const clickNext = item => {
  if (hasChildren(item)) {
    navList.value = [...navList.value, item];
    list.value = item.children;
    return;
  }
  if (disFrom.value !== 'opMonitor') return;
  openMonitorFrame(item);
};

const loadMenus = async () => {
  if (loading.value) return;
  loading.value = true;
  try {
    const res = await uni.$API.productionMonitor.getAuthorizedMenus();
    const tree = buildMonitorTree(res);
    originalList.value = tree;
    list.value = tree;
    navList.value = [];
  } catch (e) {
    console.warn('load production monitor menus failed', e);
    originalList.value = [];
    list.value = [];
    navList.value = [];
    showNoticeModal({
      title: e?.message || e?.msg || t('system.productionMonitorLoadFail'),
      icon: 'none',
      duration: 3000,
    });
  } finally {
    loading.value = false;
  }
};

const goBack = () => {
  uni.navigateBack();
};

// 生命周期
onLoad(options => {
  disFrom.value = options?.disFrom || 'opMonitor';
  loadMenus();
});
</script>

<style lang="scss" scoped>
.monitor-page {
  min-height: 100vh;
  background: #f5f5f5;
  overflow: hidden;
}

.monitor-header {
  position: relative;
  height: calc(104rpx + var(--status-bar-height));
  box-sizing: border-box;
  padding: var(--status-bar-height) 28rpx 0;
  display: flex;
  align-items: center;
  background: #ffffff;
  border-bottom: 1rpx solid #edf0f5;
}

.monitor-dev-status-bar-mock {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: var(--status-bar-height, 0px);
  overflow: hidden;
  pointer-events: none;
}

.monitor-back,
.monitor-refresh {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.monitor-back {
  margin-left: -12rpx;
}

.monitor-title {
  flex: 1;
  min-width: 0;
  color: #121e34;
  font-size: 34rpx;
  font-weight: 600;
  line-height: 48rpx;
  text-align: center;
}

.breadcrumb-wrap {
  background: #ffffff;
  border-bottom: 1rpx solid #edf0f5;
}

.breadcrumb-scroll {
  width: 100%;
  height: 76rpx;
  white-space: nowrap;
}

.breadcrumb-list {
  height: 76rpx;
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  padding: 0 28rpx;
}

.breadcrumb-item {
  max-width: 260rpx;
  height: 52rpx;
  display: flex;
  align-items: center;
  border-radius: 8rpx;
}

.breadcrumb-item--hover {
  background: #f2f6ff;
}

.breadcrumb-text {
  display: block;
  color: #1677ff;
  font-size: 26rpx;
  line-height: 36rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.breadcrumb-separator {
  flex: 0 0 auto;
  margin: 0 14rpx;
  color: #aab4c5;
  font-size: 26rpx;
}

.monitor-scroll {
  height: calc(100vh - 104rpx - var(--status-bar-height));
}

.breadcrumb-wrap+.monitor-scroll {
  height: calc(100vh - 180rpx - var(--status-bar-height));
}

.monitor-list {
  box-sizing: border-box;
  padding: 24rpx 20rpx 40rpx;
}

.monitor-row {
  min-height: 132rpx;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  margin-bottom: 16rpx;
  padding: 24rpx;
  border-radius: 12rpx;
  background: #ffffff;
  border: 1rpx solid #edf0f5;
}

.monitor-row--hover {
  background: #f7f9fd;
}

.monitor-row-icon {
  flex: 0 0 76rpx;
  width: 76rpx;
  height: 76rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 22rpx;
  border-radius: 12rpx;
  background: #eaf2ff;
}

.monitor-row-icon--leaf {
  background: #e9f7f2;
}

.monitor-row-body {
  flex: 1;
  min-width: 0;
}

.monitor-row-title {
  display: block;
  color: #121e34;
  font-size: 30rpx;
  font-weight: 500;
  line-height: 42rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.monitor-row-subtitle {
  display: block;
  margin-top: 8rpx;
  color: #8993a4;
  font-size: 24rpx;
  line-height: 34rpx;
}

.state-panel {
  height: calc(100vh - 104rpx - var(--status-bar-height));
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.state-text {
  margin-top: 18rpx;
  color: #8993a4;
  font-size: 26rpx;
}
</style>
