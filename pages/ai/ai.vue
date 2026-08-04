<template>
  <view class="ai-search-page">
    <custom-nav-bar
      :title="$t('system.aiSearchTitle')"
      :show-back="true"
      bg-color="transparent"
      :blur="false"
      @back="onNavBack"
    />

    <view class="ai-search-content">
      <view class="search-box">
        <image
          class="search-icon"
          src="/static/image/topbar/search.svg"
          mode="aspectFit"
        />
        <input
          v-model="keyword"
          class="search-input"
          :placeholder="$t('system.aiSearchInputPlaceholder')"
          placeholder-class="search-placeholder"
          confirm-type="search"
          @input="onKeywordInput"
          @confirm="focusSearch"
        />
        <view v-if="keyword" class="clear-button" @click="clearKeyword">
          <text class="clear-icon">×</text>
        </view>
      </view>

      <scroll-view class="result-scroll" scroll-y>
        <view v-if="isLoading" class="state-wrap">
          <up-loading-icon mode="circle"></up-loading-icon>
        </view>

        <template v-else>
          <view v-if="menuApplications.length" class="result-card menu-card">
            <text class="card-title">{{
              $t('system.aiSearchMenuApplications')
            }}</text>
            <view
              v-for="item in visibleMenuApplications"
              :key="item.key"
              class="menu-row"
              @click="openMenu(item)"
            >
              <image class="menu-icon" :src="item.icon" mode="aspectFit" />
              <view class="menu-info">
                <text class="menu-name"
                  ><text class="matched-text">{{ item.matchedPrefix }}</text
                  >{{ item.matchedSuffix }}</text
                >
                <text v-if="item.description" class="menu-description">{{
                  item.description
                }}</text>
              </view>
            </view>
            <view
              v-if="hasMoreMenuApplications"
              class="more-action"
              @click="showAllMenus = !showAllMenus"
            >
              <text>{{
                showAllMenus
                  ? $t('system.aiSearchCollapse')
                  : $t('system.aiSearchMore')
              }}</text>
              <text
                class="more-arrow"
                :class="{ 'more-arrow--up': showAllMenus }"
                >⌄</text
              >
            </view>
          </view>

          <view
            v-if="searchKeyword"
            class="result-card ai-question-card"
            @click="onAiQuestionClick"
          >
            <image
              class="assistant-icon"
              src="/static/image/ai-search/assistant.png"
              mode="aspectFit"
            />
            <view class="question-info">
              <view class="question-title">
                <text>{{ $t('system.aiSearchAskPrefix') }}</text>
                <text class="matched-text">{{ searchKeyword }}</text>
              </view>
              <text class="question-description">{{
                $t('system.aiSearchAskDescription')
              }}</text>
            </view>
          </view>

          <view
            v-if="reportApplications.length"
            class="result-card report-card"
          >
            <text class="card-title">{{
              $t('system.aiSearchReportApplications')
            }}</text>
            <view
              v-for="item in visibleReportApplications"
              :key="item.key"
              class="menu-row"
              @click="openMenu(item)"
            >
              <image class="menu-icon" :src="item.icon" mode="aspectFit" />
              <view class="menu-info">
                <text class="menu-name"
                  ><text class="matched-text">{{ item.matchedPrefix }}</text
                  >{{ item.matchedSuffix }}</text
                >
                <text v-if="item.description" class="menu-description">{{
                  item.description
                }}</text>
              </view>
            </view>
            <view
              v-if="hasMoreReportApplications"
              class="more-action"
              @click="showAllReports = !showAllReports"
            >
              <text>{{
                showAllReports
                  ? $t('system.aiSearchCollapse')
                  : $t('system.aiSearchMoreReports')
              }}</text>
              <text
                class="more-arrow"
                :class="{ 'more-arrow--up': showAllReports }"
                >⌄</text
              >
            </view>
          </view>

          <view
            v-if="!menuApplications.length && !reportApplications.length"
            class="empty-state"
          >
            <text>{{ $t('system.aiSearchEmptyMenu') }}</text>
          </view>
        </template>
      </scroll-view>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  APP_FUNCTION_MENU_REGISTRY,
  navigateAppFeaturePage,
} from '@/config/app-function-menu-registry.js';
import {
  isReportCenterDeskMenu,
  isReportLikeDeskMenu,
} from '@/utils/desk-menu-split.js';
import { resolveMenuI18nName } from '@/utils/function-menu.js';
import { userInfoStore } from '@/stores/user';

