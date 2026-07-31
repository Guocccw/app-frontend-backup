<template>
  <view class="ird-panel">
    <view class="ird-row">
      <text class="ird-label">{{ $t('ehs.illegalDetailParty') }}</text>
      <text class="ird-value">{{ detail.partyLabel }}</text>
    </view>

    <view class="ird-row">
      <text class="ird-label ird-label--accent">{{
        $t('ehs.illegalDetailDept')
      }}</text>
      <text class="ird-value ird-value--accent">{{
        detail.departmentText
      }}</text>
    </view>

    <view class="ird-row">
      <text class="ird-label">{{ $t('ehs.illegalDetailDefaulter') }}</text>
      <text class="ird-value">{{ detail.defaultersText }}</text>
    </view>

    <view class="ird-row">
      <text class="ird-label">{{ $t('ehs.illegalDetailTime') }}</text>
      <text class="ird-value">{{ detail.timeText }}</text>
    </view>

    <view class="ird-row">
      <text class="ird-label">{{ $t('ehs.illegalDetailRegion') }}</text>
      <text class="ird-value">{{ detail.regionText }}</text>
    </view>

    <view class="ird-row">
      <text class="ird-label ird-label--accent">{{
        $t('ehs.illegalDetailAddress')
      }}</text>
      <text class="ird-value ird-value--accent">{{ detail.addressText }}</text>
    </view>

    <view class="ird-row">
      <text class="ird-label">{{ $t('ehs.illegalDetailDiscover') }}</text>
      <text class="ird-value">{{ detail.discoverText }}</text>
    </view>

    <view class="ird-row ird-row--images">
      <text class="ird-label">{{ $t('ehs.illegalDetailPhotos') }}</text>
      <view v-if="detail.imageUrls.length" class="ird-images">
        <image
          v-for="(url, index) in detail.imageUrls"
          :key="`${url}-${index}`"
          class="ird-image"
          :src="url"
          mode="aspectFill"
          @click="$emit('preview', index)"
        />
      </view>
      <text v-else class="ird-value ird-value--block">--</text>
    </view>

    <view class="ird-row ird-row--block">
      <text class="ird-label ird-label--accent">{{
        $t('ehs.illegalDetailActivity')
      }}</text>
      <text class="ird-value ird-value--accent">{{ detail.activityText }}</text>
    </view>

    <view class="ird-row">
      <text class="ird-label">{{ $t('ehs.illegalDetailBasis') }}</text>
      <text class="ird-value">{{ detail.basisText }}</text>
    </view>

    <view class="ird-row">
      <text class="ird-label">{{ $t('ehs.illegalDetailOpinion') }}</text>
      <text class="ird-value">{{ detail.opinionText }}</text>
    </view>

    <view class="ird-row">
      <text class="ird-label">{{ $t('ehs.illegalDetailResult') }}</text>
      <text class="ird-value">{{ detail.resultText }}</text>
    </view>
  </view>
</template>

<script setup>
defineProps({
  detail: { type: Object, required: true },
});

defineEmits(['preview']);
</script>

<style lang="scss" scoped>
@import '../utils/illegal-registration-detail-shared.scss';
</style>
