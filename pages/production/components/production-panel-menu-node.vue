<template>
  <view class="menu-node">
    <view class="node-row" :style="rowStyle" @click="onNodeClick">
      <view class="node-main">
        <view class="node-icon">
          <uni-icons
            v-if="hasChildren"
            :type="node.isOpen ? 'bottom' : 'right'"
            size="16"
            color="#7d8bbb"
          />
          <view v-else class="leaf-dot"></view>
        </view>
        <text class="node-title">{{ nodeTitle }}</text>
      </view>
      <uni-icons v-if="!hasChildren" type="right" size="16" color="#b8c1d9" />
    </view>

    <view v-if="hasChildren && node.isOpen" class="node-children">
      <production-panel-menu-node
        v-for="child in node.children"
        :key="child._treeKey"
        :node="child"
        :level="level + 1"
        @leaf-click="$emit('leaf-click', $event)"
      />
    </view>
  </view>
</template>

<script>
export default { name: 'ProductionPanelMenuNode' };
</script>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { resolveMenuI18nName } from '@/utils/function-menu.js';
const { t, te } = useI18n();

// mose 开发
// 组件入参
const props = defineProps({
  node: { type: Object, required: true },
  level: { type: Number, default: 0 },
});

// 组件事件
const emit = defineEmits({
  'leaf-click': null,
});

// 节点展示状态
const hasChildren = computed(() => Array.isArray(props.node?.children) && props.node.children.length > 0);
const nodeTitle = computed(() => resolveMenuI18nName(props.node, t, te) || t('system.productionPanelUnnamedMenu'));
const rowStyle = computed(() => ({
  paddingLeft: `${16 + props.level * 18}px`,
}));

/** 处理菜单节点点击：目录节点负责展开收起，叶子节点向上抛出选择事件。 */
const onNodeClick = () => {
  if (hasChildren.value) {
    // 目录节点在本地切换展开状态，保持树结构交互一致。
    props.node.isOpen = !props.node.isOpen;
    return;
  }
  emit('leaf-click', props.node);
};
</script>

<style lang="scss" scoped>
.menu-node {
  background: #fff;
}

.node-row {
  min-height: 52px;
  padding: 0 14px 0 16px;
  border-bottom: 1px solid #eef1f7;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.node-main {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.node-icon {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.leaf-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #006fff;
}

.node-title {
  color: #121e34;
  font-size: 15px;
  line-height: 22px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.node-children {
  background: #f7f9fc;
}
</style>
