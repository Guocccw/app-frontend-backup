<template>
  <app-page-shell
    :title="$t('energy.nodeSelectorTitle')"
    page-class="app-energy-page node-selector-page"
    header-class="app-energy-page__header node-selector-page__header"
    nav-tint-color="#2F2F2F"
    nav-title-align="left"
    @back="goBack"
  >
    <scroll-view
      v-if="breadcrumbNodes.length"
      scroll-x
      class="breadcrumb-scroll"
      :show-scrollbar="false"
    >
      <view class="breadcrumb">
        <template v-for="(node, index) in breadcrumbNodes" :key="node.id">
          <view
            class="crumb"
            :class="{ active: index === breadcrumbNodes.length - 1 }"
            @tap="backToLevel(index)"
          >
            <text class="crumb__text">{{ node.name }}</text>
          </view>
          <text
            v-if="index < breadcrumbNodes.length - 1"
            class="crumb__separator"
            >&gt;</text
          >
        </template>
      </view>
    </scroll-view>

    <scroll-view scroll-y class="selector-list" :show-scrollbar="false">
      <view v-if="loading" class="empty-state">{{ $t('common.loading') }}</view>
      <template v-else-if="currentRows.length">
        <view
          v-for="node in currentRows"
          :key="node.id"
          class="node-row"
          :class="{
            'node-row--current': isCurrentNode(node),
            'node-row--selected': isSelectedNode(node),
          }"
          @tap="handleNodeTap(node)"
        >
          <view class="node-row__select" @tap.stop="selectNode(node)">
            <view
              class="node-radio"
              :class="{ 'node-radio--selected': isSelectedNode(node) }"
            >
              <view v-if="isSelectedNode(node)" class="node-radio__dot" />
            </view>
            <view class="node-info">
              <text class="node-name">{{ node.name }}</text>
            </view>
          </view>

          <view
            v-if="node.hasChildren && !isCurrentNode(node)"
            class="node-row__drill"
            @tap.stop="enterNode(node)"
          >
            <u-icon name="arrow-right" size="28rpx" color="#1778FD" />
          </view>
          <view
            v-else-if="isCurrentNode(node) && node.hasChildren"
            class="node-row__drill node-row__drill--disabled"
          />
        </view>
      </template>
      <view v-else class="empty-state">{{
        $t('energy.electricityNoChildNode')
      }}</view>
    </scroll-view>

    <view class="selector-footer">
      <view class="selector-footer__selected">
        <text class="selector-footer__label">{{
          $t('energy.nodeSelected', { name: selectedNodeName })
        }}</text>
      </view>
      <view class="selector-footer__actions">
        <view
          class="selector-footer__button selector-footer__button--clear"
          @tap="clearSelection"
        >
          {{ $t('common.clear') }}
        </view>
        <view
          class="selector-footer__button selector-footer__button--confirm"
          @tap="confirmSelection"
        >
          {{ $t('energy.nodeConfirm') }}
        </view>
      </view>
    </view>
  </app-page-shell>
  <custom-global-modal />
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, ref } from 'vue';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';

const { t } = useI18n();
const SELECTION_KEY = 'energyNodeSelection';

const orgId = ref('');
const orgName = ref('');
const currentNodeId = ref('');
const source = ref('');
const loading = ref(false);
const treeRoot = ref(null);
const pickerPath = ref([]);
const draftSelection = ref(null);

const goBack = () => {
  uni.navigateBack();
};

const currentNode = computed(() => {
  if (!treeRoot.value) return null;
  if (!pickerPath.value.length) return treeRoot.value;
  return pickerPath.value[pickerPath.value.length - 1];
});

const currentChildren = computed(() => currentNode.value?.children || []);
const currentRows = computed(() => {
  if (!currentNode.value) return [];
  const sortedChildren = [...currentChildren.value].sort(
    (left, right) => Number(right.hasChildren) - Number(left.hasChildren)
  );
  return [currentNode.value, ...sortedChildren];
});
const breadcrumbNodes = computed(() => {
  if (!treeRoot.value) return [];
  return pickerPath.value.length ? pickerPath.value : [treeRoot.value];
});
const selectedNodeName = computed(
  () => draftSelection.value?.name || t('device.alarmAllObjects')
);

const normalizeNodeType = value => {
  const text = String(value || '')
    .trim()
    .toUpperCase();
  return ['ORG', 'AREA', 'EQT'].includes(text) ? text : '';
};

