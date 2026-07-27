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
        <view v-for="item in list" :key="item.key" class="report-row" hover-class="report-row--hover"
          @click="clickNext(item)">
          <view class="report-row-icon" :class="{ 'report-row-icon--leaf': !hasChildren(item) }">
            <u-icon :name="hasChildren(item) ? 'folder' : 'file-text'"
              :color="hasChildren(item) ? '#1677ff' : '#00a37a'" size="22"></u-icon>
          </view>
          <view class="report-row-body">
            <text class="report-row-title">{{ item.name }}</text>
            <text class="report-row-subtitle">{{ hasChildren(item) ? t('system.reportMenuChildrenCount', { count: item.children.length }) : t('system.reportMenuOpenReport') }}</text>
          </view>
          <u-icon name="arrow-right" color="#9aa8c7" size="18"></u-icon>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useConfigStore } from '@/stores/config';
import { userInfoStore } from '@/stores/user';

const { t, te } = useI18n();
const configStore = useConfigStore();
const userStore = userInfoStore();

const REPORT_MENU_CONFIG = {
  productionRecordReport: {
    titleKey: 'system.reportMenuProductionRecord',
    rootMenuNoList: ['生产记录报表'],
  },
  electricityReport: {
    titleKey: 'system.reportMenuElectricity',
    rootMenuNoList: ['electricityReport'],
  },
  patrolReport: {
    titleKey: 'system.reportMenuPatrol',
    rootMenuNoList: ['patrolReport'],
  },
  qualityReport: {
    titleKey: 'system.reportMenuQuality',
    rootMenuNoList: ['qualityReport'],
  },
};

const originalList = ref([]);
const list = ref([]);
const navList = ref([]);
const loading = ref(false);
const pageKey = ref('productionRecordReport');
const pageTitleKey = ref(REPORT_MENU_CONFIG.productionRecordReport.titleKey);
const pageTitleText = ref('');
const rootMenuNoList = ref([...REPORT_MENU_CONFIG.productionRecordReport.rootMenuNoList]);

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
  return menuNo && item?.isValid !== false && menuType !== 'ANNIU';
};

const sortAuthorizedMenus = rows => {
  const source = flattenMenus(rows)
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

const findMatchedRoot = rows =>
  rows.find(item => {
    const menuNo = String(item?.menuNo || '');
    const menuName = String(item?.menuName || '');
    return rootMenuNoList.value.some(rootMenuNo => menuNo === rootMenuNo || menuName === rootMenuNo);
  });

const buildReportTree = rows => {
  const sortedRows = sortAuthorizedMenus(rows);
  for (const rootMenuNo of rootMenuNoList.value) {
    const directChildren = findDataByParent(sortedRows, rootMenuNo);
    if (directChildren.length > 0) return directChildren;
  }

  const root = findMatchedRoot(sortedRows);
  return root ? findDataByParent(sortedRows, String(root.menuNo || '')) : [];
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

const buildReportUrl = item => {
  const href = String(item?.menuHref || '').trim();
  if (!href) return '';
  const url = /^https?:\/\//i.test(href)
    ? href
    : `${getApiBase()}${href.startsWith('/') ? '' : '/'}${href}`;
  return appendUrlParams(url, {
    oid: resolveOrgId(),
    aid: resolveUserId(),
  });
};

const openReportFrame = item => {
  const url = buildReportUrl(item);
  if (!url) {
    uni.showToast({ title: t('system.reportMenuNoUrl'), icon: 'none' });
    return;
  }
  uni.navigateTo({
    url: `/pages/common/landscapeIframePage?title=${encodeURIComponent(item.name || t('system.reportMenuFallbackTitle'))}&url=${encodeURIComponent(url)}&showBall=false`,
  });
};

const clickNext = item => {
  if (hasChildren(item)) {
    navList.value = [...navList.value, item];
    list.value = item.children;
    return;
  }
  openReportFrame(item);
};

const loadMenus = async () => {
  if (loading.value) return;
  loading.value = true;
  try {
    const res = await uni.$API.report.getAuthorizedMenus();
    const tree = buildReportTree(res);
    originalList.value = tree;
    list.value = tree;
    navList.value = [];
  } catch (e) {
    console.warn('load reports failed', e);
    originalList.value = [];
    list.value = [];
    navList.value = [];
    uni.showToast({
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
  const config = REPORT_MENU_CONFIG[rootMenuNo] || REPORT_MENU_CONFIG[key] || null;

  pageKey.value = key || rootMenuNo || pageKey.value;
  pageTitleText.value = decodeURIComponent(options?.title || '').trim();
  pageTitleKey.value = config?.titleKey || pageTitleKey.value;
  rootMenuNoList.value = config?.rootMenuNoList
    ? [...config.rootMenuNoList]
    : [rootMenuNo || pageKey.value].filter(Boolean);
};

onLoad(options => {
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
