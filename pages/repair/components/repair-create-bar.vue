<template>
  <view
    class="rp-fab"
    hover-class="rp-fab--active"
    :hover-stay-time="100"
    @click="$emit('create')"
  >
    <u-icon name="plus" :color="REPAIR_THEME.iconInverse" size="52rpx" />
  </view>
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';
defineEmits(['create']);
</script>

<style lang="scss" scoped>
@import '../utils/repair-list-shared.scss';
</style>
