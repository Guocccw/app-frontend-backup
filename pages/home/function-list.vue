<template>
  <view class="function-list-page">
    <!-- 自定义导航栏 -->
    <custom-nav-bar :title="t('system.homeFunctionListNavTitle')" :show-back="!isEditing" :custom-left="isEditing"
      bg-color="transparent" :blur="false" @back="onNavBack">
      <template #left>
        <text v-if="isEditing" class="nav-cancel-text" @click="onCancelEdit">{{ t('common.cancel') }}</text>
      </template>
      <template #right>
        <text v-if="isEditing" class="nav-save-text" @click="onSaveEdit">{{ t('common.save') }}</text>
      </template>
    </custom-nav-bar>

    <view v-if="pageLoading" class="page-loading-wrap">
      <u-loading-icon mode="circle" size="40"></u-loading-icon>
    </view>

    <scroll-view v-else class="page-scroll" :scroll-y="!isDragging">
      <!-- 编辑模式提示文字 -->
      <text v-if="isEditing" class="edit-hint">{{ t('system.homeFunctionListDragHint') }}</text>

      <!-- 常用功能区域 -->
      <view class="common-section" id="common-section">
        <view class="section-header">
          <text class="section-title">{{ t('system.homeFeatureSectionTitle') }}</text>
          <text v-if="!isEditing" class="section-action" @click="onEnterEdit">{{ t('system.homeFunctionListEdit')
            }}</text>
        </view>
        <view class="common-card">
          <template v-for="(item, index) in commonFeatures" :key="item.key">
            <view :id="'common-slot-' + item.key" class="feature-item" :class="{
              'drag-source': isDragging && dragSourceIndex === index,
              'feature-item--fly-placeholder': item._flyPlaceholder,
              'feature-item--row-hit': isEditing && !item._flyPlaceholder,
            }" @click="onCommonItemClick(item, index)" @touchstart="onCommonTouchStart($event, item, index)"
              @touchmove.stop.prevent="onCommonTouchMove" @touchend="onCommonTouchEnd" @touchcancel="onCommonTouchEnd">
              <image class="feature-icon" :src="item.icon" mode="aspectFit" />
              <text class="feature-name app-menu-grid-label">{{ item.label }}</text>
              <!-- 编辑模式角标仅作暗示，整项可点移除 -->
              <image v-if="isEditing" class="remove-badge" src="/static/image/home-function-list/remove.png"
                mode="aspectFit" />
            </view>
            <!-- 分割线：编辑模式下第10项后显示 -->
            <view v-if="isEditing && commonFeatures.length > 10 && index === 9" class="divider-section">
              <view class="divider-line"></view>
              <text class="divider-text">{{ t('system.homeFunctionListSecondScreenHint') }}</text>
              <view class="divider-line"></view>
            </view>
          </template>
        </view>
      </view>

      <!-- Tab：getAuthorizedMenus4App 树 → 第一层子节点为 Tab，叶子为宫格 -->
      <view v-if="categoryTabs.length" class="tab-section">
        <!-- Tab 头部 -->
        <scroll-view class="tab-header" scroll-x :scroll-left="tabScrollLeft" scroll-with-animation>
          <view v-for="(tab, index) in categoryTabs" :key="tab.key" class="tab-item"
            :class="{ active: activeTab === tab.key }" @click="onTabClick(tab.key, index)">
            <text class="tab-text">{{ tab.label }}</text>
            <view v-if="activeTab === tab.key" class="tab-indicator"></view>
          </view>
        </scroll-view>

        <!-- Tab 内容区域 -->
        <swiper class="tab-swiper" :current="currentSwiperIndex" @change="onSwiperChange" :duration="300"
          :disable-touch="isEditing">
          <swiper-item v-for="category in categoryTabs" :key="category.key">
            <scroll-view class="tab-content" scroll-y>
              <view class="category-panel">
                <view class="category-title">{{ category.label }}</view>
                <view class="category-card">
                  <view v-for="item in category.features" :key="item.key" :id="'cat-feature-' + item.key"
                    class="feature-item" :class="{
                      'in-common': isEditing && commonFeatureKeys.has(item.key),
                      'feature-item--row-hit': isEditing && !commonFeatureKeys.has(item.key),
                    }" @tap="onCategoryItemClick(item)">
                    <image class="feature-icon" :src="item.icon" mode="aspectFit" />
                    <text class="feature-name app-menu-grid-label">{{ item.label }}</text>
                    <!-- 编辑模式角标仅作暗示，整项可点添加 -->
                    <image v-if="isEditing && !commonFeatureKeys.has(item.key)" class="add-badge"
                      src="/static/image/home-function-list/add.png" mode="aspectFit" />
                  </view>
                </view>
              </view>
            </scroll-view>
          </swiper-item>
        </swiper>
      </view>

      <view v-else class="tab-empty-wrap">
        <u-empty mode="list" :text="t('system.homeFunctionListAuthorizedEmpty')" margin-top="80"></u-empty>
      </view>

      <!-- 底部安全区域 -->
      <view class="safe-area-bottom"></view>
    </scroll-view>

    <!-- 长按排序：跟随手指的虚影 -->
    <view v-if="isDragging" class="drag-ghost" :style="{
      left: ghostPosition.x + 'px',
      top: ghostPosition.y + 'px'
    }">
      <image class="ghost-icon" :src="draggedItem?.icon" mode="aspectFit" />
      <text class="ghost-label app-menu-grid-label">{{ draggedItem?.label }}</text>
    </view>
    <!-- 加号飞入：从分类项飞向常用区槽位的虚影（transform 过渡） -->
    <view v-if="isFlyGhostVisible" class="fly-ghost" :style="flyGhostStyle" @transitionend="onFlyGhostTransitionEnd">
      <image class="ghost-icon" :src="flyGhostItem?.icon" mode="aspectFit" />
      <text class="ghost-label app-menu-grid-label">{{ flyGhostItem?.label }}</text>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { ref, computed, nextTick, getCurrentInstance as vueGetCurrentInstance } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  deskMenuRowsToFeatures,
  appAuthorizedTreeToCategoryTabs,
  buildLocalFallbackCategoryTabs,
  normalizeDeskMenusApiResult,
} from '@/utils/function-menu.js';
import { collectReportMenuNosFromAuthorizedTree } from '@/utils/desk-menu-split.js';
import {
  resolveDeskMenuNoForSave,
} from '@/config/desk-static-menu-no-map.js';
import {
  enrichDeskMenuFeatureItem,
  navigateAppFeaturePage,
} from '@/config/app-function-menu-registry.js';
import { fetchMenuTranslations } from '@/utils/i18n-remote-loader.js';
import { mergeRemoteMenuMessages } from '@/locale/index.js';

