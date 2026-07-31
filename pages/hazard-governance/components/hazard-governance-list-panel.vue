<template>
  <view class="hg-list-pad">
    <view
      v-for="item in recordList"
      :key="item.id"
      class="hg-card"
      :class="item.accentClass"
      hover-class="hg-card--hover"
      :hover-stay-time="100"
      @click="$emit('card-click', item)"
    >
      <view class="hg-card-accent" />

      <view class="hg-card-head">
        <text class="hg-card-title">{{ item.gradeLabel }}</text>
        <view class="hg-status" :class="item.statusClass">
          <text class="hg-status-txt">{{ item.statusLabel }}</text>
        </view>
      </view>

      <text class="hg-card-desc">{{ item.descText }}</text>

      <view class="hg-card-foot">
        <view class="hg-meta">
          <view class="hg-meta-item">
            <u-icon name="map" size="24rpx" color="#8A9199" />
            <text class="hg-meta-txt">{{ item.locationText }}</text>
          </view>
          <view v-if="item.remainText" class="hg-meta-item">
            <u-icon name="clock" size="24rpx" color="#8A9199" />
            <text class="hg-meta-txt">{{ item.remainText }}</text>
          </view>
        </view>
        <view
          class="hg-action"
          hover-class="hg-card--hover"
          :hover-stay-time="100"
          @click.stop="$emit('process', item)"
        >
          <text class="hg-action-txt">{{ $t('ehs.hgProcess') }}</text>
          <u-icon name="arrow-right" size="24rpx" color="#006fff" />
        </view>
      </view>
    </view>

    <view v-if="recordList.length > 0" class="hg-list-footer-space" />
  </view>
</template>

<script setup>
defineProps({
  recordList: { type: Array, default: () => [] },
});

defineEmits(['card-click', 'process']);
</script>

<style lang="scss" scoped>
@import '../utils/hazard-governance-list-shared.scss';
</style>