const { t, te } = useI18n();
const userStore = userInfoStore();
const keyword = ref('');
const searchKeyword = ref('');
const isLoading = ref(true);
const cachedMenus = ref([]);
const showAllMenus = ref(false);
const showAllReports = ref(false);
let searchTimer = null;

const normalizeText = value =>
  String(value || '')
    .trim()
    .toLowerCase();

const AI_MENU_ICON_PATHS = {
  dashboard: '/static/image/ai-search/menu-dashboard.png',
  monitor: '/static/image/ai-search/menu-monitor.png',
  reportAlarm: '/static/image/ai-search/report-alarm.png',
  report: '/static/image/ai-search/report-document.png',
};

/** 将权限树拍平；只保留叶子节点，目录不会被错误地当作可跳转的功能。 */
const collectCachedMenuLeaves = (nodes, result = []) => {
  if (!Array.isArray(nodes)) {
    return result;
  }

  nodes.forEach(node => {
    const data = node?.data && typeof node.data === 'object' ? node.data : node;
    const children = node?.children || data?.children || [];
    if (Array.isArray(children) && children.length) {
      collectCachedMenuLeaves(children, result);
      return;
    }
    if (
      data?.isValid !== false &&
      (data?.menuName || data?.shortName || data?.menuNo)
    ) {
      result.push(data);
    }
  });
  return result;
};

/** 仅读取登录时已落地的权限缓存，不在搜索页额外请求菜单接口。 */
const readCachedMenus = () => {
  try {
    const aiSearchCache = uni.getStorageSync('aiSearchAuthorizedMenus');
    const storageValue = uni.getStorageSync('menuPermissions');
    const source =
      Array.isArray(userStore.menuPermissions) &&
      userStore.menuPermissions.length
        ? userStore.menuPermissions
        : typeof aiSearchCache === 'string'
          ? JSON.parse(aiSearchCache)
          : typeof storageValue === 'string'
            ? JSON.parse(storageValue)
            : aiSearchCache || storageValue;
    const seenMenuNos = new Set();
    const cachedLeaves = collectCachedMenuLeaves(source).filter(item => {
      const menuNo = String(item.menuNo || item.id || '').trim();
      if (!menuNo || seenMenuNos.has(menuNo)) {
        return false;
      }
      seenMenuNos.add(menuNo);
      return true;
    });
    // 首次未进入首页时还没有授权树缓存，退回已登记的本地移动端菜单，保证能源等已落地页面可搜索。
    cachedMenus.value = cachedLeaves.length
      ? cachedLeaves
      : Object.entries(APP_FUNCTION_MENU_REGISTRY).map(([menuNo, entry]) => ({
          menuNo,
          menuName: entry.i18nKey ? t(entry.i18nKey) : menuNo,
        }));
  } catch (error) {
    console.warn('[ai-search] 读取菜单缓存失败', error);
    cachedMenus.value = [];
  } finally {
    isLoading.value = false;
  }
};

/** 设计稿中的图标按菜单语义分配；后端图标仍不参与，避免包外资源失效或风格不一致。 */
const resolveAiMenuIcon = (item, name, isReport) => {
  const text = `${name || ''}${item?.menuName || ''}${item?.menuNo || ''}`;
  if (isReport) {
    return /报警|alarm/i.test(text)
      ? AI_MENU_ICON_PATHS.reportAlarm
      : AI_MENU_ICON_PATHS.report;
  }
  return /看板|dashboard/i.test(text)
    ? AI_MENU_ICON_PATHS.dashboard
    : AI_MENU_ICON_PATHS.monitor;
};

