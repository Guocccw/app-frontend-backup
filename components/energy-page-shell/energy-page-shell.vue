<template>
  <view class="energy-page-shell" :class="pageClass">
    <view class="energy-page-shell__header" :class="headerClass">
      <custom-nav-bar
        :title="title"
        :showBack="showBack"
        :bgColor="navBgColor"
        :tintColor="navTintColor"
        @back="onBack"
      />
      <slot name="header"></slot>
    </view>

    <slot></slot>
  </view>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: '',
  },
  showBack: {
    type: Boolean,
    default: true,
  },
  navBgColor: {
    type: String,
    default: 'transparent',
  },
  navTintColor: {
    type: String,
    default: '#ffffff',
  },
  pageClass: {
    type: [String, Array, Object],
    default: '',
  },
  headerClass: {
    type: [String, Array, Object],
    default: '',
  },
});

const emit = defineEmits(['back']);

const onBack = () => {
  emit('back');
};
</script>

<style scoped lang="scss">
.energy-page-shell {
  min-height: 100vh;
  background-color: #F5F5F5;
  font-family: "PingFang SC", sans-serif;
  padding-bottom: 40rpx;
}

.energy-page-shell__header {
  background: linear-gradient(180deg, #1E81FF 0%, #3A8DFE 60%, transparent 100%);
  padding-top: var(--status-bar-height, 88rpx);
  padding-bottom: 40rpx;
}
</style>
