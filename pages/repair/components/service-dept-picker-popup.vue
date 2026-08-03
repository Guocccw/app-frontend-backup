<template>
  <u-popup
    :show="show"
    mode="bottom"
    round="24"
    :close-on-click-overlay="true"
    @close="onClose"
  >
    <view class="sdp">
      <view class="sdp-head">
        <view
          class="sdp-back"
          hover-class="sdp-back--hover"
          :hover-stay-time="100"
          @click="onClose"
        >
          <u-icon name="arrow-left" size="36rpx" :color="REPAIR_THEME.iconDark" />
        </view>
        <text class="sdp-head-title">{{ headTitle }}</text>
        <view class="sdp-head-placeholder" />
      </view>

      <scroll-view
        v-if="isDeptMode && navList.length > 1"
        class="sdp-nav"
        scroll-x
        :show-scrollbar="false"
      >
        <view class="sdp-nav-inner">
          <template
            v-for="(nav, index) in navList"
            :key="nav.menuId + '-' + index"
          >
            <text v-if="index > 0" class="sdp-nav-sep">></text>
            <text
              class="sdp-nav-item"
              :class="{ 'sdp-nav-item--last': index === navList.length - 1 }"
              @click="onNavClick(nav, index)"
            >
              {{ nav.name }}
            </text>
          </template>
        </view>
      </scroll-view>

      <view class="sdp-gap" />

      <scroll-view class="sdp-body" scroll-y :show-scrollbar="false">
        <view v-if="isLoading" class="sdp-empty">{{
          $t('common.loading')
        }}</view>
        <view v-else-if="!displayList.length" class="sdp-empty">{{
          $t('repair.serviceDeptPickerEmpty')
        }}</view>
        <view v-else class="sdp-list">
          <view
            v-for="item in displayList"
            :key="item.id"
            class="sdp-cell"
            hover-class="sdp-cell--hover"
            :hover-stay-time="100"
          >
            <view class="sdp-cell-main" @click="onSelectItem(item)">
              <text
                class="sdp-cell-name"
                :class="{ 'sdp-cell-name--selected': isSelected(item) }"
              >
                {{ item.name }}
              </text>
            </view>
            <view
              v-if="isDeptMode && item.children && item.children.length"
              class="sdp-cell-next"
              hover-class="sdp-cell-next--hover"
              :hover-stay-time="100"
              @click.stop="onDrillDown(item)"
            >
              <text class="sdp-cell-next-txt">{{
                $t('repair.serviceDeptPickerNextLevel')
              }}</text>
              <u-icon name="arrow-right" size="24rpx" :color="REPAIR_THEME.iconArrow" />
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
  </u-popup>
</template>

<script setup>

import { REPAIR_THEME } from '../utils/repair-theme.js';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  /** dept=内部部门树，supplier=委外供应商 */
  mode: {
    type: String,
    default: 'dept',
  },
  selectedId: {
    type: [String, Number],
    default: '',
  },
});

const emit = defineEmits(['close', 'confirm']);

const { t } = useI18n();
const userStore = userInfoStore();

const isLoading = ref(false);
const displayList = ref([]);
const oriTree = ref([]);
const navList = ref([]);

let loadToken = 0;

const userInfo = computed(() => userStore.userInfo || {});
const orgId = computed(
  () =>
    userInfo.value.currentOrgId ||
    userInfo.value.orgUnit?.id ||
    userInfo.value.orgId ||
    ''
);
const orgName = computed(
  () =>
    userInfo.value.currentOrgName ||
    userInfo.value.orgUnit?.name ||
    userInfo.value.orgUnit?.orgName ||
    ''
);

const isDeptMode = computed(() => props.mode === 'dept');

const headTitle = computed(() => {
  if (isDeptMode.value) {
    return orgName.value || t('repair.orgAccountPickerOrgRoot');
  }
  return t('repair.repairTaskServiceDept');
});

