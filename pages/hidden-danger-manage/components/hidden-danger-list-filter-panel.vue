<template>
  <view class="hd-filter-panel">
    <view class="hd-filter-section">
      <text class="hd-filter-section-title">{{
        $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerManage.e71030')
      }}</text>
      <view class="hd-filter-tags">
        <view
          v-for="opt in statusOptions"
          :key="opt.value"
          class="hd-filter-tag"
          :class="{ 'hd-filter-tag--active': isStatusActive(opt.value) }"
          hover-class="hd-filter-tag--hover"
          :hover-stay-time="100"
          @click="$emit('select-status', opt.value)"
        >
          <text class="hd-filter-tag-txt">{{ opt.label }}</text>
        </view>
      </view>
    </view>
    <view class="hd-filter-actions">
      <view
        class="hd-filter-btn-reset"
        hover-class="hd-filter-btn-reset--active"
        :hover-stay-time="100"
        @click="$emit('reset')"
      >
        <text class="hd-filter-btn-reset-txt">{{
          $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerManage.6efa45')
        }}</text>
      </view>
      <view
        class="hd-filter-btn-confirm"
        hover-class="hd-filter-btn-confirm--active"
        :hover-stay-time="100"
        @click="$emit('confirm')"
      >
        <text class="hd-filter-btn-confirm-txt">{{
          $t('common.confirm')
        }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  statusOptions: { type: Array, default: () => [] },
  isStatusActive: { type: Function, required: true },
});

defineEmits(['select-status', 'reset', 'confirm']);
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-list-shared.scss';
</style>