const matchedMenus = computed(() => {
  const query = normalizeText(searchKeyword.value);
  return cachedMenus.value
    .map(item => {
      const menuNo = String(item.menuNo || item.id || '').trim();
      const registryItem = APP_FUNCTION_MENU_REGISTRY[menuNo];
      const name = registryItem?.i18nKey
        ? t(registryItem.i18nKey)
        : resolveMenuI18nName(item, t, te);
      const searchableText = normalizeText(
        [
          name,
          item.menuName,
          item.shortName,
          item.menuNo,
          item.menuDescription,
          item.description,
        ].join(' ')
      );
      if (query && !searchableText.includes(query)) {
        return null;
      }
      const index = query ? name.toLowerCase().indexOf(query) : -1;
      const matchedPrefix =
        index >= 0 ? name.slice(0, index + query.length) : '';
      const isReport =
        isReportCenterDeskMenu(item) || isReportLikeDeskMenu(item);
      return {
        key: String(item.id || item.uuid || menuNo),
        name,
        matchedPrefix,
        matchedSuffix: index >= 0 ? name.slice(index + query.length) : name,
        description: String(
          item.menuDescription || item.description || item.remark || ''
        ).trim(),
        icon: resolveAiMenuIcon(item, name, isReport),
        appNavigateUrl: registryItem?.pagePath || '',
        isReport,
      };
    })
    .filter(Boolean);
});

const menuApplications = computed(() =>
  matchedMenus.value.filter(item => !item.isReport)
);
const reportApplications = computed(() =>
  matchedMenus.value.filter(item => item.isReport)
);
const visibleMenuApplications = computed(() =>
  showAllMenus.value
    ? menuApplications.value
    : menuApplications.value.slice(0, 3)
);
const visibleReportApplications = computed(() =>
  showAllReports.value
    ? reportApplications.value
    : reportApplications.value.slice(0, 4)
);
const hasMoreMenuApplications = computed(
  () => menuApplications.value.length > 3
);
const hasMoreReportApplications = computed(
  () => reportApplications.value.length > 4
);

const onKeywordInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    searchKeyword.value = String(keyword.value || '').trim();
    showAllMenus.value = false;
    showAllReports.value = false;
  }, 180);
};

const clearKeyword = () => {
  keyword.value = '';
  searchKeyword.value = '';
  showAllMenus.value = false;
  showAllReports.value = false;
};

const focusSearch = () => {
  searchKeyword.value = String(keyword.value || '').trim();
};

const openMenu = item => {
  if (!item?.appNavigateUrl) {
    showNoticeModal({
      title: t('system.aiSearchDeveloping'),
      icon: 'none',
      duration: 2000,
    });
    return;
  }
  navigateAppFeaturePage(item.appNavigateUrl, () => {
    showNoticeModal({
      title: t('system.aiSearchOpenFail'),
      icon: 'none',
      duration: 2000,
    });
  });
};

const onAiQuestionClick = () => {
  showNoticeModal({
    title: t('system.aiSearchAskPending'),
    icon: 'none',
    duration: 2000,
  });
};

const onNavBack = () => {
  if (getCurrentPages().length > 1) {
    uni.navigateBack();
    return;
  }
  uni.switchTab({ url: '/pages/home/home' });
};

onLoad(readCachedMenus);
onShow(readCachedMenus);
onUnload(() => clearTimeout(searchTimer));
</script>

<style lang="scss" scoped>
.ai-search-page {
  width: 100%;
  height: 100vh;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: $aiSearchPageBg;
}

:deep(.nav-wrapper) {
  flex: 0 0 auto;
}

