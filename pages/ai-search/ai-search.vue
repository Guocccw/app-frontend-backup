<template>
  <view class='ai-search-page'>
    <view class='topbar'>
      <view class='back-btn' @click='onBackClick'>‹</view>
      <text class='topbar-title'>{{ $t('system.aiSearchTitle') }}</text>
      <view class='topbar-right'></view>
    </view>

    <view class='search-panel'>
      <input
        v-model='keyword'
        class='search-input'
        :placeholder="$t('system.aiSearchInputPlaceholder')"
        placeholder-class='search-input-placeholder'
        confirm-type='search'
        @confirm='onSearch'
      />
      <view class='search-toolbar'>
        <view class='deep-tag'>{{ $t('system.aiSearchDeepAnalysis') }}</view>
        <view class='search-btn' @click='onSearch'>{{ $t('system.aiSearchSearch') }}</view>
      </view>
    </view>

    <view class='tabs-wrap'>
      <view
        class='tab-item'
        :class="{ active: activeTab === 'menu' }"
        @click='setActiveTab("menu")'
      >
        {{ $t('system.aiSearchTabMenu') }}
      </view>
      <view
        class='tab-item'
        :class="{ active: activeTab === 'qa' }"
        @click='setActiveTab("qa")'
      >
        {{ $t('system.aiSearchTabQa') }}
      </view>
    </view>

    <scroll-view class='result-scroll' scroll-y>
      <view v-if='loading' class='loading-wrap'>
        <up-loading-icon mode='circle'></up-loading-icon>
      </view>

      <view v-else-if='activeTab === "menu"' class='menu-card'>
        <view v-if='menuList.length === 0' class='empty-text'>
          {{ $t('system.aiSearchEmptyMenu') }}
        </view>
        <view
          v-for='item in menuList'
          v-else
          :key='item.id'
          class='menu-item'
          @click='onMenuItemClick(item)'
        >
          <view class='menu-left'>
            <text class='menu-dot'>✦</text>
            <text class='menu-name'>{{ item.name }}</text>
          </view>
          <text class='menu-arrow'>›</text>
        </view>
      </view>

      <view v-else class='qa-list'>
        <view v-if='errorText' class='error-text'>{{ errorText }}</view>
        <view v-else-if='qaList.length === 0' class='empty-text'>
          {{ $t('system.aiSearchEmptyQa') }}
        </view>
        <view v-for='item in qaList' v-else :key='item.id' class='qa-card'>
          <view class='qa-title-wrap'>
            <text class='qa-icon'>?</text>
            <text class='qa-title'>{{ item.title }}</text>
          </view>
          <text class='qa-content'>{{ item.content }}</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { $t } from '../../locale/index.js';

const activeTab = ref('menu');
const keyword = ref('');
const menuList = ref([]);
const qaList = ref([]);
const loading = ref(false);
const errorText = ref('');
const isSearched = ref(false);

const onBackClick = () => {
  uni.navigateBack();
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
    uni.$toast(e?.message || $t('system.aiSearchMenuLoadFail'), 3000);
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
    uni.$toast($t('system.aiSearchKeywordRequired'), 3000);
    return;
  }

  loading.value = true;
  errorText.value = '';
  activeTab.value = 'qa';
  try {
    /**
     * 关键数据流：统一通过 API 模块触发搜索，页面只处理状态切换和提示。
     * 这样后续替换真实接口时，只需要改 api/modules/ai-search.js。
     */
    const res = await uni.$API.aiSearch.searchAiQaDemo({ keyword: value });
    qaList.value = Array.isArray(res?.data) ? res.data : [];
    isSearched.value = true;
  } catch (e) {
    qaList.value = [];
    errorText.value = e?.message || $t('system.aiSearchSearchFail');
    uni.$toast(errorText.value, 3000);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadAiMenus();
});
</script>

<style lang='scss' scoped>
.ai-search-page {
  min-height: 100vh;
  background: #f5f6fa;
  padding: calc(var(--status-bar-height) + 12rpx) 16rpx calc(20rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.topbar {
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.back-btn {
  width: 44rpx;
  height: 44rpx;
  line-height: 40rpx;
  font-size: 44rpx;
  color: #111;
  text-align: left;
}

.topbar-title {
  font-size: 36rpx;
  color: #111;
  font-weight: 600;
}

.topbar-right {
  width: 44rpx;
  height: 44rpx;
}

.search-panel {
  margin-top: 10rpx;
  border: 1rpx solid #8a79ff;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.9);
  padding: 18rpx 20rpx 16rpx;
}

.search-input {
  width: 100%;
  height: 56rpx;
  font-size: 30rpx;
  color: #333;
}

.search-input-placeholder {
  color: #999;
}

.search-toolbar {
  margin-top: 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.deep-tag {
  height: 44rpx;
  padding: 0 20rpx;
  border-radius: 44rpx;
  background: rgba(183, 185, 209, 0.2);
  color: #333;
  font-size: 24rpx;
  line-height: 44rpx;
}

.search-btn {
  min-width: 92rpx;
  height: 44rpx;
  border-radius: 44rpx;
  padding: 0 20rpx;
  background: linear-gradient(-70deg, #185bff 1.4%, #179eff 89.8%);
  color: #fff;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tabs-wrap {
  margin-top: 20rpx;
  display: flex;
  gap: 8rpx;
}

.tab-item {
  height: 54rpx;
  min-width: 72rpx;
  padding: 0 20rpx;
  border-radius: 27rpx;
  color: rgba(38, 58, 95, 0.7);
  font-size: 30rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tab-item.active {
  background: rgba(38, 58, 95, 0.06);
  color: #263a5f;
}

.result-scroll {
  margin-top: 14rpx;
  height: calc(100vh - var(--status-bar-height) - 320rpx - env(safe-area-inset-bottom));
}

.loading-wrap {
  padding-top: 120rpx;
  display: flex;
  justify-content: center;
}

.menu-card {
  padding: 10rpx 14rpx;
  border-radius: 16rpx;
  background: rgba(237, 241, 248, 0.85);
}

.menu-item {
  height: 74rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.menu-left {
  display: flex;
  align-items: center;
}

.menu-dot {
  color: #8a79ff;
  font-size: 24rpx;
  margin-right: 10rpx;
}

.menu-name {
  color: #354059;
  font-size: 32rpx;
}

.menu-arrow {
  color: #9aa6bf;
  font-size: 32rpx;
}

.qa-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.qa-card {
  border-radius: 16rpx;
  background: rgba(237, 241, 248, 0.85);
  padding: 20rpx 16rpx;
}

.qa-title-wrap {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}

.qa-icon {
  width: 30rpx;
  height: 30rpx;
  border-radius: 50%;
  background: #1456f0;
  color: #fff;
  font-size: 22rpx;
  line-height: 30rpx;
  text-align: center;
  margin-right: 8rpx;
}

.qa-title {
  color: #1456f0;
  font-size: 32rpx;
  font-weight: 600;
}

.qa-content {
  color: #0a1631;
  font-size: 30rpx;
  line-height: 44rpx;
}

.empty-text,
.error-text {
  color: #7e889f;
  text-align: center;
  font-size: 28rpx;
  padding: 60rpx 0;
}

.error-text {
  color: #d95757;
}
</style>