/** 加号飞入动画时长（ms），落在 300–450ms 区间 */
const FLY_DURATION_MS = 380;
/** 虚影收尾时先移出屏幕并等待一帧以上，再卸载节点，避免低端机残留最后一帧 */
const FLY_CLEANUP_DELAY_MS = 80;
/** 虚影与指尖/中心的偏移，与历史 drag-ghost 对齐 */
const GHOST_ANCHOR_OFFSET_X = 37.5;
const GHOST_ANCHOR_OFFSET_Y = 40;

const createFlyGhostResetStyle = () => ({
  left: '-9999px',
  top: '-9999px',
  opacity: 0,
  transform: 'translate3d(0px, 0px, 0)',
  transition: 'none',
});

const runNextFrame = callback => {
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(callback);
    return;
  }
  setTimeout(callback, 16);
};

const runDoubleFrame = callback => {
  runNextFrame(() => runNextFrame(callback));
};

const { t, te, locale } = useI18n();

/** 首屏接口聚合完成前展示 loading，避免空白闪烁 */
const pageLoading = ref(true);

// ==================== 编辑模式状态管理 ====================
const isEditing = ref(false);
const editBackup = ref([]);

// 计算属性：常用功能的key集合，用于判断下方图标是否已在常用中
const commonFeatureKeys = computed(() => {
  return new Set(commonFeatures.value.map(item => item.key));
});

// 进入编辑模式
const onEnterEdit = () => {
  // 深拷贝当前常用功能作为备份
  editBackup.value = JSON.parse(JSON.stringify(commonFeatures.value));
  isEditing.value = true;
  // 获取常用功能区域位置信息
  nextTick(() => {
    getCommonSectionRect();
  });
};

// 取消编辑
const onCancelEdit = () => {
  resetFlyAnimationState();
  // 恢复原状态
  commonFeatures.value = editBackup.value;
  isEditing.value = false;
  resetDragState();
};