/** 设备报警对象树的接口字段为 id/name/type/children，按接口契约原样归一化。 */
const normalizeEquipmentTree = node => {
  if (!node || node.id === undefined || node.id === null) return null;
  const children = Array.isArray(node.children)
    ? node.children.map(normalizeEquipmentTree).filter(Boolean)
    : [];
  return {
    id: String(node.id),
    name: String(node.name || ''),
    type: normalizeNodeType(node.type),
    data: node.data || {},
    root: normalizeNodeType(node.type) === 'ORG',
    children,
    hasChildren: children.length > 0,
  };
};

/** 保留能源生产树原有的兼容处理，设备报警对象树不走这条分支。 */
const normalizeShiftTree = node => {
  if (!node) return null;
  const children = Array.isArray(node.children)
    ? node.children.map(normalizeShiftTree).filter(Boolean)
    : [];
  return {
    id: String(node.id ?? node.data?.id ?? ''),
    name:
      node.name ||
      node.data?.name ||
      orgName.value ||
      t('energy.nodeCurrentOrg'),
    type: normalizeNodeType(node.type || node.data?.type) || 'AREA',
    data: node.data || {},
    root: Boolean(node.root),
    children,
    hasChildren: children.length > 0,
  };
};

const findNodePath = (node, targetId, path = []) => {
  if (!node || !targetId) return [];
  const nextPath = [...path, node];
  if (String(node.id) === String(targetId)) return nextPath;
  for (const child of node.children || []) {
    const match = findNodePath(child, targetId, nextPath);
    if (match.length) return match;
  }
  return [];
};

const findNodeById = (node, targetId) => {
  if (!node || !targetId) return null;
  if (String(node.id) === String(targetId)) return node;
  for (const child of node.children || []) {
    const result = findNodeById(child, targetId);
    if (result) return result;
  }
  return null;
};

const toSelection = node => ({
  id: String(node.id),
  name: String(node.name),
  type: normalizeNodeType(node.type),
});

const loadTree = async () => {
  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  loading.value = true;
  try {
    const res =
      source.value === 'equipment'
        ? await uni.$API.deviceCard.getAreaAndEquipmentTree(orgId.value)
        : await uni.$API.shiftHandover.getShiftTree(orgId.value);
    const root =
      source.value === 'equipment'
        ? normalizeEquipmentTree(res?.data)
        : normalizeShiftTree(res?.data);
    treeRoot.value = root || {
      id: String(orgId.value),
      name: orgName.value || t('energy.nodeCurrentOrg'),
      type: 'ORG',
      root: true,
      data: {},
      children: [],
      hasChildren: false,
    };
    if (!treeRoot.value.id) {
      treeRoot.value.id = String(orgId.value);
    }
    if (!treeRoot.value.name) {
      treeRoot.value.name = orgName.value || t('energy.nodeCurrentOrg');
    }
    const path = findNodePath(treeRoot.value, currentNodeId.value);
    pickerPath.value = path;
    const selectedNode = findNodeById(treeRoot.value, currentNodeId.value);
    draftSelection.value = selectedNode ? toSelection(selectedNode) : null;
  } catch (error) {
    console.error('[能源节点选择] 加载树失败:', error);
    treeRoot.value = {
      id: String(orgId.value),
      name: orgName.value || t('energy.nodeCurrentOrg'),
      type: 'ORG',
      root: true,
      data: {},
      children: [],
      hasChildren: false,
    };
    draftSelection.value = null;
    showNoticeModal({ title: t('energy.nodeRangeLoadFail'), icon: 'none' });
  } finally {
    loading.value = false;
  }
};

const backToLevel = index => {
  pickerPath.value = index <= 0 ? [] : pickerPath.value.slice(0, index + 1);
};

const isCurrentNode = node =>
  Boolean(node?.id && currentNode.value?.id === String(node.id));

const enterNode = node => {
  if (!node?.hasChildren || !node.id) return;
  const currentId = String(currentNode.value?.id || '');
  const nextId = String(node.id);
  const currentPath = pickerPath.value.length
    ? pickerPath.value
    : treeRoot.value
      ? [treeRoot.value]
      : [];

  if (nextId === currentId) return;
  if (currentPath.some(item => String(item.id) === nextId)) return;

  pickerPath.value = [...currentPath, node];
};

const selectNode = node => {
  if (!node?.id) return;
  draftSelection.value = toSelection(node);
};

const handleNodeTap = node => {
  if (!node?.hasChildren) selectNode(node);
};

