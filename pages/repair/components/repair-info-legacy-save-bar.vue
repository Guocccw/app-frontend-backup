<template>
  <view class="ar-footer">
    <view
      class="ar-footer-btn"
      hover-class="ar-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('save')"
    >
      <text class="ar-footer-btn-txt">{{ $t('repair.repairTaskSave') }}</text>
    </view>
  </view>
</template>

<script setup>
defineEmits(['save']);
</script>

<style lang="scss" scoped>
@import '../utils/repair-add-shared.scss';
</style>

