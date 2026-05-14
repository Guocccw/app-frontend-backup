<template>
  <view class="ai-page" :class="{ 'qa-mode': activeTab === 'qa' }">
    <view class="nav-bar">
      <view class="back-btn" @click="onBackClick"></view>
      <text class="nav-title">{{ $t('system.aiSearchTitle') }}</text>
      <view class="nav-right">
        <view class="nav-pill">
          <view class="nav-dot"></view>
          <view class="nav-dot"></view>
          <view class="nav-dot"></view>
        </view>
      </view>
    </view>

    <view class="search-shell">
      <view class="search-panel">
        <input v-model="keyword" class="search-input" :placeholder="$t('system.aiSearchInputPlaceholder')"
          placeholder-class="search-input-placeholder" confirm-type="search" @confirm="onSearch" />
        <view class="search-toolbar">
          <view class="deep-tag">
            <text>{{ $t('system.aiSearchDeepAnalysis') }}</text>
            <view class="deep-atom">
              <view class="atom-ring atom-ring-a"></view>
              <view class="atom-ring atom-ring-b"></view>
            </view>
          </view>
          <view class="search-btn" @click="onSearch">{{ $t('system.aiSearchSearch') }}</view>
        </view>
      </view>
    </view>

    <view class="tabs">
      <view class="tab-item" :class="{ active: activeTab === 'menu' }" @click="setActiveTab('menu')">
        <text>{{ $t('system.aiSearchTabMenu') }}</text>
      </view>
      <view class="tab-item qa-tab" :class="{ active: activeTab === 'qa' }" @click="setActiveTab('qa')">
        <text>{{ $t('system.aiSearchTabQa') }}</text>
        <image class="qa-tab-icon" src="/static/image/ai-search/qa-tab.png" mode="aspectFit"></image>
      </view>
    </view>

    <scroll-view class="result-scroll" scroll-y>
      <view v-if="loading" class="state-wrap">
        <up-loading-icon mode="circle"></up-loading-icon>
      </view>

      <view v-else-if="activeTab === 'menu'" class="menu-card">
        <view v-if="menuList.length === 0" class="empty-text">
          {{ $t('system.aiSearchEmptyMenu') }}
        </view>
        <view v-for="item in menuList" v-else :key="item.id" class="menu-item" @click="onMenuItemClick(item)">
          <view class="menu-left">
            <view class="menu-icon-wrap">
              <image class="menu-icon" src="/static/image/ai-search/menu-sparkle.png" mode="aspectFit"></image>
            </view>
            <text class="menu-name">{{ item.name }}</text>
          </view>
          <view class="menu-arrow-wrap">
            <text class="menu-arrow">›</text>
          </view>
        </view>
      </view>

      <view v-else class="qa-list">
        <view v-if="errorText" class="error-text">{{ errorText }}</view>
        <view v-else-if="qaList.length === 0" class="empty-text">
          {{ $t('system.aiSearchEmptyQa') }}
        </view>
        <view v-for="item in qaList" v-else :key="item.id" class="qa-card">
          <view class="qa-title-row">
            <image class="qa-icon" src="/static/image/ai-search/qa-question.png" mode="aspectFit"></image>
            <text class="qa-title">{{ item.title }}</text>
          </view>
          <text class="qa-content">{{ item.content }}</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { $t } from '../../locale/index.js';

const activeTab = ref('menu');
const keyword = ref('看板');
const menuList = ref([]);
const qaList = ref([]);
const loading = ref(false);
const errorText = ref('');

const onBackClick = () => {
  const pages = getCurrentPages();
  if (pages.length > 1) {
    uni.navigateBack();
    return;
  }
  uni.switchTab({ url: '/pages/home/home' });
};

const setActiveTab = tab => {
  activeTab.value = tab;
};

const loadAiMenus = async () => {
  loading.value = true;
  try {
    const res = await uni.$API.aiSearch.getAiMenuDemo();
    menuList.value = Array.isArray(res?.data) ? res.data : [];
  } catch (e) {
    menuList.value = [];
    uni.showToast({ title: e?.message || $t('system.aiSearchMenuLoadFail'), icon: 'none', duration: 3000 });
  } finally {
    loading.value = false;
  }
};

const onMenuItemClick = item => {
  keyword.value = item?.name || '';
  onSearch();
};

