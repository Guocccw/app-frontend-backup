<template>
  <view class="function-list-page">
    <!-- 自定义导航栏 -->
    <view class="custom-nav-bar">
      <!-- 左侧：返回箭头或取消文字 -->
      <view class="nav-left">
        <view v-if="!isEditing" class="nav-back" @click="onBackClick">
          <uni-icons type="left" size="20" color="#000000"></uni-icons>
        </view>
        <text v-else class="nav-cancel" @click="onCancelEdit">取消</text>
      </view>
      <view class="nav-title">更多功能</view>
      <!-- 右侧：保存按钮或占位 -->
      <view class="nav-right">
        <text v-if="isEditing" class="nav-save" @click="onSaveEdit">保存</text>
        <view v-else class="nav-placeholder"></view>
      </view>
    </view>

    <scroll-view class="page-scroll" scroll-y>
      <!-- 常用功能区域 -->
      <view class="common-section" id="common-section">
        <view class="section-header">
          <text class="section-title">常用功能</text>
          <text v-if="!isEditing" class="section-action" @click="onEnterEdit">编辑</text>
        </view>
        <!-- 编辑模式提示文字 -->
        <text v-if="isEditing" class="edit-hint">拖动可调整位置</text>
        <view class="common-card">
          <template v-for="(item, index) in commonFeatures" :key="item.key">
            <view class="feature-item"
              :class="{ 'drag-source': isDragging && dragSourceIndex === index && dragSourceType === 'common' }"
              @click="onCommonItemClick(item, index)" @touchstart="onCommonTouchStart($event, item, index)"
              @touchmove="onCommonTouchMove" @touchend="onCommonTouchEnd">
              <image class="feature-icon" :src="item.icon" mode="aspectFit" />
              <text class="feature-name">{{ item.label }}</text>
              <!-- 编辑模式减号badge -->
              <image v-if="isEditing" class="remove-badge" src="/static/image/home-function-list/remove.png"
                mode="aspectFit" @click.stop="onRemoveCommon(index)" />
            </view>
            <!-- 分割线：编辑模式下第10项后显示 -->
            <view v-if="isEditing && commonFeatures.length > 10 && index === 9" class="divider-section">
              <view class="divider-line"></view>
              <text class="divider-text">首屏暂只支持 10个，以下为第二屏</text>
              <view class="divider-line"></view>
            </view>
          </template>
        </view>
      </view>

      <!-- Tab 滑动区域 -->
      <view class="tab-section">
        <!-- Tab 头部 -->
        <scroll-view class="tab-header" scroll-x :scroll-left="tabScrollLeft" scroll-with-animation>
          <view v-for="(tab, index) in categoryTabs" :key="tab.key" class="tab-item"
            :class="{ active: activeTab === tab.key }" @click="onTabClick(tab.key, index)">
            <text class="tab-text">{{ tab.label }}</text>
            <view v-if="activeTab === tab.key" class="tab-indicator"></view>
          </view>
        </scroll-view>

        <!-- Tab 内容区域 -->
        <swiper class="tab-swiper" :current="currentSwiperIndex" @change="onSwiperChange" :duration="300">
          <swiper-item v-for="category in categoryTabs" :key="category.key">
            <scroll-view class="tab-content" scroll-y>
              <view class="category-panel">
                <view class="category-title">{{ category.label }}</view>
                <view class="category-card">
                  <view v-for="item in category.features" :key="item.key" class="feature-item" :class="{
                    'in-common': isEditing && commonFeatureKeys.has(item.key),
                    'drag-source': isDragging && draggedItem && draggedItem.key === item.key && dragSourceType === 'category'
                  }" @click="onCategoryItemClick(item)" @touchstart="onCategoryTouchStart($event, item)"
                    @touchmove="onCategoryTouchMove" @touchend="onCategoryTouchEnd">
                    <image class="feature-icon" :src="item.icon" mode="aspectFit" />
                    <text class="feature-name">{{ item.label }}</text>
                    <!-- 编辑模式加号badge -->
                    <image v-if="isEditing && !commonFeatureKeys.has(item.key)" class="add-badge"
                      src="/static/image/home-function-list/add.png" mode="aspectFit" @click.stop="onAddCommon(item)" />
                  </view>
                </view>
              </view>
            </scroll-view>
          </swiper-item>
        </swiper>
      </view>

      <!-- 底部安全区域 -->
      <view class="safe-area-bottom"></view>
    </scroll-view>

    <!-- 拖动虚影 -->
    <view v-if="isDragging" class="drag-ghost" :style="{
      left: ghostPosition.x + 'px',
      top: ghostPosition.y + 'px'
    }">
      <image class="ghost-icon" :src="draggedItem?.icon" mode="aspectFit" />
      <text class="ghost-label">{{ draggedItem?.label }}</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, getCurrentInstance as vueGetCurrentInstance } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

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
  // 恢复原状态
  commonFeatures.value = editBackup.value;
  isEditing.value = false;
  resetDragState();
};

// 保存编辑
const onSaveEdit = () => {
  // TODO: 这里可以添加保存到后端的逻辑
  isEditing.value = false;
  resetDragState();
  uni.$toast('保存成功', 3000);
};