.ai-search-content {
  height: 0;
  min-height: 0;
  flex: 1 1 auto;
  padding: $aiSearchPageGap $left-right-gap
    calc($aiSearchBottomGap + env(safe-area-inset-bottom));
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.search-box {
  flex: 0 0 auto;
  min-height: $aiSearchInputHeight;
  padding: 0 $aiSearchInputPadding;
  border: $aiSearchBorderWidth solid transparent;
  border-radius: $aiSearchCardRadius;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  background:
    linear-gradient($appLightBgColor, $appLightBgColor) padding-box,
    $aiSearchBorderGradient border-box;
  box-shadow: $aiSearchInputShadow;
}

.search-icon {
  width: $aiSearchIconSize;
  height: $aiSearchIconSize;
  margin-right: $aiSearchIconGap;
}

.search-input {
  min-width: 0;
  flex: 1;
  color: $textColor;
  font-size: $aiSearchInputFontSize;
}

.search-placeholder {
  color: $textLighterColor;
}

.clear-button {
  width: $aiSearchClearSize;
  height: $aiSearchClearSize;
  border-radius: $uni-border-radius-circle;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $aiSearchClearBg;
}

.clear-icon {
  color: $textLighterColor;
  font-size: $aiSearchClearFontSize;
  line-height: 1;
}

.result-scroll {
  width: 100%;
  height: 0;
  min-height: 0;
  flex: 1 1 auto;
  margin-top: $aiSearchSectionGap;
  overflow: hidden;
  overscroll-behavior: contain;
}

.result-card {
  padding: $aiSearchCardPadding;
  border: $aiSearchCardBorderWidth solid $appLightBgColor;
  border-radius: $aiSearchCardRadius;
  box-sizing: border-box;
  background: $aiSearchCardBg;
}

.menu-card {
  display: flex;
  flex-direction: column;
  gap: $aiSearchMenuGap;
}

.card-title {
  color: $textColor;
  font-size: $aiSearchTitleFontSize;
  font-weight: $aiSearchTitleWeight;
}

.menu-row {
  min-width: 0;
  display: flex;
  align-items: center;
}

.menu-icon {
  width: $aiSearchMenuIconSize;
  height: $aiSearchMenuIconSize;
  margin-right: $aiSearchIconGap;
  padding: $aiSearchMenuIconPadding;
  border-radius: $aiSearchMenuIconRadius;
  box-sizing: border-box;
  background: $aiSearchMenuIconBg;
  flex: 0 0 auto;
}

.menu-info,
.question-info {
  min-width: 0;
  flex: 1;
}

.menu-name,
.menu-description,
.question-description {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.menu-name,
.question-title {
  color: $textColor;
  font-size: $aiSearchMenuNameFontSize;
}

.matched-text,
.more-action {
  color: $mainColor;
}

.menu-description,
.question-description {
  margin-top: $aiSearchDescriptionGap;
  color: $textLighterColor;
  font-size: $aiSearchDescriptionFontSize;
}

.more-action {
  align-self: center;
  display: flex;
  align-items: center;
  font-size: $aiSearchMoreFontSize;
}

.more-arrow {
  margin-left: $aiSearchArrowGap;
  font-size: $aiSearchArrowFontSize;
  line-height: 1;
}

.more-arrow--up {
  transform: rotate(180deg);
}

.ai-question-card {
  margin-top: $aiSearchSectionGap;
  display: flex;
  align-items: center;
  gap: $aiSearchQuestionGap;
}

.assistant-icon {
  width: $aiSearchAssistantSize;
  height: $aiSearchAssistantSize;
  flex: 0 0 auto;
}

.report-card {
  margin-top: $aiSearchSectionGap;
  display: flex;
  flex-direction: column;
  gap: $aiSearchReportGap;
}

.empty-state,
.state-wrap {
  min-height: $aiSearchEmptyHeight;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $textLighterColor;
  font-size: $uni-font-size-base;
}
</style>
