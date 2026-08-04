<template>
  <view class="report-page">
    <view class="report-header">
      <!-- #ifdef H5 -->
      <view class="report-dev-status-bar-mock">
        <dev-status-bar-mock />
      </view>
      <!-- #endif -->

      <view class="report-back" @click="goBack">
        <u-icon name="arrow-left" color="#1f2d4d" size="20"></u-icon>
      </view>
      <text class="report-title">{{ pageTitle }}</text>
      <view class="report-refresh" @click="loadMenus">
        <u-icon name="reload" color="#52627a" size="18"></u-icon>
      </view>
    </view>

    <view class="report-subtitle">
      <text class="report-subtitle-text">{{ orgName }}》{{ pageTitle }}</text>
    </view>

    <view v-if="navList.length > 0" class="breadcrumb-wrap">
      <scroll-view scroll-x class="breadcrumb-scroll" :show-scrollbar="false">
        <view class="breadcrumb-list">
          <view class="breadcrumb-item" hover-class="breadcrumb-item--hover" @click="backToRoot">
            <text class="breadcrumb-text">{{ pageTitle }}</text>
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
      <text class="state-text">{{ t('system.reportMenuLoading') }}</text>
    </view>

    <view v-else-if="list.length === 0" class="state-panel">
      <u-empty mode="list" :text="t('system.reportMenuEmpty', { title: pageTitle })"></u-empty>
    </view>

    <scroll-view v-else scroll-y class="report-scroll" :class="{ 'report-scroll--breadcrumb': navList.length > 0 }">
      <view class="report-list">
        <view
          v-for="item in list"
          :key="item.key"
          class="report-row"
          hover-class="report-row--hover"
          @click="clickNext(item)"
        >
          <view class="report-row-icon" :class="{ 'report-row-icon--leaf': !hasChildren(item) }">
            <u-icon
              :name="hasChildren(item) ? 'folder' : 'file-text'"
              :color="hasChildren(item) ? '#1677ff' : '#00a37a'"
              size="22"
            ></u-icon>
          </view>
          <view class="report-row-body">
            <text class="report-row-title">{{ item.name }}</text>
            <text class="report-row-subtitle">
              {{
                hasChildren(item)
                  ? t('system.reportMenuChildrenCount', { count: item.children.length })
                  : t('system.reportMenuOpenReport')
              }}
            </text>
          </view>
          <u-icon name="arrow-right" color="#9aa8c7" size="18"></u-icon>
        </view>
      </view>
    </scroll-view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user';
import {
  REPORT_NATIVE_MENU_MODULES,
  buildAuthorizedMenuIndex,
  filterReportNativeChildren,
  mapNativeChildrenToRows,
} from './utils/report-native-menu.js';

const { t } = useI18n();
const userStore = userInfoStore();

const originalList = ref([]);
const list = ref([]);
const navList = ref([]);
const loading = ref(false);
const pageKey = ref('productionReport');
const pageTitleKey = ref(REPORT_NATIVE_MENU_MODULES.productionReport.titleKey);
const pageTitleText = ref('');

const userInfo = computed(() => userStore.userInfo || {});
const pageTitle = computed(() => pageTitleText.value || t(pageTitleKey.value));
const orgName = computed(
  () =>
    pickFirst(userInfo.value, [
      'currentOrgName',
      'orgName',
      'orgUnit.orgName',
      'orgUnit.name',
      'org.name',
    ]) || t('system.reportMenuCurrentOrg')
);

const pickFirst = (source, paths) => {
  for (const path of paths) {
    const value = path.split('.').reduce((acc, key) => acc?.[key], source);
    if (value !== null && value !== undefined && value !== '') return value;
  }
  return '';
};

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

const flattenMenus = rows => {
  const result = [];
  const walk = items => {
    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      const { children, ...rest } = item;
      result.push(rest);
      if (Array.isArray(children) && children.length > 0) {
        walk(children);
      }
    }
  };
  walk(normalizeApiRows(rows));
  return result;
};

const hasChildren = item => Array.isArray(item?.children) && item.children.length > 0;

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

/** 叶子：有 nativePath 进原生页，否则提示开发中（文案不国际化） */
const openNativeReport = item => {
  const path = String(item?.nativePath || '').trim();
  if (path) {
    uni.navigateTo({ url: path });
    return;
  }
  showNoticeModal({ title: '页面开发中', icon: 'none' });
};

