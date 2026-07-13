<template>
  <custom-bottom-popup
    :show="show"
    :title="$t('energy.electricitySelectRange')"
    :round="20"
    header-border
    max-height="74vh"
    body-padding="0"
    background="#f6f7f9"
    @close="$emit('close')"
  >
    <view class="node-breadcrumb">
      <text
        class="node-crumb"
        :class="{ active: !nodePath.length }"
        @tap="resetNodePath"
        >{{ $t('common.all') }}</text
      >
      <text
        v-for="(item, index) in nodePath"
        :key="item.id"
        class="node-crumb"
        @tap="backToNodeLevel(index)"
      >
        / {{ item.name }}
      </text>
    </view>

    <view v-if="currentPickerNode" class="node-current">
      <view class="node-current__main">
        <text class="node-current__name">{{ currentPickerNode.name }}</text>
        <text class="node-current__type">{{
          formatNodeType(currentPickerNode.type)
        }}</text>
      </view>
      <view class="node-select-btn" @tap="selectNode(currentPickerNode)">{{
        $t('energy.electricitySelect')
      }}</view>
    </view>

    <scroll-view scroll-y class="node-list">
      <view v-if="treeLoading" class="node-empty">{{
        $t('common.loadingMore')
      }}</view>
      <view v-else-if="!currentPickerChildren.length" class="node-empty">{{
        $t('energy.electricityNoChildNode')
      }}</view>
      <view
        v-for="node in currentPickerChildren"
        :key="node.id"
        class="node-row"
      >
        <view class="node-row__main" @tap="enterNode(node)">
          <text class="node-row__name">{{ node.name }}</text>
          <text class="node-row__meta">{{ formatNodeType(node.type) }}</text>
        </view>
        <view class="node-row__actions">
          <view class="node-select-btn small" @tap.stop="selectNode(node)">{{
            $t('energy.electricitySelect')
          }}</view>
          <uni-icons
            v-if="node.children.length"
            type="right"
            size="18"
            color="#98a2b3"
            @tap="enterNode(node)"
          />
        </view>
      </view>
    </scroll-view>
  </custom-bottom-popup>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, ref, watch } from 'vue';

const props = defineProps({
  show: { type: Boolean, default: false },
  treeRoot: { type: Object, default: null },
  treeLoading: { type: Boolean, default: false },
});

const emit = defineEmits(['close', 'select']);
const { t } = useI18n();

const nodePath = ref([]);

// 面板关闭时重置路径
watch(
  () => props.show,
  val => {
    if (!val) nodePath.value = [];
  }
);

const currentPickerNode = computed(() => {
  if (!props.treeRoot) return null;
  if (!nodePath.value.length) return props.treeRoot;
  return nodePath.value[nodePath.value.length - 1];
});

const currentPickerChildren = computed(
  () => currentPickerNode.value?.children || []
);

const formatNodeType = type => {
  const normalizedType = String(type || '')
    .trim()
    .toUpperCase();
  const map = {
    ORG: t('energy.nodeTypeOrg'),
    AREA: t('energy.nodeTypeArea'),
    EQT: t('energy.nodeTypeEquipment'),
  };
  return map[normalizedType] || type || '';
};

const resetNodePath = () => {
  nodePath.value = [];
};

const backToNodeLevel = index => {
  nodePath.value = nodePath.value.slice(0, index + 1);
};

const enterNode = node => {
  if (node.children.length) {
    nodePath.value = [...nodePath.value, node];
  }
};

const selectNode = node => {
  if (!node?.id) return;
  emit('select', node);
};
</script>

<style scoped lang="scss">
.node-breadcrumb {
  margin: 18rpx 24rpx 0;
  padding: 22rpx 24rpx;
  border-radius: 12rpx;
  background: #ffffff;
  color: #667085;
  font-size: 24rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}

.node-crumb.active {
  color: #1677ff;
}

.node-current {
  margin: 18rpx 24rpx 0;
  padding: 22rpx 24rpx;
  border-radius: 12rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.node-current__main,
.node-row__main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.node-current__name,
.node-row__name {
  color: #202733;
  font-size: 28rpx;
  font-weight: 600;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.node-current__type,
.node-row__meta {
  color: #8a94a6;
  font-size: 22rpx;
}

.node-list {
  height: calc(74vh - 310rpx);
  margin-top: 18rpx;
  padding: 0 24rpx 28rpx;
  box-sizing: border-box;
}

.node-row {
  min-height: 104rpx;
  margin-bottom: 14rpx;
  padding: 20rpx 24rpx;
  border-radius: 12rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  box-sizing: border-box;
}

.node-row__main {
  flex: 1;
}

.node-row__actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.node-select-btn {
  min-width: 96rpx;
  height: 52rpx;
  padding: 0 18rpx;
  border-radius: 26rpx;
  background: #1677ff;
  color: #ffffff;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.node-select-btn.small {
  min-width: 84rpx;
  height: 46rpx;
  border-radius: 23rpx;
  background: #e8f3ff;
  color: #1677ff;
}

.node-empty {
  padding: 100rpx 24rpx;
  text-align: center;
  color: #98a2b3;
  font-size: 26rpx;
}
</style>
