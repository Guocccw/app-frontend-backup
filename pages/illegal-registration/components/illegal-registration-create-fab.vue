<template>
  <view
    class="ir-fab"
    hover-class="ir-fab--active"
    :hover-stay-time="100"
    @click="$emit('create')"
  >
    <u-icon
      name="plus"
      :color="ILLEGAL_REGISTRATION_THEME.iconInverse"
      size="52rpx"
    />
  </view>
</template>

<script setup>
import { ILLEGAL_REGISTRATION_THEME } from '../utils/illegal-registration-theme.js';
defineEmits(['create']);
</script>

<style lang="scss" scoped>
@import '../utils/illegal-registration-list-shared.scss';
</style>