// 保存编辑：覆盖式提交桌面偏好（sysMenu 须对应真实菜单；占位符 p1/e1 需在 config 中映射）
const onSaveEdit = async () => {
  // 动画未完成时禁止保存，避免桌面偏好与界面不一致
  if (isFlyAnimating.value) {
    showNoticeModal({
      title: t('system.homeFunctionListWaitFlyEnd'),
      icon: 'none',
      duration: 2000,
    });
    return;
  }

  const invalid = commonFeatures.value.some(item => {
    const hasId = item.id != null && item.id !== '';
    const menuNo = resolveDeskMenuNoForSave(item);
    return !hasId && !menuNo;
  });
  if (invalid) {
    showNoticeModal({
      title: t('system.homeFunctionListDeskMenuNoMissing'),
      icon: 'none',
      duration: 3000,
    });
    return;
  }

  const payload = commonFeatures.value.map((item, idx) => {
    const row = {
      sortOrder: idx + 1,
      subscribeType: 'DESKTOP',
      sysMenu: {},
    };
    if (item.id != null && item.id !== '') {
      row.sysMenu.id = item.id;
    }
    const menuNo = resolveDeskMenuNoForSave(item);
    if (menuNo) {
      row.sysMenu.menuNo = menuNo;
    }
    return row;
  });

  try {
    uni.showLoading({ title: t('common.loading'), mask: true });
    await uni.$API.login.setDeskMenus(payload, { subscribeType: 'DESKTOP' });
    uni.hideLoading();
    isEditing.value = false;
    resetDragState();
    showNoticeModal({ title: t('common.saveSuccess'), icon: 'success', duration: 3000 });
  } catch (e) {
    uni.hideLoading();
    console.warn('setDeskMenus failed', e);
    const apiErr = Array.isArray(e?.errors) ? e.errors[0] : null;
    const msg =
      apiErr?.errmsg ||
      e?.message ||
      e?.msg ||
      t('common.saveFail');
    showNoticeModal({ title: msg, icon: 'none', duration: 3000 });
  }
};

// 导航栏返回事件
const onNavBack = () => {
  // 编辑模式下点击返回箭头，执行取消逻辑
  if (isEditing.value) {
    return; // 不执行默认返回，由 left slot 的取消按钮处理
  }
  onBackClick();
};

// 返回上一页
const onBackClick = () => {
  uni.navigateBack();
};

// 常用功能列表（仅 getDeskMenus / setDeskMenus 与后端同步）
const commonFeatures = ref([]);

/** 底部分类：getAuthorizedMenus4App（TreeNode）；宫格项含真实 id/menuNo，可加入常用并 setDeskMenus */
const categoryTabs = ref([]);

// 当前激活的 Tab（有数据后切到首个）
const activeTab = ref('');
const tabScrollLeft = ref(0);
const currentSwiperIndex = ref(0);

// Tab 点击切换
const onTabClick = (key, index) => {
  if (isFlyAnimating.value || isFlyGhostVisible.value) {
    finishFlyAdd();
  }
  activeTab.value = key;
  currentSwiperIndex.value = index;
  // 计算滚动位置，使选中的 tab 居中显示
  const tabWidth = 80; // 每个 tab 大约宽度
  tabScrollLeft.value = index * tabWidth - 150;
};

// Swiper 滑动切换
const onSwiperChange = (e) => {
  if (isFlyAnimating.value || isFlyGhostVisible.value) {
    finishFlyAdd();
  }
  const index = e.detail.current;
  currentSwiperIndex.value = index;
  const tab = categoryTabs.value[index];
  if (tab) {
    activeTab.value = tab.key;
  }
  // 同步 Tab 滚动位置
  const tabWidth = 80;
  tabScrollLeft.value = index * tabWidth - 150;
};

// ==================== 常用功能区编辑功能 ====================
// 从常用功能中移除
const onRemoveCommon = (index) => {
  commonFeatures.value.splice(index, 1);
};

/** 长按拖动结束后会误触发一次 click，需跳过以免当成「点击移除」 */
const suppressCommonItemClick = ref(false);

// 常用功能项：编辑态点击整项移除；非编辑态进入功能
const onCommonItemClick = (item, index) => {
  if (isEditing.value) {
    if (item._flyPlaceholder) {
      return;
    }
    if (suppressCommonItemClick.value || isFlyAnimating.value) {
      return;
    }
    onRemoveCommon(index);
    return;
  }
  onFeatureClick(item);
};

/**
 * 编辑模式下从待选区添加：先插入不可见占位测量目标格，虚影飞完后再写入真实图标。
 * 收尾时先隐藏并移出屏幕，再卸载节点，降低移动端 WebView 合成层残留概率。
 */
