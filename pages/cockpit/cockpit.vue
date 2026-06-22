<template>
  <view class="cockpit-page">
    <custom-nav-bar :show-back="false" bg-color="transparent" :blur="false">
      <template #center>
        <text class="cockpit-nav-title">{{ $t('system.cockpitTitle') }}</text>
      </template>
    </custom-nav-bar>
    <scroll-view class="cockpit-scroll" scroll-y>
      <view v-if="loading" class="cockpit-state">
        <u-loading-icon color="#1677ff" size="30"></u-loading-icon>
      </view>
      <view v-else-if="cockpitList.length === 0" class="cockpit-state">
        <u-empty mode="list" :text="$t('system.homeDashboardListEmpty')"></u-empty>
      </view>
      <view v-else class="cockpit-list">
        <view v-for="(item, index) in cockpitList" :key="item.id" class="cockpit-card" hover-class="cockpit-card--hover"
          @click="openCockpit(item)">
          <view class="cockpit-card-icon" :class="`cockpit-card-icon--${index}`">
            <text class="cockpit-card-icon-text">{{ item.shortName }}</text>
          </view>
          <view class="cockpit-card-body">
            <text class="cockpit-card-title">{{ item.name }}</text>
            <text class="cockpit-card-desc">{{ item.desc }}</text>
          </view>
          <u-icon name="arrow-right" color="#9aa8c7" size="18"></u-icon>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useConfigStore } from '@/stores/config';

const { t, te } = useI18n();
const configStore = useConfigStore();

const APP_OVERVIEW_MENU_NO = 'appOverview';

const cockpitList = ref([]);
const loading = ref(false);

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

const findMenuNode = (nodes, menuNo) => {
  for (const node of nodes || []) {
    const data = node?.data || {};
    if (String(node?.id || data.menuNo || '').trim() === menuNo) return node;
    const found = findMenuNode(node?.children || [], menuNo);
    if (found) return found;
  }
  return null;
};

const normalizeMenuName = item => {
  const key = String(item?.internationalKey || '').trim();
  if (key && te(key)) return t(key);
  return String(item?.menuName || item?.shortName || item?.menuNo || '').trim();
};

const getApiBase = () => {
  const base = configStore.getRequestBaseUrl?.() || configStore.fullBaseUrl || '';
  return String(base || '').replace(/\/$/, '');
};

const buildFrameUrl = item => {
  const href = String(item?.menuHref || '').trim();
  if (!href) return '';
  if (/^https?:\/\//i.test(href)) return href;
  return `${getApiBase()}${href.startsWith('/') ? '' : '/'}${href}`;
};

const mapCockpitNode = node => {
  const data = node?.data || {};
  const name = normalizeMenuName(data) || String(node?.name || '').trim();
  return {
    id: String(data.id || data.uuid || data.menuNo || node?.id || name),
    name,
    shortName: String(data.shortName || name.slice(0, 1)),
    desc: String(data.menuDescribe || ''),
    url: buildFrameUrl(data),
    order: data.displayOrder ?? 0,
  };
};

const loadCockpitMenus = async () => {
  if (loading.value) return;
  loading.value = true;
  try {
    const res = await uni.$API.login.getAuthorizedMenus4App();
    const root = findMenuNode(normalizeApiRows(res), APP_OVERVIEW_MENU_NO);
    cockpitList.value = (root?.children || [])
      .map(mapCockpitNode)
      .filter(item => item.name)
      .sort((a, b) => a.order - b.order);
  } catch (e) {
    cockpitList.value = [];
    uni.showToast({
      title: e?.message || e?.msg || t('system.homeDashboardDataLoadFail'),
      icon: 'none',
      duration: 3000,
    });
  } finally {
    loading.value = false;
  }
};

const openCockpit = item => {
  if (!item.url) {
    uni.showToast({ title: t('system.reportMenuNoUrl'), icon: 'none' });
    return;
  }
  const title = encodeURIComponent(item.name);
  const url = encodeURIComponent(item.url);
  uni.navigateTo({
    url: `/pages/cockpit/cockpit-frame?title=${title}&url=${url}`,
  });
};

onLoad(() => {
  loadCockpitMenus();
});
</script>

<style lang="scss" scoped>
.cockpit-page {
  min-height: 100vh;
  background: #f5f5f5;
  box-sizing: border-box;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.cockpit-header {
  height: calc(104rpx + var(--status-bar-height));
  box-sizing: border-box;
  padding: var(--status-bar-height) 32rpx 0;
  display: flex;
  align-items: center;
  background: #ffffff;
  border-bottom: 1rpx solid #edf0f5;
}

.cockpit-title {
  display: block;
  color: #121e34;
  font-size: 34rpx;
  font-weight: 600;
  line-height: 48rpx;
}

.cockpit-nav-title {
  color: $textColor;
  font-size: 36rpx;
  font-weight: 600;
  letter-spacing: 2rpx;
}

.cockpit-scroll {
  height: calc(100vh - 104rpx - var(--status-bar-height) - 120rpx - env(safe-area-inset-bottom));
}

.cockpit-list {
  box-sizing: border-box;
  padding: 24rpx 16rpx 32rpx;
}

.cockpit-state {
  min-height: 360rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cockpit-card {
  display: flex;
  align-items: center;
  min-height: 136rpx;
  box-sizing: border-box;
  margin-bottom: 16rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  background: #ffffff;
  border: 1rpx solid #edf0f5;
}

.cockpit-card--hover {
  background: #f7f9fd;
}

.cockpit-card-icon {
  flex: 0 0 72rpx;
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
  margin-right: 24rpx;
  background: #eaf2ff;
}

.cockpit-card-icon--1 {
  background: #e9f7f2;
}

.cockpit-card-icon--2 {
  background: #edf0ff;
}

.cockpit-card-icon--3 {
  background: #fff7e6;
}

.cockpit-card-icon--4 {
  background: #fff1f0;
}

.cockpit-card-icon--5 {
  background: #f0f8e8;
}

.cockpit-card-icon-text {
  color: #006fff;
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1;
}

.cockpit-card-icon--1 .cockpit-card-icon-text {
  color: #00a37a;
}

.cockpit-card-icon--2 .cockpit-card-icon-text {
  color: #5b6ee1;
}

.cockpit-card-icon--3 .cockpit-card-icon-text {
  color: #d48806;
}

.cockpit-card-icon--4 .cockpit-card-icon-text {
  color: #f04438;
}

.cockpit-card-icon--5 .cockpit-card-icon-text {
  color: #2f9e44;
}

.cockpit-card-body {
  flex: 1;
  min-width: 0;
}

.cockpit-card-title {
  display: block;
  color: #121e34;
  font-size: 30rpx;
  font-weight: 500;
  line-height: 42rpx;
}

.cockpit-card-desc {
  display: block;
  margin-top: 8rpx;
  color: #999999;
  font-size: 24rpx;
  line-height: 34rpx;
}
</style>