const onSearch = async () => {
  const value = String(keyword.value || '').trim();
  if (!value) {
    uni.showToast({ title: $t('system.aiSearchKeywordRequired'), icon: 'none', duration: 3000 });
    return;
  }

  loading.value = true;
  errorText.value = '';
  activeTab.value = 'qa';
  try {
    const res = await uni.$API.aiSearch.searchAiQaDemo({ keyword: value });
    qaList.value = Array.isArray(res?.data) ? res.data : [];
  } catch (e) {
    qaList.value = [];
    errorText.value = e?.message || $t('system.aiSearchSearchFail');
    uni.showToast({ title: errorText.value, icon: 'none', duration: 3000 });
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadAiMenus();
});
</script>

<style lang="scss" scoped>
.ai-page {
  padding: calc(var(--status-bar-height) + 16rpx) 32rpx calc(156rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background:
    radial-gradient(circle at 8% -2%, rgba(171, 211, 255, 0.9) 0, rgba(171, 211, 255, 0) 338rpx),
    radial-gradient(circle at 88% 2%, rgba(223, 214, 255, 0.75) 0, rgba(223, 214, 255, 0) 366rpx),
    linear-gradient(180deg, #f7fbff 0%, #f7f8fb 42%, #f5f6f8 100%);
}

.ai-page.qa-mode {
  background:
    radial-gradient(circle at 10% -2%, rgba(181, 215, 255, 0.92) 0, rgba(181, 215, 255, 0) 440rpx),
    radial-gradient(circle at 90% 8%, rgba(245, 222, 239, 0.72) 0, rgba(245, 222, 239, 0) 380rpx),
    linear-gradient(180deg, #f6fbff 0%, #ebf5ff 42%, #e9f3ff 100%);
}

.nav-bar {
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
}

.back-btn {
  width: 56rpx;
  height: 56rpx;
  position: relative;
  border-radius: 28rpx;
}

.back-btn::before {
  content: '';
  position: absolute;
  top: 16rpx;
  left: 17rpx;
  width: 20rpx;
  height: 20rpx;
  border-left: 5rpx solid #0b0d12;
  border-bottom: 5rpx solid #0b0d12;
  transform: rotate(45deg);
  border-radius: 2rpx;
}

.nav-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  color: #171b22;
  font-size: 36rpx;
  font-weight: 700;
  line-height: 48rpx;
  white-space: nowrap;
}

.nav-right {
  width: 84rpx;
  height: 56rpx;
  display: flex;
  justify-content: flex-end;
}

.nav-pill {
  width: 74rpx;
  height: 40rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.85);
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.64);
  box-shadow: 0 8rpx 24rpx rgba(49, 84, 128, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
}

.nav-dot {
  width: 7rpx;
  height: 7rpx;
  border-radius: 50%;
  background: #111827;
}

.search-shell {
  margin-top: 28rpx;
  border-radius: 30rpx;
  background:
    radial-gradient(circle at 0% 0%, rgba(30, 170, 255, 0.34), rgba(30, 170, 255, 0) 42%),
    radial-gradient(circle at 100% 100%, rgba(236, 91, 255, 0.26), rgba(236, 91, 255, 0) 38%);
  box-shadow: 0 22rpx 48rpx rgba(23, 88, 175, 0.12);
}

.search-panel {
  min-height: 200rpx;
  border: 2rpx solid transparent;
  border-radius: 30rpx;
  padding: 24rpx 20rpx 18rpx 24rpx;
  box-sizing: border-box;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.9) 100%) padding-box,
    linear-gradient(112deg, #14aaff 0%, #2d84ff 35%, #ed61ff 100%) border-box;
  box-shadow: inset 0 1rpx 0 rgba(255, 255, 255, 0.9);
}

.search-input {
  width: 100%;
  height: 64rpx;
  color: #242a33;
  font-size: 31rpx;
  line-height: 64rpx;
  font-weight: 500;
}

.search-input-placeholder {
  color: #9aa1ad;
}