const clickNext = item => {
  if (hasChildren(item)) {
    navList.value = [...navList.value, item];
    list.value = item.children;
    return;
  }
  openNativeReport(item);
};

const loadMenus = async () => {
  if (loading.value) return;
  loading.value = true;
  try {
    const moduleConf = REPORT_NATIVE_MENU_MODULES[pageKey.value];
    const staticChildren = moduleConf?.children || [];

    // TODO: 业务联调后再打开授权过滤
    // let authIndex = { menuNoSet: new Set(), nameSet: new Set() };
    // try {
    //   const res = await uni.$API.report.getAuthorizedMenus();
    //   authIndex = buildAuthorizedMenuIndex(flattenMenus(res));
    // } catch (e) {
    //   console.warn('[report-menu] getAuthorizedMenus failed, show static menu', e);
    // }
    // const visible = filterReportNativeChildren(staticChildren, authIndex);

    const visible = staticChildren;
    const rows = mapNativeChildrenToRows(visible);
    originalList.value = rows;
    list.value = rows;
    navList.value = [];
  } catch (e) {
    console.warn('load reports failed', e);
    originalList.value = [];
    list.value = [];
    navList.value = [];
    showNoticeModal({
      title: e?.message || e?.msg || t('system.reportMenuLoadFail', { title: pageTitle.value }),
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

const initPageOptions = options => {
  const key = decodeURIComponent(options?.key || '').trim();
  const rootMenuNo = decodeURIComponent(options?.rootMenuNo || '').trim();
  const moduleKey = rootMenuNo || key;
  const config = REPORT_NATIVE_MENU_MODULES[moduleKey] || null;

  pageKey.value = moduleKey || pageKey.value;
  pageTitleText.value = decodeURIComponent(options?.title || '').trim();
  if (config?.titleKey) {
    pageTitleKey.value = config.titleKey;
  }
};

onLoad(options => {
  // console.log('options',options)
  initPageOptions(options || {});
  loadMenus();
});
</script>

<style lang="scss" scoped>
.report-page {
  min-height: 100vh;
  background: #f5f5f5;
  overflow: hidden;
}

.report-header {
  position: relative;
  height: calc(104rpx + var(--status-bar-height));
  box-sizing: border-box;
  padding: var(--status-bar-height) 28rpx 0;
  display: flex;
  align-items: center;
  background: #ffffff;
  border-bottom: 1rpx solid #edf0f5;
}

.report-dev-status-bar-mock {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: var(--status-bar-height, 0px);
  overflow: hidden;
  pointer-events: none;
}

.report-back,
.report-refresh {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.report-back {
  margin-left: -12rpx;
}

.report-title {
  flex: 1;
  min-width: 0;
  color: #121e34;
  font-size: 34rpx;
  font-weight: 600;
  line-height: 48rpx;
  text-align: center;
}

.report-subtitle {
  box-sizing: border-box;
  padding: 18rpx 28rpx 20rpx;
  background: #ffffff;
  border-bottom: 1rpx solid #edf0f5;
}

.report-subtitle-text {
  display: block;
  color: #52627a;
  font-size: 28rpx;
  line-height: 40rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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
  max-width: 300rpx;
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

.report-scroll {
  height: calc(100vh - 183rpx - var(--status-bar-height));
  background: #f5f5f5;
}

.report-scroll--breadcrumb {
  height: calc(100vh - 259rpx - var(--status-bar-height));
}

.report-list {
  box-sizing: border-box;
  padding: 24rpx 20rpx 40rpx;
}

.report-row {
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

.report-row--hover {
  background: #f7f9fd;
}

.report-row-icon {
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

.report-row-icon--leaf {
  background: #e9f7f2;
}

.report-row-body {
  flex: 1;
  min-width: 0;
}

.report-row-title {
  display: block;
  color: #121e34;
  font-size: 30rpx;
  font-weight: 500;
  line-height: 42rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.report-row-subtitle {
  display: block;
  margin-top: 8rpx;
  color: #8993a4;
  font-size: 24rpx;
  line-height: 34rpx;
}

.state-panel {
  height: calc(100vh - 183rpx - var(--status-bar-height));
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
