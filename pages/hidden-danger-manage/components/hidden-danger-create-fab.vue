<template>
  <view
    class="hd-fab"
    hover-class="hd-fab--active"
    :hover-stay-time="100"
    @click="$emit('create')"
  >
    <u-icon name="plus" :color="HIDDEN_DANGER_THEME.iconInverse" size="52rpx" />
  </view>
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from '../utils/hidden-danger-theme.js';
defineEmits(['create']);
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-list-shared.scss';
</style>
