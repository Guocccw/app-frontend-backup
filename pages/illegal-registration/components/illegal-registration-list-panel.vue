<template>
  <view class="ir-list-pad">
    <view
      v-for="item in recordList"
      :key="item.id"
      class="ir-card"
      hover-class="ir-card--hover"
      :hover-stay-time="100"
      @click="$emit('card-click', item)"
    >
      <view class="ir-card-head">
        <text class="ir-card-code">{{ item.code }}</text>
        <view v-if="item.partyLabel" class="ir-tag" :class="item.tagClass">
          <text class="ir-tag-txt">{{ item.partyLabel }}</text>
        </view>
      </view>

      <view class="ir-card-body">
        <view class="ir-row">
          <text class="ir-label">{{ $t('ehs.illegalDeptLabel') }}</text>
          <text class="ir-value">{{ item.departmentText }}</text>
        </view>
        <view class="ir-row">
          <text class="ir-label">{{ $t('ehs.illegalAddressLabel') }}</text>
          <text class="ir-value ir-value--ellipsis">{{ item.addressText }}</text>
        </view>
        <view class="ir-row">
          <text class="ir-label">{{ $t('ehs.illegalTimeLabel') }}</text>
          <text class="ir-value">{{ item.timeText }}</text>
        </view>
        <view class="ir-row">
          <text class="ir-label">{{ $t('ehs.illegalActivityLabel') }}</text>
          <text class="ir-value ir-value--ellipsis">{{
            item.activityText
          }}</text>
        </view>
      </view>
    </view>

    <view v-if="recordList.length > 0" class="ir-list-footer-space" />
  </view>
</template>

<script setup>
defineProps({
  recordList: { type: Array, default: () => [] },
});

defineEmits(['card-click']);
</script>

<style lang="scss" scoped>
@import '../utils/illegal-registration-list-shared.scss';
</style>
