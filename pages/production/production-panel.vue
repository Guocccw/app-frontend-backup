<template>
  <view class="production-panel-page">
    <custom-nav-bar :title="t('system.productionPanelTitle')" bg-color="#f5f7fb" />

    <view v-if="pageLoading" class="state-wrap">
      <u-loading-icon mode="circle" size="40"></u-loading-icon>
    </view>

    <scroll-view v-else-if="treeMenus.length" class="menu-scroll" scroll-y>
      <view class="menu-card">
        <production-panel-menu-node
          v-for="node in treeMenus"
          :key="node._treeKey"
          :node="node"
          @leaf-click="onLeafClick"
        />
      </view>
      <view class="safe-area-bottom"></view>
    </scroll-view>

    <view v-else class="state-wrap">
      <u-empty mode="list" :text="t('system.productionPanelMenuEmpty')" margin-top="80"></u-empty>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { useI18n } from 'vue-i18n';
import { ref } from 'vue';
import ProductionPanelMenuNode from './components/production-panel-menu-node.vue';
const { t } = useI18n();

// Mose 开发
// 存储与上下文常量
const ROOT_PARENT_NOS = ['appProductionPanel', 'productionPanel'];
const BLOCKED_MENU_NO = 'opknowledgeMain';

// 页面状态
const pageLoading = ref(false);
const treeMenus = ref([]);

// 工具函数
const normalizeAuthorizedMenus = apiResult => {
  if (Array.isArray(apiResult)) {
    return apiResult;
  }
  let raw = apiResult;
  if (typeof apiResult === 'string') {
    const text = apiResult.trim();
    if (!text || !/^[\[{]/.test(text)) {
      return [];
    }
    try {
      raw = JSON.parse(text);
    } catch (e) {
      return [];
    }
  }
  if (Array.isArray(raw)) {
    return raw;
  }
  if (Array.isArray(raw?.data)) {
    return raw.data;
  }
  const data = raw?.data;
  if (data && typeof data === 'object') {
    if (Array.isArray(data.records)) {
      return data.records;
    }
    if (Array.isArray(data.list)) {
      return data.list;
    }
  }
  return [];
};

const getMenuKey = item => String(item?.menuNo || item?.id || item?.uuid || '').trim();

const sortByDisplayOrder = rows => {
  rows.sort((a, b) => {
    const av = Number(a?.displayOrder ?? 0);
    const bv = Number(b?.displayOrder ?? 0);
    return av - bv;
  });
  return rows;
};

const buildChildren = (parentNo, childrenMap, visited = new Set()) => {
  const children = sortByDisplayOrder([...(childrenMap.get(parentNo) || [])]);
  return children
    .filter(item => String(item?.menuNo || '') !== BLOCKED_MENU_NO)
    .map(item => {
      const menuNo = getMenuKey(item);
      if (menuNo && visited.has(menuNo)) {
        return null;
      }
      const nextVisited = new Set(visited);
      if (menuNo) {
        nextVisited.add(menuNo);
      }
      return {
        ...item,
        _treeKey: menuNo || `${parentNo}-${item?.displayOrder ?? 0}-${item?.menuName || ''}`,
        isOpen: false,
        children: buildChildren(menuNo, childrenMap, nextVisited),
      };
    })
    .filter(Boolean);
};

const buildProductionPanelTree = rows => {
  const validRows = (Array.isArray(rows) ? rows : []).filter(
    item => item && item.isValid !== false && String(item.menuNo || '') !== BLOCKED_MENU_NO
  );
  const childrenMap = new Map();
  validRows.forEach(item => {
    const parentNo = String(item.parentNo || '').trim();
    if (!childrenMap.has(parentNo)) {
      childrenMap.set(parentNo, []);
    }
    childrenMap.get(parentNo).push(item);
  });
  for (const rootParentNo of ROOT_PARENT_NOS) {
    const tree = buildChildren(rootParentNo, childrenMap);
    if (tree.length > 0) {
      return tree;
    }
  }
  return [];
};

// 业务函数
const loadMenus = async () => {
  pageLoading.value = true;
  try {
    const res = await uni.$API.login.getMenuPermissions(
      { asWeb: true },
      {
        hideLoading: true,
        header: {
          'Terminal-Type': 'OPEX',
          Accept: 'application/json, text/javascript, */*; q=0.01',
          'X-Requested-With': 'XMLHttpRequest',
        },
      }
    );
    treeMenus.value = buildProductionPanelTree(normalizeAuthorizedMenus(res));
  } catch (e) {
    console.warn('getAuthorizedMenus(asWeb) failed', e);
    treeMenus.value = [];
    showNoticeModal({
      title: e?.message || e?.msg || t('system.productionPanelMenuLoadFail'),
      icon: 'none',
      duration: 3000,
    });
  } finally {
    pageLoading.value = false;
  }
};

const onLeafClick = node => {
  const menuKey = `production-panel-menu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const menuCode = String(node?.menuNo || node?.menuCode || node?.id || '').trim();
  uni.setStorageSync(menuKey, node || {});
  uni.navigateTo({
    url: `/pages/production/production-panel-detail?menuKey=${menuKey}&menuCode=${encodeURIComponent(menuCode)}`,
  });
};

// 页面首屏加载授权菜单，保持与 uni-app 页面生命周期一致。
onLoad(() => {
  loadMenus();
});
</script>

<style lang="scss" scoped>
.production-panel-page {
  min-height: 100vh;
  background: #f5f7fb;
  display: flex;
  flex-direction: column;
}

.menu-scroll {
  flex: 1;
  height: 0;
}

.menu-card {
  margin: 0 12px;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
}

.state-wrap {
  flex: 1;
  min-height: 50vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.safe-area-bottom {
  height: calc(24px + env(safe-area-inset-bottom));
}
</style>