.search-toolbar {
  margin-top: 32rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.deep-tag {
  height: 54rpx;
  padding: 0 24rpx;
  border-radius: 30rpx;
  background: linear-gradient(180deg, #f6f7fe 0%, #eceff8 100%);
  color: #303743;
  font-size: 26rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10rpx;
  box-shadow: inset 0 1rpx 0 rgba(255, 255, 255, 0.8);
}

.deep-atom {
  width: 24rpx;
  height: 24rpx;
  position: relative;
}

.atom-ring {
  position: absolute;
  top: 4rpx;
  left: 2rpx;
  width: 20rpx;
  height: 14rpx;
  border: 3rpx solid #8c7bff;
  border-radius: 50%;
  box-sizing: border-box;
}

.atom-ring-a {
  transform: rotate(45deg);
}

.atom-ring-b {
  transform: rotate(-45deg);
}

.search-btn {
  width: 126rpx;
  height: 58rpx;
  border-radius: 32rpx;
  background: linear-gradient(112deg, #20afff 0%, #1d64ff 100%);
  color: #fff;
  font-size: 26rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12rpx 24rpx rgba(29, 103, 255, 0.22);
}

.tabs {
  margin-top: 32rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.tab-item {
  height: 60rpx;
  min-width: 96rpx;
  padding: 0 24rpx;
  border-radius: 30rpx;
  color: #6f7d96;
  font-size: 30rpx;
  font-weight: 700;
  line-height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tab-item.active {
  background: rgba(231, 234, 240, 0.78);
  color: #1764ff;
}

.qa-tab {
  gap: 8rpx;
}

.qa-tab.active {
  color: #263a5f;
}

.qa-tab-icon {
  width: 32rpx;
  height: 32rpx;
}

.result-scroll {
  margin-top: 26rpx;
  height: calc(100vh - var(--status-bar-height) - 462rpx - env(safe-area-inset-bottom));
}

.state-wrap {
  padding-top: 120rpx;
  display: flex;
  justify-content: center;
}

.menu-card {
  overflow: hidden;
  border: 1rpx solid rgba(255, 255, 255, 0.82);
  border-radius: 18rpx;
  background: rgba(239, 245, 252, 0.86);
  box-shadow: 0 16rpx 36rpx rgba(45, 75, 112, 0.08);
}

.menu-item {
  height: 82rpx;
  padding: 0 24rpx 0 22rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
}

.menu-item+.menu-item::before {
  content: '';
  position: absolute;
  left: 72rpx;
  right: 24rpx;
  top: 0;
  height: 1rpx;
  background: rgba(138, 153, 176, 0.12);
}

.menu-left {
  min-width: 0;
  display: flex;
  align-items: center;
}

.menu-icon-wrap {
  width: 42rpx;
  height: 42rpx;
  margin-right: 10rpx;
  border-radius: 14rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}

.menu-icon {
  width: 32rpx;
  height: 32rpx;
}

.menu-name {
  color: #121d36;
  font-size: 30rpx;
  font-weight: 500;
  line-height: 40rpx;
}

.menu-arrow-wrap {
  width: 40rpx;
  height: 40rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.menu-arrow {
  color: #9aa5b2;
  font-size: 42rpx;
  line-height: 1;
}

.qa-list {
  display: flex;
  flex-direction: column;
  gap: 26rpx;
}

.qa-card {
  overflow: hidden;
  border: 1rpx solid rgba(255, 255, 255, 0.86);
  border-radius: 28rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(250, 252, 255, 0.88) 100%);
  padding: 36rpx 32rpx 38rpx;
  box-sizing: border-box;
  box-shadow: 0 16rpx 42rpx rgba(46, 87, 139, 0.08);
  position: relative;
}

.qa-card::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 2rpx;
  background: linear-gradient(90deg, rgba(31, 174, 255, 0.74), rgba(237, 97, 255, 0.42));
}

.qa-title-row {
  margin-bottom: 24rpx;
  display: flex;
  align-items: center;
}

.qa-icon {
  width: 34rpx;
  height: 34rpx;
  margin-right: 12rpx;
}

.qa-title {
  color: #1768ff;
  font-size: 30rpx;
  font-weight: 700;
  font-style: italic;
  line-height: 38rpx;
}

.qa-content {
  color: #12213d;
  font-size: 29rpx;
  line-height: 50rpx;
}

.empty-text,
.error-text {
  color: #7e889f;
  text-align: center;
  font-size: 28rpx;
  padding: 72rpx 0;
}

.error-text {
  color: #d95757;
}
</style>
