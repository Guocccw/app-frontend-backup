<template>
  <view class="rp-filter-panel">
    <view class="rp-filter-section">
      <text class="rp-filter-section-title">{{
        $t('device.repairFilterStatus')
      }}</text>
      <view class="rp-filter-tags">
        <view
          v-for="opt in statusOptions"
          :key="opt.value"
          class="rp-filter-tag"
          :class="{ 'rp-filter-tag--active': isStatusActive(opt.value) }"
          hover-class="rp-filter-tag--hover"
          :hover-stay-time="100"
          @click="$emit('select-status', opt.value)"
        >
          <text class="rp-filter-tag-txt">{{ opt.label }}</text>
        </view>
      </view>
    </view>
    <view class="rp-filter-actions">
      <view
        class="rp-filter-btn-reset"
        hover-class="rp-filter-btn-reset--active"
        :hover-stay-time="100"
        @click="$emit('reset')"
      >
        <text class="rp-filter-btn-reset-txt">{{
          $t('device.repairReset')
        }}</text>
      </view>
      <view
        class="rp-filter-btn-confirm"
        hover-class="rp-filter-btn-confirm--active"
        :hover-stay-time="100"
        @click="$emit('confirm')"
      >
        <text class="rp-filter-btn-confirm-txt">{{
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
@import '../utils/repair-list-shared.scss';
</style>