// 返回上一页
const onBackClick = () => {
  uni.navigateBack();
};

// 常用功能列表
const commonFeatures = ref([

]);

// Tab 分类数据
const categoryTabs = ref([
  {
    key: 'production',
    label: '生产管理',
    features: [
      { key: 'p1', label: '设备看板', icon: '/static/image/menu/feature-1.png' },
      { key: 'p2', label: '设备报表', icon: '/static/image/menu/feature-2.png' },
      { key: 'p3', label: '设备保养', icon: '/static/image/menu/feature-3.png' },
      { key: 'p4', label: '隐患管理', icon: '/static/image/menu/feature-4.png' },
      { key: 'p5', label: '设备报警', icon: '/static/image/menu/feature-5.png' },
      { key: 'p6', label: '设备维修', icon: '/static/image/menu/feature-6.png' },
      { key: 'p7', label: '设备驾驶舱', icon: '/static/image/menu/feature-7.png' },
      { key: 'p8', label: '生产监控', icon: '/static/image/menu/feature-8.png' },
      { key: 'p9', label: '生产看板', icon: '/static/image/menu/feature-9.png' },
      { key: 'p10', label: '交接班', icon: '/static/image/menu/feature-10.png' },
    ],
  },
  {
    key: 'energy',
    label: '能源管理',
    features: [
      { key: 'e1', label: '能耗看板', icon: '/static/image/menu/feature-1.png' },
      { key: 'e2', label: '能耗报表', icon: '/static/image/menu/feature-2.png' },
      { key: 'e3', label: '能效分析', icon: '/static/image/menu/feature-3.png' },
      { key: 'e4', label: '用能监测', icon: '/static/image/menu/feature-4.png' },
      { key: 'e5', label: '节能管理', icon: '/static/image/menu/feature-5.png' },
    ],
  },
  {
    key: 'device',
    label: '设备管理',
    features: [
      { key: 'd1', label: '设备台账', icon: '/static/image/menu/feature-6.png' },
      { key: 'd2', label: '设备点检', icon: '/static/image/menu/feature-7.png' },
      { key: 'd3', label: '设备保养', icon: '/static/image/menu/feature-8.png' },
      { key: 'd4', label: '设备维修', icon: '/static/image/menu/feature-9.png' },
      { key: 'd5', label: '备件管理', icon: '/static/image/menu/feature-10.png' },
    ],
  },
  {
    key: 'quality',
    label: '质量管理',
    features: [
      { key: 'q1', label: '质量看板', icon: '/static/image/menu/feature-1.png' },
      { key: 'q2', label: '质检管理', icon: '/static/image/menu/feature-2.png' },
      { key: 'q3', label: '质量追溯', icon: '/static/image/menu/feature-3.png' },
      { key: 'q4', label: '不合格品', icon: '/static/image/menu/feature-4.png' },
      { key: 'q5', label: '质量报表', icon: '/static/image/menu/feature-5.png' },
    ],
  },
]);

// 当前激活的 Tab
const activeTab = ref('production');
const tabScrollLeft = ref(0);
const currentSwiperIndex = ref(0);

// Tab 点击切换
const onTabClick = (key, index) => {
  activeTab.value = key;
  currentSwiperIndex.value = index;
  // 计算滚动位置，使选中的 tab 居中显示
  const tabWidth = 80; // 每个 tab 大约宽度
  tabScrollLeft.value = index * tabWidth - 150;
};

// Swiper 滑动切换
const onSwiperChange = (e) => {
  const index = e.detail.current;
  currentSwiperIndex.value = index;
  activeTab.value = categoryTabs.value[index].key;
  // 同步 Tab 滚动位置
  const tabWidth = 80;
  tabScrollLeft.value = index * tabWidth - 150;
};

// ==================== 常用功能区编辑功能 ====================
// 从常用功能中移除
const onRemoveCommon = (index) => {
  commonFeatures.value.splice(index, 1);
};

// 常用功能项点击（非编辑模式）
const onCommonItemClick = (item, index) => {
  if (isEditing.value) {
    // 编辑模式下，短按不触发点击，只用于触发拖动
    return;
  }
  onFeatureClick(item);
};

// 添加到常用功能
const onAddCommon = (item) => {
  if (commonFeatureKeys.value.has(item.key)) {
    return;
  }
  commonFeatures.value.push({ ...item });
};

// 下方模块项点击
const onCategoryItemClick = (item) => {
  if (isEditing.value) {
    // 编辑模式下，如果已在常用中则不响应点击
    if (commonFeatureKeys.value.has(item.key)) {
      return;
    }
    // 否则添加
    onAddCommon(item);
    return;
  }
  onFeatureClick(item);
};

// 功能项点击（通用）
const onFeatureClick = (item) => {
  console.log('Feature clicked:', item);
  uni.$toast(`点击了: ${item.label}`, 3000);
};

// ==================== 拖动相关状态 ====================
const isDragging = ref(false);
const draggedItem = ref(null);
const dragSourceIndex = ref(-1);
const dragSourceType = ref(''); // 'common' 或 'category'
const ghostPosition = ref({ x: 0, y: 0 });
const longPressTimer = ref(null);
const touchStartPos = ref({ x: 0, y: 0 });
const commonSectionRect = ref(null);