const isFlyAnimating = ref(false);
const isFlyGhostVisible = ref(false);
const flyGhostItem = ref(null);
const pendingFlyItem = ref(null);
const flyGhostStyle = ref({
  ...createFlyGhostResetStyle(),
});
let flyEndFallbackTimer = null;
let flyCleanupTimer = null;
let flyAnimationToken = 0;

const nextFlyAnimationToken = () => {
  flyAnimationToken += 1;
  return flyAnimationToken;
};

const isCurrentFlyAnimation = token => token === flyAnimationToken;

const clearFlyEndFallback = () => {
  if (flyEndFallbackTimer != null) {
    clearTimeout(flyEndFallbackTimer);
    flyEndFallbackTimer = null;
  }
};

const clearFlyCleanup = () => {
  if (flyCleanupTimer != null) {
    clearTimeout(flyCleanupTimer);
    flyCleanupTimer = null;
  }
};

/** 取消编辑或复位时清理飞入动画状态，避免幽灵节点残留在数据中 */
const resetFlyAnimationState = () => {
  nextFlyAnimationToken();
  clearFlyEndFallback();
  clearFlyCleanup();
  pendingFlyItem.value = null;
  isFlyGhostVisible.value = false;
  flyGhostItem.value = null;
  isFlyAnimating.value = false;
  flyGhostStyle.value = createFlyGhostResetStyle();
  commonFeatures.value = commonFeatures.value.filter(row => !row._flyPlaceholder);
};

const finishFlyAdd = (token = flyAnimationToken) => {
  if (!isCurrentFlyAnimation(token)) {
    return;
  }
  const wasVisible = isFlyGhostVisible.value;
  const item = pendingFlyItem.value;
  clearFlyEndFallback();
  clearFlyCleanup();
  flyGhostStyle.value = createFlyGhostResetStyle();
  if (!wasVisible) {
    pendingFlyItem.value = null;
    flyGhostItem.value = null;
    isFlyAnimating.value = false;
    if (item && isEditing.value && !commonFeatureKeys.value.has(item.key)) {
      commonFeatures.value.push({ ...item });
    }
    return;
  }
  flyCleanupTimer = setTimeout(() => {
    flyCleanupTimer = null;
    if (!isCurrentFlyAnimation(token)) {
      return;
    }
    pendingFlyItem.value = null;
    isFlyGhostVisible.value = false;
    flyGhostItem.value = null;
    isFlyAnimating.value = false;
    flyGhostStyle.value = createFlyGhostResetStyle();
    if (item && isEditing.value && !commonFeatureKeys.value.has(item.key)) {
      commonFeatures.value.push({ ...item });
    }
  }, FLY_CLEANUP_DELAY_MS);
};

const onFlyGhostTransitionEnd = e => {
  const prop = e?.detail?.propertyName ?? e?.propertyName;
  if (prop && prop !== 'transform') {
    return;
  }
  finishFlyAdd();
};

const scheduleFlyEndFallback = token => {
  clearFlyEndFallback();
  flyEndFallbackTimer = setTimeout(() => {
    flyEndFallbackTimer = null;
    if (isFlyGhostVisible.value && isCurrentFlyAnimation(token)) {
      finishFlyAdd(token);
    }
  }, FLY_DURATION_MS + 160);
};