const isSelectedNode = node =>
  Boolean(node?.id && draftSelection.value?.id === String(node.id));

const clearSelection = () => {
  draftSelection.value = null;
};

const confirmSelection = () => {
  if (draftSelection.value) {
    uni.setStorageSync(SELECTION_KEY, {
      ...draftSelection.value,
      time: Date.now(),
    });
  } else {
    uni.setStorageSync(SELECTION_KEY, {
      clear: true,
      time: Date.now(),
    });
  }
  uni.navigateBack();
};

onLoad(async options => {
  source.value = options?.source || '';
  orgId.value = options?.orgId || '';
  orgName.value = decodeURIComponent(options?.orgName || '');
  currentNodeId.value = options?.currentNodeId || '';
  await loadTree();
});
</script>

<style scoped lang="scss">
:deep(.node-selector-page) {
  display: flex;
  flex-direction: column;
  height: 100vh;
  min-height: 0;
  padding-bottom: 0;
  overflow: hidden;
  color: #222222;
}

:deep(.node-selector-page__header) {
  flex: none;
  padding-bottom: 24rpx;
}

.breadcrumb-scroll {
  flex: none;
  width: 100%;
  padding: 20rpx 24rpx 12rpx;
  box-sizing: border-box;
}

.breadcrumb {
  display: flex;
  align-items: center;
  width: max-content;
  min-width: 100%;
  white-space: nowrap;
}

.crumb {
  display: flex;
  align-items: center;
  max-width: 300rpx;
  padding: 8rpx 0;
  color: #667085;
  font-size: 24rpx;
  line-height: 34rpx;
}

.crumb__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.crumb.active {
  color: #1778fd;
  font-weight: 600;
}

.crumb__separator {
  margin: 0 14rpx;
  color: #98a2b3;
  font-size: 26rpx;
}

.selector-list {
  flex: 1;
  width: 100%;
  min-height: 0;
  padding: 8rpx 24rpx 24rpx;
  box-sizing: border-box;
}

.node-row {
  display: flex;
  align-items: stretch;
  min-height: 112rpx;
  margin-bottom: 16rpx;
  border: 1rpx solid transparent;
  border-radius: 16rpx;
  background: #ffffff;
  box-sizing: border-box;
  overflow: hidden;
}

.node-row--selected {
  border-color: #b7d9ff;
  background: #eef7ff;
}

.node-row--current:not(.node-row--selected) {
  border-color: #d8e9fb;
  background: #f7fbff;
}

.node-row--current:not(.node-row--selected) .node-name {
  color: #276fe8;
}

.node-row__select {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  padding: 20rpx 18rpx 20rpx 24rpx;
  box-sizing: border-box;
}

.node-radio {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 36rpx;
  height: 36rpx;
  margin-right: 18rpx;
  border: 2rpx solid #c6ceda;
  border-radius: 50%;
  box-sizing: border-box;
}

.node-radio--selected {
  border-color: #1778fd;
}

.node-radio__dot {
  width: 18rpx;
  height: 18rpx;
  border-radius: 50%;
  background: #1778fd;
}

.node-info {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  justify-content: center;
  gap: 6rpx;
}

.node-name {
  overflow: hidden;
  color: #222222;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 40rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.node-row__drill {
  display: flex;
  flex: 0 0 34%;
  align-items: center;
  justify-content: center;
  min-width: 160rpx;
  border-left: 1rpx solid #edf1f5;
  box-sizing: border-box;
  gap: 4rpx;
}

.selector-footer {
  flex: none;
  padding: 18rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid #edf1f5;
  background: #ffffff;
  box-shadow: 0 -8rpx 24rpx rgba(34, 54, 78, 0.06);
  box-sizing: border-box;
}

.selector-footer__selected {
  width: 100%;
  margin-bottom: 16rpx;
}

.selector-footer__label {
  display: block;
  overflow: hidden;
  color: #2f2f2f;
  font-size: 26rpx;
  line-height: 36rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selector-footer__actions {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.selector-footer__button {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  height: 80rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  line-height: 40rpx;
  box-sizing: border-box;
}

.selector-footer__button--clear {
  border: 1rpx solid #d9e0e8;
  color: #667085;
  background: #ffffff;
}

.selector-footer__button--confirm {
  color: #ffffff;
  background: #1778fd;
}

.empty-state {
  padding: 120rpx 24rpx;
  color: #98a2b3;
  font-size: 28rpx;
  line-height: 40rpx;
  text-align: center;
}
</style>