// 重置拖动状态
const resetDragState = () => {
  isDragging.value = false;
  draggedItem.value = null;
  dragSourceIndex.value = -1;
  dragSourceType.value = '';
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

  const touch = e.touches[0];
  touchStartPos.value = { x: touch.clientX, y: touch.clientY };
  dragSourceIndex.value = index;
  dragSourceType.value = 'common';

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

  const touch = e.touches[0];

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

  // 清除长按定时器
  if (longPressTimer.value) {
    clearTimeout(longPressTimer.value);
    longPressTimer.value = null;
  }

  // 结束拖动
  if (isDragging.value) {
    resetDragState();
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

// ==================== 下方模块拖动到常用区 ====================
const onCategoryTouchStart = (e, item) => {
  if (!isEditing.value) return;
  // 已在常用中的不能拖动
  if (commonFeatureKeys.value.has(item.key)) return;

  const touch = e.touches[0];
  touchStartPos.value = { x: touch.clientX, y: touch.clientY };
  dragSourceType.value = 'category';

  // 启动长按定时器
  longPressTimer.value = setTimeout(() => {
    isDragging.value = true;
    draggedItem.value = item;
    ghostPosition.value = { x: touch.clientX - 37.5, y: touch.clientY - 40 };
  }, 300);
};

const onCategoryTouchMove = (e) => {
  if (!isEditing.value) return;

  const touch = e.touches[0];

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
    ghostPosition.value = { x: touch.clientX - 37.5, y: touch.clientY - 40 };
  }
};

const onCategoryTouchEnd = (e) => {
  if (!isEditing.value) return;

  // 清除长按定时器
  if (longPressTimer.value) {
    clearTimeout(longPressTimer.value);
    longPressTimer.value = null;
  }

  if (isDragging.value && draggedItem.value) {
    const touch = e.changedTouches[0];

    // 实时获取常用功能区位置（解决区域位置可能变化的问题）
    const query = uni.createSelectorQuery().in(getCurrentInstance());
    query.select('#common-section').boundingClientRect(rect => {
      if (rect) {
        const isInCommonArea =
          touch.clientX >= rect.left &&
          touch.clientX <= rect.right &&
          touch.clientY >= rect.top &&
          touch.clientY <= rect.bottom;

        if (isInCommonArea && !commonFeatureKeys.value.has(draggedItem.value.key)) {
          // 添加到常用功能
          commonFeatures.value.push({ ...draggedItem.value });
        }
      }
    }).exec();
  }

  resetDragState();
};

// 获取当前实例（用于createSelectorQuery）
const getCurrentInstance = () => {
  // 在uni-app中，可以通过this获取，但在script setup中需要特殊处理
  // 这里使用一个简单的方法
  return getCurrentInstanceProxy();
};

// 简单的实例代理
let currentInstance = null;
const getCurrentInstanceProxy = () => {
  return currentInstance;
};

// 在onMounted中设置实例
onMounted(() => {
  currentInstance = vueGetCurrentInstance();
});
</script>

<style lang="scss" scoped>
.function-list-page {
  min-height: 100vh;
  background: #f5f5f5;
}

// 自定义导航栏
.custom-nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 44px;
  padding: 0 16px;
  background: #ffffff;
  position: relative;

  .nav-left {
    width: 60px;
    display: flex;
    align-items: center;

    .nav-back {
      width: 40px;
      height: 44px;
      display: flex;
      align-items: center;
      justify-content: flex-start;
    }

    .nav-cancel {
      color: #2f2f2f;
      font-family: 'PingFangSC';
      font-size: 16px;
      font-weight: 400;
    }
  }

  .nav-title {
    color: #000000;
    font-family: 'PingFangSC';
    font-size: 17px;
    font-style: normal;
    font-weight: 500;
    line-height: normal;
    opacity: 0.9;
  }

  .nav-right {
    width: 60px;
    display: flex;
    align-items: center;
    justify-content: flex-end;

    .nav-save {
      color: #006fff;
      font-family: 'PingFangSC';
      font-size: 16px;
      font-weight: 400;
    }
  }

  .nav-placeholder {
    width: 40px;
  }
}

.page-scroll {
  height: calc(100vh - 44px - env(safe-area-inset-top));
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
      color: #006fff;
      font-family: 'PingFangSC';
      font-size: 14px;
      font-weight: 400;
    }
  }

  // 编辑提示文字
  .edit-hint {
    align-self: stretch;
    color: #999999;
    text-align: center;
    font-family: "PingFang SC";
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 22px;
    margin-bottom: 12px;
  }

  .common-card {
    display: flex;
    justify-content: flex-start;
    align-items: center;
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

  // 减号badge（常用功能区编辑模式）
  .remove-badge {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 14px;
    height: 14px;
    z-index: 10;
  }

  // 加号badge（下方模块区编辑模式）
  .add-badge {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 14px;
    height: 14px;
    z-index: 10;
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
          width: 24px;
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
        align-items: center;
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