const playFlyAddAnimation = item => {
  const token = nextFlyAnimationToken();
  isFlyAnimating.value = true;
  pendingFlyItem.value = item;

  nextTick(() => {
    if (!isCurrentFlyAnimation(token)) {
      return;
    }
    const inst = getCurrentInstanceProxy();
    const query = uni.createSelectorQuery().in(inst);
    query.select(`#cat-feature-${item.key}`).boundingClientRect();
    query.select(`#common-slot-${item.key}`).boundingClientRect();
    query.exec(res => {
      if (!isCurrentFlyAnimation(token)) {
        return;
      }
      const catRect = res && res[0];
      const slotRect = res && res[1];
      const measureOk =
        catRect &&
        slotRect &&
        typeof catRect.width === 'number' &&
        catRect.width > 0 &&
        typeof slotRect.width === 'number' &&
        slotRect.width > 0;

      if (!measureOk) {
        commonFeatures.value = commonFeatures.value.filter(row => !row._flyPlaceholder);
        finishFlyAdd(token);
        return;
      }

      const startLeft = catRect.left + catRect.width / 2 - GHOST_ANCHOR_OFFSET_X;
      const startTop = catRect.top + catRect.height / 2 - GHOST_ANCHOR_OFFSET_Y;
      const endLeft = slotRect.left + slotRect.width / 2 - GHOST_ANCHOR_OFFSET_X;
      const endTop = slotRect.top + slotRect.height / 2 - GHOST_ANCHOR_OFFSET_Y;
      const dx = endLeft - startLeft;
      const dy = endTop - startTop;

      commonFeatures.value = commonFeatures.value.filter(row => !row._flyPlaceholder);
      flyGhostItem.value = item;
      flyGhostStyle.value = {
        left: `${startLeft}px`,
        top: `${startTop}px`,
        opacity: 0.55,
        transform: 'translate3d(0px, 0px, 0)',
        transition: 'none',
      };
      isFlyGhostVisible.value = true;
      scheduleFlyEndFallback(token);

      nextTick(() => {
        runDoubleFrame(() => {
          if (!isCurrentFlyAnimation(token) || !isFlyGhostVisible.value) {
            return;
          }
          flyGhostStyle.value = {
            ...flyGhostStyle.value,
            transition: `transform ${FLY_DURATION_MS}ms cubic-bezier(0.42, 0, 0.58, 1)`,
            transform: `translate3d(${dx}px, ${dy}px, 0)`,
          };
          scheduleFlyEndFallback(token);
        });
      });
    });
  });
};

const onAddCommonFromCategoryRow = item => {
  if (!isEditing.value) {
    return;
  }
  if (commonFeatureKeys.value.has(item.key)) {
    return;
  }
  if (isFlyAnimating.value) {
    return;
  }

  commonFeatures.value.push({ ...item, _flyPlaceholder: true });
  playFlyAddAnimation(item);
};

// 下方待选列表：编辑态点击整项添加；非编辑态进入功能
const onCategoryItemClick = item => {
  if (isEditing.value) {
    if (commonFeatureKeys.value.has(item.key)) {
      return;
    }
    onAddCommonFromCategoryRow(item);
    return;
  }
  onFeatureClick(item);
};

/**
 * 功能项点击：仅当 `menuNo` 命中 `config/app-function-menu-registry.js` 时跳转站内页；
 * 图标与跳转地址由该表补充，不再信任后端 menuHref（权限仍以接口菜单为准）。
 */
const onFeatureClick = item => {
  const developing = () => {
    showNoticeModal({
      title: t('system.homeFunctionListDeveloping', { name: item.label || '' }),
      icon: 'none',
      duration: 2000,
    });
  };

  if (!item.appRegistryMatched || !item.appNavigateUrl) {
    developing();
    return;
  }
  navigateAppFeaturePage(item.appNavigateUrl, developing);
};

// ==================== 拖动相关状态 ====================
const isDragging = ref(false);
const draggedItem = ref(null);
const dragSourceIndex = ref(-1);
const ghostPosition = ref({ x: 0, y: 0 });
const longPressTimer = ref(null);
const touchStartPos = ref({ x: 0, y: 0 });
const commonSectionRect = ref(null);

const getTouchPoint = e => {
  const touches = e?.touches || e?.changedTouches;
  return touches && touches[0] ? touches[0] : null;
};

// 重置拖动状态
const resetDragState = () => {
  isDragging.value = false;
  draggedItem.value = null;
  dragSourceIndex.value = -1;
  ghostPosition.value = { x: 0, y: 0 };
  if (longPressTimer.value) {
    clearTimeout(longPressTimer.value);
    longPressTimer.value = null;
  }
};

// 获取常用功能区域位置
const getCommonSectionRect = () => {
  const query = uni.createSelectorQuery().in(getCurrentInstance());
  query.select('#common-section').boundingClientRect(rect => {
    if (rect) {
      commonSectionRect.value = rect;
    }
  }).exec();
};

// ==================== 常用功能区拖动排序 ====================
const onCommonTouchStart = (e, item, index) => {
  if (!isEditing.value) return;

  const touch = getTouchPoint(e);
  if (!touch) return;
  touchStartPos.value = { x: touch.clientX, y: touch.clientY };
  dragSourceIndex.value = index;

  // 启动长按定时器（300ms）
  longPressTimer.value = setTimeout(() => {
    // 长按触发拖动
    isDragging.value = true;
    draggedItem.value = item;
    ghostPosition.value = { x: touch.clientX - 37.5, y: touch.clientY - 40 };
    // 更新缓存的位置信息
    updateCachedRects();
  }, 300);
};

