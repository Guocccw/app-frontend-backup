<template>
  <view v-if="show" class="selector-mask" @tap="handleClose">
    <view class="selector-panel" :class="{ 'selector-panel--content-fit': contentFit }" @tap.stop>
      <view class="selector-head">
        <view class="selector-head-side">
          <slot name="head-left"></slot>
        </view>
        <text class="selector-title">{{ title }}</text>
        <view class="selector-close" @tap="handleClose">
          <uni-icons type="closeempty" size="22" color="#667085"></uni-icons>
        </view>
      </view>

      <view v-if="searchable" class="selector-search-line">
        <view class="selector-search">
          <uni-icons type="search" size="16" color="#98a2b3"></uni-icons>
          <input :value="keyword" class="selector-search-input" :placeholder="searchPlaceholder"
            placeholder-class="selector-search-placeholder" confirm-type="search" @input="handleKeywordInput"
            @confirm="$emit('search')" />
        </view>
        <slot name="search-extra"></slot>
      </view>

      <slot name="prefix"></slot>

      <scroll-view
        scroll-y
        class="selector-list"
        :lower-threshold="lowerThreshold"
        @scrolltolower="handleScrollToLower"
      >
        <slot></slot>
      </scroll-view>

      <view v-if="$slots.footer" class="selector-footer">
        <slot name="footer"></slot>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  searchable: {
    type: Boolean,
    default: false,
  },
  searchPlaceholder: {
    type: String,
    default: '请输入关键字',
  },
  keyword: {
    type: String,
    default: '',
  },
  contentFit: {
    type: Boolean,
    default: false,
  },
  lowerThreshold: {
    type: Number,
    default: 80,
  },
});

const emit = defineEmits(['update:show', 'update:keyword', 'close', 'search', 'scrolltolower']);

function handleClose() {
  emit('update:show', false);
  emit('close');
}

function handleKeywordInput(event) {
  emit('update:keyword', event.detail?.value || '');
}

function handleScrollToLower() {
  emit('scrolltolower');
}
</script>

<style lang="scss" scoped>
.selector-mask {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
  background: rgba(17, 24, 39, 0.42);
}

.selector-panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: 72vh;
  padding-bottom: env(safe-area-inset-bottom);
  border-radius: 20rpx 20rpx 0 0;
  background: #ffffff;
  box-sizing: border-box;
  overflow: hidden;
}

.selector-head {
  flex-shrink: 0;
  display: grid;
  grid-template-columns: 64rpx minmax(0, 1fr) 64rpx;
  align-items: center;
  height: 96rpx;
  min-height: 96rpx;
  padding: 0 20rpx;
  box-sizing: border-box;
}

.selector-head-side,
.selector-close {
  width: 64rpx;
  height: 64rpx;
}

.selector-close {
  display: flex;
  align-items: center;
  justify-content: center;
}

.selector-title {
  min-width: 0;
  color: #202631;
  font-size: 31rpx;
  font-weight: 600;
  line-height: 44rpx;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selector-search-line {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 22rpx;
  margin: 20rpx 24rpx 0;
}

.selector-search {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12rpx;
  height: 72rpx;
  min-height: 72rpx;
  padding: 0 22rpx;
  border-radius: 12rpx;
  background: #f4f6f9;
  box-sizing: border-box;
}

.selector-search-input {
  flex: 1;
  min-width: 0;
  height: 72rpx;
  color: #202631;
  font-size: 26rpx;
  line-height: 72rpx;
}

:deep(.selector-search-placeholder) {
  color: #98a2b3;
  font-size: 26rpx;
}

.selector-list {
  flex: 1 1 auto;
  min-height: 0;
  height: 52vh;
  max-height: 52vh;
  margin-top: 16rpx;
  padding: 0 24rpx 28rpx;
  box-sizing: border-box;
}

.selector-panel--content-fit .selector-list {
  flex: 0 1 auto;
  height: auto;
  max-height: 52vh;
  padding-bottom: 0;
}

.selector-footer {
  flex-shrink: 0;
  padding: 20rpx 24rpx 28rpx;
  box-sizing: border-box;
}
</style>
