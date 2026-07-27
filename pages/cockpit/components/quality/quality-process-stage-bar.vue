<template>
  <view class="ck-quality-process">
    <quality-stage-bar-box
      v-for="tab in tabs"
      :key="tab.key"
      :tab="tab"
      :active="tab.key === activeKey"
      @select="onSelect"
    />
  </view>
</template>

<script setup>
import QualityStageBarBox from './quality-stage-bar-box.vue';

const props = defineProps({
  tabs: {
    type: Array,
    default: () => [],
  },
  activeKey: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update:activeKey', 'change']);

const onSelect = key => {
  if (!key || key === props.activeKey) return;
  // 同步 v-model 与 change，兼容父级两种监听写法
  emit('update:activeKey', key);
  emit('change', key);
};
</script>

<style lang="scss" scoped>
@import '../../utils/cockpit-quality-shared.scss';

.ck-quality-process {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 12rpx;
  padding: 0 $cockpitPagePad 8rpx;
  box-sizing: border-box;
}
</style>