const onCommonTouchMove = (e) => {
  if (!isEditing.value) return;

  const touch = getTouchPoint(e);
  if (!touch) return;

  // 如果移动距离过大，取消长按定时器
  const moveDistance = Math.sqrt(
    Math.pow(touch.clientX - touchStartPos.value.x, 2) +
    Math.pow(touch.clientY - touchStartPos.value.y, 2)
  );

  if (moveDistance > 10 && longPressTimer.value && !isDragging.value) {
    clearTimeout(longPressTimer.value);
    longPressTimer.value = null;
  }

  if (isDragging.value) {
    e.preventDefault();
    // 更新虚影位置
    ghostPosition.value = { x: touch.clientX - 37.5, y: touch.clientY - 40 };

    // 计算目标位置并实时交换
    const targetIndex = calculateTargetIndex(touch.clientX, touch.clientY);
    if (targetIndex !== -1 && targetIndex !== dragSourceIndex.value) {
      // 交换数组元素
      const temp = commonFeatures.value[dragSourceIndex.value];
      commonFeatures.value.splice(dragSourceIndex.value, 1);
      commonFeatures.value.splice(targetIndex, 0, temp);
      dragSourceIndex.value = targetIndex;
    }
  }
};

const onCommonTouchEnd = () => {
  if (!isEditing.value) return;

  const wasDragging = isDragging.value;

  // 清除长按定时器
  if (longPressTimer.value) {
    clearTimeout(longPressTimer.value);
    longPressTimer.value = null;
  }

  // 结束拖动；拖动结束后的 click 需忽略，否则会误触发移除
  if (wasDragging) {
    resetDragState();
    suppressCommonItemClick.value = true;
    setTimeout(() => {
      suppressCommonItemClick.value = false;
    }, 300);
  }
};

// 拖动目标索引缓存（用于实时排序）
let cachedFeatureRects = [];

// 更新缓存的矩形位置
const updateCachedRects = () => {
  const query = uni.createSelectorQuery().in(getCurrentInstance());
  query.selectAll('.common-card .feature-item').boundingClientRect(rects => {
    cachedFeatureRects = rects || [];
  }).exec();
};

// 计算拖动目标索引
const calculateTargetIndex = (clientX, clientY) => {
  // 使用缓存的位置信息
  for (let i = 0; i < cachedFeatureRects.length; i++) {
    const rect = cachedFeatureRects[i];
    if (
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom
    ) {
      return i;
    }
  }
  return -1;
};

// 获取当前实例（用于createSelectorQuery）
const getCurrentInstance = () => {
  // 在uni-app中，可以通过this获取，但在script setup中需要特殊处理
  // 这里使用一个简单的方法
  return getCurrentInstanceProxy();
};

// setup 阶段缓存组件实例，供后续拖拽/飞入动画测量节点位置使用。
const currentInstance = vueGetCurrentInstance();
const getCurrentInstanceProxy = () => {
  return currentInstance;
};

/**
 * 注册表仅补充 App 图标和跳转地址；菜单名保留后端国际化值或 menuName 回退值。
 */
const enrichFunctionListFeatureItem = item => ({
  ...enrichDeskMenuFeatureItem(item, t),
  label: item.label,
});

/**
 * 聚合常用菜单、APP 授权树与远程菜单翻译。
 * 菜单展示名优先使用 internationalKey 对应的翻译，
 * 兜底用 menu.menuNo 查翻译，仍未命中则用 menuName。
 */
