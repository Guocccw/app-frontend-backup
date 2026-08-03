<template>
  <u-popup
    :show="show"
    mode="bottom"
    round="24"
    :close-on-click-overlay="true"
    @close="onClose"
  >
    <view class="iap">
      <view class="iap-head">
        <view class="iap-back" @click="onClose">
          <u-icon name="arrow-left" size="36rpx" color="#2F2F2F" />
        </view>
        <text class="iap-head-title">{{
          $t('ehs.illegalAddRegionTitle')
        }}</text>
        <view class="iap-head-placeholder" />
      </view>

      <scroll-view
        v-if="navList.length > 1"
        class="iap-nav"
        scroll-x
        :show-scrollbar="false"
      >
        <view class="iap-nav-inner">
          <template
            v-for="(nav, index) in navList"
            :key="nav.menuId + '-' + index"
          >
            <text v-if="index > 0" class="iap-nav-sep">></text>
            <text
              class="iap-nav-item"
              :class="{ 'iap-nav-item--last': index === navList.length - 1 }"
              @click="onNavClick(nav, index)"
            >
              {{ nav.name }}
            </text>
          </template>
        </view>
      </scroll-view>

      <scroll-view class="iap-body" scroll-y :show-scrollbar="false">
        <view v-if="isLoading" class="iap-empty">{{ $t('common.loading') }}</view>
        <view v-else-if="!displayList.length" class="iap-empty">{{
          $t('ehs.illegalAddRegionEmpty')
        }}</view>
        <view v-else class="iap-list">
          <view
            v-for="item in displayList"
            :key="item.id"
            class="iap-cell"
            hover-class="iap-cell--hover"
            :hover-stay-time="100"
          >
            <view class="iap-cell-main" @click="onSelectItem(item)">
              <text
                class="iap-cell-name"
                :class="{ 'iap-cell-name--selected': isSelected(item) }"
              >
                {{ item.name }}
              </text>
            </view>
            <view
              v-if="item.children && item.children.length"
              class="iap-cell-next"
              @click.stop="onDrillDown(item)"
            >
              <text class="iap-cell-next-txt">{{
                $t('repair.serviceDeptPickerNextLevel')
              }}</text>
              <u-icon name="arrow-right" size="24rpx" color="#97a09c" />
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
  </u-popup>
</template>

<script setup>

import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';

const props = defineProps({
  show: { type: Boolean, default: false },
  selectedId: { type: [String, Number], default: '' },
});

const emit = defineEmits(['close', 'confirm']);
const { t } = useI18n();
const userStore = userInfoStore();

const isLoading = ref(false);
const displayList = ref([]);
const oriTree = ref([]);
const navList = ref([]);
let loadToken = 0;

const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);
const orgName = computed(
  () => userStore.userInfo?.orgUnit?.name || userStore.userInfo?.orgName || ''
);

const normalizeNode = node => ({
  id: node.id,
  name: node.name || node.areaName || '',
  children: (node.children || []).map(child => normalizeNode(child)),
});

const parseTree = data => {
  if (Array.isArray(data)) return data.map(normalizeNode);
  if (Array.isArray(data?.children)) return data.children.map(normalizeNode);
  if (data?.id) return [normalizeNode(data)];
  return [];
};

const isSelected = item =>
  String(item?.id || '') === String(props.selectedId || '');

const initNav = () => {
  navList.value = [
    {
      menuId: 0,
      name: orgName.value || t('repair.orgAccountPickerOrgRoot'),
    },
  ];
  displayList.value = oriTree.value;
};

const loadTree = async () => {
  if (!orgId.value) return;
  const token = ++loadToken;
  isLoading.value = true;
  try {
    const res = await API.common.getAreaTreeByOrg(orgId.value);
    if (token !== loadToken) return;
    oriTree.value = parseTree(res?.data ?? res);
    initNav();
  } catch (error) {
    console.warn('[illegal-area-picker] load failed:', error);
    oriTree.value = [];
    displayList.value = [];
    showNoticeModal({ title: t('ehs.illegalAddRegionLoadFail'), icon: 'none' });
  } finally {
    if (token === loadToken) isLoading.value = false;
  }
};

const onDrillDown = item => {
  if (!item?.children?.length) return;
  navList.value = [
    ...navList.value,
    { menuId: item.id, name: item.name, children: item.children },
  ];
  displayList.value = item.children;
};

const onNavClick = (nav, index) => {
  if (index === navList.value.length - 1) return;
  navList.value = navList.value.slice(0, index + 1);
  displayList.value =
    index === 0 ? oriTree.value : nav.children || oriTree.value;
};

const onSelectItem = item => {
  emit('confirm', { id: item.id, name: item.name });
};

const onClose = () => emit('close');

watch(
  () => props.show,
  visible => {
    if (visible) {
      loadTree();
    } else {
      loadToken += 1;
      displayList.value = [];
      oriTree.value = [];
      navList.value = [];
    }
  }
);
</script>

<style lang="scss" scoped>
.iap {
  height: 70vh;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
}

.iap-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 96rpx;
  padding: 0 24rpx;
}

.iap-back,
.iap-head-placeholder {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.iap-head-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #2f2f2f;
}

.iap-nav {
  white-space: nowrap;
  padding: 0 24rpx 16rpx;
}

.iap-nav-inner {
  display: inline-flex;
  align-items: center;
}

.iap-nav-sep {
  margin: 0 8rpx;
  color: #999;
}

.iap-nav-item {
  font-size: 24rpx;
  color: #006fff;
}

.iap-nav-item--last {
  color: #666;
}

.iap-body {
  flex: 1;
  height: 0;
  min-height: 0;
}

.iap-empty {
  padding: 80rpx 24rpx;
  text-align: center;
  color: #999;
  font-size: 28rpx;
}

.iap-cell {
  display: flex;
  align-items: center;
  padding: 28rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.iap-cell--hover {
  opacity: 0.9;
}

.iap-cell-main {
  flex: 1;
  min-width: 0;
}

.iap-cell-name {
  font-size: 28rpx;
  color: #333;
}

.iap-cell-name--selected {
  color: #006fff;
  font-weight: 500;
}

.iap-cell-next {
  display: flex;
  align-items: center;
  gap: 4rpx;
  padding-left: 16rpx;
}

.iap-cell-next-txt {
  font-size: 24rpx;
  color: #999;
}
</style>