/** 扁平部门列表组装为树（与旧版 treemix.findDataByParent 一致） */
const buildTreeFromFlat = (list, parentId) => {
  const ret = [];
  (list || []).forEach(n => {
    let pid = n.parentId;
    if (pid === '') {
      pid = null;
    }
    if (pid == parentId) {
      ret.push({
        id: n.id,
        name: n.name,
        type: n.type || 'DEPT',
        uuid: n.uuid,
        children: buildTreeFromFlat(list, n.id),
      });
    }
  });
  return ret;
};

/** 解析 newDeptTree 多种返回结构（与旧版 treemix.onLoad 一致） */
const parseDeptTreeResponse = data => {
  if (!data) {
    return [];
  }
  if (data.children && Array.isArray(data.children)) {
    return data.children.map(item => normalizeDeptNode(item));
  }
  if (Array.isArray(data) && data.length && data[0]?.children) {
    const orgData = data[0];
    const merged = [];
    merged.push({
      id: orgData.id,
      name: orgData.name,
      type: orgData.type,
      children: [],
    });
    (orgData.children || []).forEach(item => {
      merged.push(normalizeDeptNode(item));
    });
    return merged;
  }
  if (Array.isArray(data)) {
    return buildTreeFromFlat(data, null);
  }
  return [];
};

const normalizeDeptNode = node => ({
  id: node.id,
  name: node.name,
  type: node.type,
  uuid: node.uuid,
  children: (node.children || []).map(child => normalizeDeptNode(child)),
});

const resetPanel = () => {
  displayList.value = [];
  oriTree.value = [];
  navList.value = [];
};

const initDeptNav = () => {
  navList.value = [
    {
      menuId: 0,
      name: orgName.value || t('repair.orgAccountPickerOrgRoot'),
    },
  ];
  displayList.value = oriTree.value;
};

const loadDeptTree = async () => {
  if (!orgId.value) {
    return;
  }
  const token = ++loadToken;
  isLoading.value = true;
  try {
    const res = await API.common.getNewDeptTree(orgId.value);
    if (token !== loadToken) {
      return;
    }
    const data = res?.data ?? res;
    oriTree.value = parseDeptTreeResponse(data);
    initDeptNav();
  } catch (error) {
    console.warn('[service-dept-picker] loadDeptTree failed:', error);
    oriTree.value = [];
    displayList.value = [];
    showNoticeModal({
      title: t('repair.serviceDeptPickerLoadFail'),
      icon: 'none',
    });
  } finally {
    if (token === loadToken) {
      isLoading.value = false;
    }
  }
};

const buildSupplierCondition = () => ({
  page: {
    orders: [{ property: 'id', direction: 'ASC' }],
    page: 0,
    size: 299,
  },
  condition: {
    property: null,
    value: null,
    type: null,
    operator: null,
    connect: 'AND',
    children: [
      {
        property: 'orgId',
        value: [orgId.value],
        operator: 'EQ',
        connect: 'SINGLE',
        children: null,
      },
      {
        property: 'isDelete',
        value: [false],
        operator: 'EQ',
        connect: 'SINGLE',
        children: null,
      },
    ],
  },
});

const loadSuppliers = async () => {
  if (!orgId.value) {
    return;
  }
  const token = ++loadToken;
  isLoading.value = true;
  try {
    const res = await API.common.getSuppliers(buildSupplierCondition());
    if (token !== loadToken) {
      return;
    }
    const list = res?.data ?? res ?? [];
    displayList.value = (Array.isArray(list) ? list : []).map(item => ({
      id: item.id,
      name: item.name,
      code: item.code,
      children: [],
    }));
  } catch (error) {
    console.warn('[service-dept-picker] loadSuppliers failed:', error);
    displayList.value = [];
    showNoticeModal({
      title: t('repair.serviceDeptPickerLoadFail'),
      icon: 'none',
    });
  } finally {
    if (token === loadToken) {
      isLoading.value = false;
    }
  }
};