const loadInitialData = async () => {
  pageLoading.value = true;
  try {
    // 并行拉取菜单数据 + 远程 i18n 语言包
    const [deskResult, treeResult, i18nResult] = await Promise.allSettled([
      uni.$API.login.getDeskMenus(),
      uni.$API.login.getAuthorizedMenus4App(),
      fetchMenuTranslations(locale.value),
    ]);

    // 将远程菜单翻译合并到 VueI18n
    if (i18nResult.status === 'fulfilled' && i18nResult.value) {
      mergeRemoteMenuMessages(i18nResult.value);
    } else if (i18nResult.status === 'rejected') {
      console.warn('[function-list] fetchMenuTranslations failed', i18nResult.reason);
    }

    let reportNoSet = null;
    if (treeResult.status === 'fulfilled') {
      const rootsEarly = Array.isArray(treeResult.value?.data)
        ? treeResult.value.data
        : [];
      reportNoSet = collectReportMenuNosFromAuthorizedTree(rootsEarly);
    }

    if (deskResult.status === 'fulfilled') {
      const deskRows = normalizeDeskMenusApiResult(deskResult.value);
      // 常用菜单以 getDeskMenus 为唯一数据源，避免前端固定项绕过后端授权与排序。
      commonFeatures.value = deskMenuRowsToFeatures(
        deskRows,
        reportNoSet,
        t,
        te
      ).map(enrichFunctionListFeatureItem);
    } else {
      console.warn('getDeskMenus failed', deskResult.reason);
      showNoticeModal({
        title: t('system.homeFeatureLoadFail'),
        icon: 'none',
        duration: 3000,
      });
      commonFeatures.value = [];
    }

    if (treeResult.status === 'fulfilled') {
      const roots = Array.isArray(treeResult.value?.data)
        ? treeResult.value.data
        : [];
      // 更多功能页同样更新授权菜单缓存，确保 AI 搜索能覆盖能源等非桌面常用菜单。
      uni.setStorageSync('aiSearchAuthorizedMenus', JSON.stringify(roots));
      categoryTabs.value = appAuthorizedTreeToCategoryTabs(
        roots,
        reportNoSet,
        t,
        te
      ).map(tab => ({
        ...tab,
        features: tab.features.map(enrichFunctionListFeatureItem),
      }));
      if (categoryTabs.value.length > 0) {
        activeTab.value = categoryTabs.value[0].key;
        currentSwiperIndex.value = 0;
      } else {
        activeTab.value = '';
      }
    } else {
      console.warn('getAuthorizedMenus4App failed, fallback to local menus', treeResult.reason);
      showNoticeModal({
        title: t('system.homeFunctionListAuthorizedLoadFail'),
        icon: 'none',
        duration: 3000,
      });
      // 接口失败兜底：展示本地注册表中的全部菜单
      categoryTabs.value = buildLocalFallbackCategoryTabs(t).map(tab => ({
        ...tab,
        features: tab.features.map(enrichFunctionListFeatureItem),
      }));
      if (categoryTabs.value.length > 0) {
        activeTab.value = categoryTabs.value[0].key;
        currentSwiperIndex.value = 0;
      } else {
        activeTab.value = '';
      }
    }
  } finally {
    pageLoading.value = false;
  }
};

// 首屏菜单聚合接口走页面生命周期，避免页面层用 mounted 承担拉数。
onLoad(() => {
  loadInitialData();
});

onHide(() => {
  resetFlyAnimationState();
  resetDragState();
});

onUnload(() => {
  resetFlyAnimationState();
  resetDragState();
});
</script>

<style lang="scss" scoped>
.function-list-page {
  --function-nav-bg-height: calc(var(--status-bar-height, 44px) + 44px);
  min-height: 100vh;
  background: linear-gradient(180deg,
      #C1D8FB 0,
      #F6F6F6 var(--function-nav-bg-height),
      #F6F6F6 100%);
  display: flex;
  flex-direction: column;
  gap: 0;
}

.page-loading-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.tab-empty-wrap {
  padding: 24px 12px 0;
}

// 导航栏文字样式
.nav-cancel-text {
  color: #7d8bbb;
  text-align: center;
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
}

.nav-save-text {
  display: inline-flex;
  padding: 2px 10px;
  justify-content: center;
  align-items: center;
  border-radius: 100px;
  border: 1px solid #1778FD;
  background: #1778FD;
  color: #fff;
  text-align: center;
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
}

.page-scroll {
  flex: 1;
  height: 0; // 重要：flex 子项需要设置 height: 0 才能正确收缩
  background: #F6F6F6;
}

.edit-hint {
  display: block;
  color: #999999;
  text-align: center;
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
  margin: 12px 0;
}

// 常用功能区域
.common-section {
  display: flex;
  padding: 12px;
  flex-direction: column;
  border-radius: 8px;
  background: #FFF;
  margin: 0 8px;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .section-title {
      height: 22px;
      color: #121e34;
      font-family: 'PingFangSC';
      font-size: 14px;
      font-style: normal;
      font-weight: 500;
      line-height: 22px;
    }

    .section-action {
      display: inline-flex;
      padding: 2px 10px;
      justify-content: center;
      align-items: center;
      border: 1px solid #d6deef;
      border-radius: 100px;
      color: #7d8bbb;
      font-family: "PingFang SC";
      font-size: 14px;
      font-weight: 400;
      line-height: 22px;
    }
  }

  // 顶部对齐：避免同行某格两行文案拉高后，其它格被交叉轴居中导致图标不齐
  .common-card {
    display: flex;
    justify-content: flex-start;
    align-items: flex-start;
    align-self: stretch;
    flex-wrap: wrap;
    gap: 16px 0;
  }

  // 分割线区域
  .divider-section {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px 0;

    .divider-line {
      flex: 1;
      height: 1px;
      background: #e5e5e5;
    }

    .divider-text {
      color: #999999;
      font-family: "PingFang SC";
      font-size: 13px;
      font-style: normal;
      font-weight: 400;
      line-height: 22px;
      padding: 0 12px;
      white-space: nowrap;
    }
  }
}

