<template>
  <scroll-view scroll-x class="dd-sub-tabs-scroll" :show-scrollbar="false">
    <view class="dd-sub-tabs-inner">
      <view v-for="tab in tabs" :key="tab.key" class="dd-sub-tab"
        :class="{ 'dd-sub-tab--active': modelValue === tab.key }" hover-class="dd-sub-tab--hover" :hover-stay-time="100"
        @click="onSelect(tab.key)">
        <text class="dd-sub-tab-txt">{{ tab.label }}</text>
      </view>
    </view>
  </scroll-view>
</template>

<script setup>
defineProps({
  tabs: {
    type: Array,
    default: () => [],
  },
  modelValue: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update:modelValue', 'change']);

function onSelect(key) {
  emit('update:modelValue', key);
  emit('change', key);
}
</script>

<style lang="scss" scoped>
.dd-sub-tabs-scroll {
  width: 100%;
  white-space: nowrap;
  margin-bottom: 16rpx;
}

.dd-sub-tabs-inner {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  padding: 0 4rpx;
}

.dd-sub-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 96rpx;
  padding: 10rpx 12rpx;
  border-radius: 12rpx;
  background: rgba(22, 119, 255, 0.08);
}

.dd-sub-tab-txt {
  font-size: 24rpx;
  color: #333333;
  font-weight: 600;
  line-height: 34rpx;
  white-space: nowrap;
}

.dd-sub-tab--active {
  background: rgba(22, 119, 255, 0.16);
}

.dd-sub-tab--active .dd-sub-tab-txt {
  color: #1677ff;
}

.dd-sub-tab--hover {
  opacity: 0.88;
}
</style>
