<template>
  <custom-selector-popup v-model:show="innerShow" :title="t('system.shiftHandoverSelectLine')">
    <template #prefix>
      <view class="selector-breadcrumb">
        <text class="selector-crumb" :class="{ active: pickerPath.length === 0 }" @tap="$emit('reset')">
          {{ t('common.all') }}
        </text>
        <text v-for="(node, index) in pickerPath" :key="node.id" class="selector-crumb" @tap="$emit('back-to-level', index)">
          / {{ node.name }}
        </text>
      </view>
    </template>

    <view v-for="node in currentPickerNodes" :key="node.id" class="selector-row" @tap="$emit('select-node', node)">
      <view class="selector-row-main">
        <text class="selector-row-title">{{ node.name }}</text>
        <text v-if="node.children && node.children.length" class="selector-row-tip">{{ t('system.shiftHandoverDeeper') }}</text>
        <text v-else class="selector-row-tip">{{ t('system.shiftHandoverQueryData') }}</text>
      </view>
      <uni-icons :type="node.children && node.children.length ? 'right' : 'checkbox-filled'" size="18"
        :color="node.children && node.children.length ? '#98a2b3' : '#1778FD'"></uni-icons>
    </view>
  </custom-selector-popup>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

const props = defineProps({
  show: { type: Boolean, default: false },
  pickerPath: { type: Array, default: () => [] },
  currentPickerNodes: { type: Array, default: () => [] },
});

const emit = defineEmits(['update:show', 'reset', 'back-to-level', 'select-node']);

// 双向绑定 show，透传给 custom-selector-popup
const innerShow = computed({
  get: () => props.show,
  set: val => emit('update:show', val),
});
</script>

<style lang="scss" scoped>
.selector-breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 24rpx;
  color: #667085;
  font-size: 24rpx;
}

.selector-crumb.active {
  color: #1778fd;
}

.selector-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  min-height: 100rpx;
  padding: 0 8rpx;
  border-bottom: 1rpx solid #eef1f5;
}

.selector-row-main {
  min-width: 0;
}

.selector-row-title {
  display: block;
  color: #202631;
  font-size: 30rpx;
  line-height: 40rpx;
}

.selector-row-tip {
  display: block;
  margin-top: 8rpx;
  color: #98a2b3;
  font-size: 24rpx;
  line-height: 32rpx;
}
</style>