// 功能项样式
.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 20%;
  padding: 8px 0;
  position: relative;

  .feature-icon {
    width: 42px;
    height: 42px;
    margin-bottom: 12px;
  }

  .feature-name {
    align-self: stretch;
    color: #2f2f2f;
    text-align: center;
    font-family: 'PingFangSC';
    font-size: 12px;
    font-style: normal;
    font-weight: 400;
    line-height: 20px;
  }

  // 角标仅占位提示，点击由整项承接（避免单独绑定点触）
  .remove-badge,
  .add-badge {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 14px;
    height: 14px;
    z-index: 10;
    pointer-events: none;
  }

  // 已在常用中的样式
  &.in-common {
    opacity: 0.5;
    pointer-events: none;
  }

  // 拖动源元素样式
  &.drag-source {
    opacity: 0.3;
  }
}

// 飞入测量占位：仅占位测量 boundingClientRect，不可见不可点
.feature-item--fly-placeholder {
  opacity: 0;
  pointer-events: none;
}

// 编辑态整项可点：轻触反馈；H5 下指针与 hover 暗示可点
.feature-item--row-hit {
  box-sizing: border-box;
  border-radius: 6px;
  transition: background-color 0.15s ease;
}

.feature-item--row-hit:active {
  background-color: rgba(0, 111, 255, 0.08);
}

/* #ifdef H5 */
@media (hover: hover) {
  .feature-item--row-hit:hover {
    background-color: rgba(0, 111, 255, 0.06);
  }
}

.feature-item--row-hit {
  cursor: pointer;
}

/* #endif */

// 拖动虚影样式
.drag-ghost {
  position: fixed;
  z-index: 9999;
  opacity: 0.7;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 75px;

  .ghost-icon {
    width: 42px;
    height: 42px;
    margin-bottom: 12px;
  }

  .ghost-label {
    color: #2f2f2f;
    text-align: center;
    font-family: 'PingFangSC';
    font-size: 12px;
    font-weight: 400;
    line-height: 20px;
  }
}

// 加号飞入虚影（transform 由行内 transition 驱动）
.fly-ghost {
  position: fixed;
  z-index: 10000;
  opacity: 0.55;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 75px;

  .ghost-icon {
    width: 42px;
    height: 42px;
    margin-bottom: 12px;
  }

  .ghost-label {
    color: #2f2f2f;
    text-align: center;
    font-family: 'PingFangSC';
    font-size: 12px;
    font-weight: 400;
    line-height: 20px;
  }
}

// Tab 区域
.tab-section {
  padding: 12px;

  .tab-header {
    white-space: nowrap;
    margin-bottom: 16px;

    .tab-item {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      padding: 8px 14px;
      position: relative;

      .tab-text {
        color: #2f2f2f;
        font-family: 'PingFangSC';
        font-size: 16px;
        font-style: normal;
        font-weight: 400;
        line-height: 22px;
      }

      &.active {
        .tab-text {
          font-weight: 700;
        }

        .tab-indicator {
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 40px;
          height: 3px;
          background: #006fff;
          border-radius: 2px;
        }
      }
    }
  }

  .tab-swiper {
    height: 280px;
    border-radius: 8px;
    background: #FFF;
  }

  .tab-content {
    height: 100%;
    padding: 12px;
    width: auto !important;

    .category-panel {
      .category-title {
        color: #121e34;
        font-family: 'PingFangSC';
        font-size: 14px;
        font-style: normal;
        font-weight: 500;
        line-height: 22px;
        margin-bottom: 12px;
      }

      .category-card {
        display: flex;
        justify-content: flex-start;
        align-items: flex-start;
        align-self: stretch;
        border-radius: 8px;
        background: #fff;
        flex-wrap: wrap;
        gap: 16px 0;
      }
    }
  }
}

.safe-area-bottom {
  height: calc(20px + env(safe-area-inset-bottom));
}
</style>