const initPanel = () => {
  resetPanel();
  if (isDeptMode.value) {
    loadDeptTree();
    return;
  }
  loadSuppliers();
};

const findChildrenByNav = (parentList, navItem) => {
  for (let i = 0; i < parentList.length; i += 1) {
    const node = parentList[i];
    if (navItem.menuId === node.id) {
      displayList.value = node.children || [];
      return true;
    }
    if (node.children?.length && findChildrenByNav(node.children, navItem)) {
      return true;
    }
  }
  return false;
};

const onDrillDown = item => {
  if (!item.children?.length) {
    return;
  }
  navList.value.push({
    menuId: item.id,
    name: item.name,
  });
  displayList.value = item.children;
};

const onNavClick = (navItem, index) => {
  if (index >= navList.value.length - 1) {
    return;
  }
  navList.value = navList.value.slice(0, index + 1);
  if (index === 0) {
    displayList.value = oriTree.value;
    return;
  }
  findChildrenByNav(oriTree.value, navItem);
};

const isSelected = item =>
  props.selectedId && String(props.selectedId) === String(item.id);

const onSelectItem = item => {
  if (!item?.id) {
    return;
  }
  emit('confirm', {
    id: item.id,
    name: item.name,
    code: item.code,
    type: item.type,
    uuid: item.uuid || '',
  });
};

const onClose = () => {
  emit('close');
};

watch(
  () => props.show,
  visible => {
    if (visible) {
      if (!orgId.value) {
        showNoticeModal({
          title: t('common.orgMissing'),
          icon: 'none',
        });
        emit('close');
        return;
      }
      initPanel();
    } else {
      loadToken += 1;
      resetPanel();
    }
  }
);
</script>

<style lang="scss" scoped>
.sdp {
  height: 85vh;
  display: flex;
  flex-direction: column;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.sdp-head {
  height: 88rpx;
  padding: 0 24rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.sdp-back {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-shrink: 0;
}

.sdp-back--hover {
  opacity: 0.85;
}

.sdp-head-title {
  flex: 1;
  min-width: 0;
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  text-align: center;
  line-height: 44rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sdp-head-placeholder {
  width: 64rpx;
  flex-shrink: 0;
}

.sdp-nav {
  width: 100%;
  white-space: nowrap;
  padding: 16rpx 24rpx 0;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.sdp-nav-inner {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  flex-wrap: nowrap;
}

.sdp-nav-sep {
  margin: 0 8rpx;
  font-size: 24rpx;
  color: $textLighterColor;
}

.sdp-nav-item {
  font-size: 26rpx;
  color: $mainColor;
  line-height: 36rpx;
}

.sdp-nav-item--last {
  color: $textColor;
}

.sdp-gap {
  height: 20rpx;
  background-color: $uni-bg-color-grey;
  flex-shrink: 0;
}

.sdp-body {
  flex: 1;
  min-height: 0;
  box-sizing: border-box;
}

.sdp-list {
  padding: 0 24rpx 24rpx;
  box-sizing: border-box;
}

.sdp-cell {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  min-height: 96rpx;
  margin-bottom: 16rpx;
  padding: 24rpx;
  border-radius: 8rpx;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.sdp-cell--hover {
  opacity: 0.92;
}

.sdp-cell-main {
  flex: 1;
  min-width: 0;
}

.sdp-cell-name {
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  word-break: break-all;
}

.sdp-cell-name--selected {
  color: $mainColor;
  font-weight: 600;
}

.sdp-cell-next {
  flex-shrink: 0;
  margin-left: 16rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4rpx;
}

.sdp-cell-next--hover {
  opacity: 0.85;
}

.sdp-cell-next-txt {
  font-size: 26rpx;
  color: $textLighterColor;
  line-height: 36rpx;
  white-space: nowrap;
}

.sdp-empty {
  padding: 120rpx 24rpx;
  text-align: center;
  font-size: 26rpx;
  color: $textLighterColor;
  line-height: 36rpx;
}
</style>
