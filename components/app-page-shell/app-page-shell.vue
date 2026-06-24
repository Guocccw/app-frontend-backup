<template>
  <view class="app-page-shell app-page" :class="pageClass">
    <view class="app-page-shell__header app-gradient-header" :class="headerClass">
      <custom-nav-bar
        :title="title"
        :showBack="showBack"
        :bgColor="navBgColor"
        :tintColor="navTintColor"
        :titleAlign="navTitleAlign"
        :blur="navBlur"
        @back="onBack"
      >
        <template #right>
          <slot name="nav-right"></slot>
        </template>
      </custom-nav-bar>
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
  navTitleAlign: {
    type: String,
    default: 'center',
  },
  navBlur: {
    type: Boolean,
    default: true,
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
.app-page-shell {
  min-height: 100vh;
  background-color: var(--app-page-bg, #F5F5F5);
  font-family: "PingFang SC", sans-serif;
  padding-bottom: 40rpx;
}

.app-page-shell__header {
  padding-bottom: 40rpx;
}
</style>
