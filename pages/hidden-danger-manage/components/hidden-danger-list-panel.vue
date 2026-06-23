<template>
  <view class="hd-body">
    <scroll-view
      class="hd-list-scroll"
      scroll-y
      :show-scrollbar="false"
      :lower-threshold="120"
      refresher-enabled
      :refresher-triggered="refresherTriggered"
      @scrolltolower="$emit('load-more')"
      @refresherrefresh="$emit('refresh')"
      @refresherrestore="$emit('refresh-restore')"
    >
      <view class="hd-list-pad">
        <view v-if="loading" class="loading-wrap">
          <u-loading-icon mode="circle" size="40" />
        </view>
        <view v-else-if="recordList.length === 0" class="hd-empty">
          <u-empty
            mode="list"
            :text="$t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerManage.166114')"
            margin-top="80"
          />
        </view>

        <template v-else>
          <view
            v-for="item in recordList"
            :key="item.id"
            class="hd-card"
            hover-class="hd-card--hover"
            :hover-stay-time="100"
            @click="$emit('card-click', item)"
          >
            <view class="hd-card-head">
              <text class="hd-card-title">{{ item.equipmentTitle }}</text>
              <view class="hd-tag" :class="item.tagClass">
                <text class="hd-tag-txt">{{
                  getStatusLabel(item.status)
                }}</text>
              </view>
            </view>
            <view class="hd-card-meta">
              <text class="hd-meta-item">{{
                $t('ehs.hiddenDanger.currentNode', { name: item.nodeName || '' })
              }}</text>
              <text class="hd-meta-item">{{
                $t('ehs.hiddenDanger.initiator', {
                  name: item.initiatorName || '',
                })
              }}</text>
            </view>
            <view class="hd-card-divider" />
            <view class="hd-card-foot">
              <view class="hd-time-wrap">
                <u-icon name="clock" size="24rpx" color="#999999" />
                <text class="hd-time-txt">{{
                  formatFindDate(item.findDate)
                }}</text>
              </view>
              <u-icon
                v-if="item.showArrow"
                name="arrow-right"
                size="28rpx"
                color="#cccccc"
              />
            </view>
          </view>
          <view v-if="recordList.length" class="hd-load-more">
            <text v-if="noMore" class="hd-load-more-txt">{{
              $t('ehs.hiddenDanger.hiddenDangerManageComponentsFaultInfoPickerPopup.dd5147')
            }}</text>
            <text v-else-if="loadMoreLoading" class="hd-load-more-txt">{{
              $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.469f76')
            }}</text>
          </view>
        </template>

        <view
          v-if="!loading && recordList.length > 0"
          class="hd-list-footer-space"
        />
      </view>
    </scroll-view>
    <view
      v-if="filterVisible"
      class="hd-filter-mask"
      @click="$emit('close-filter')"
    />
  </view>
</template>

<script setup>
import { formatFindDate } from '../utils/hidden-danger-list-format.js';

defineProps({
  recordList: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  loadMoreLoading: { type: Boolean, default: false },
  noMore: { type: Boolean, default: false },
  refresherTriggered: { type: Boolean, default: false },
  filterVisible: { type: Boolean, default: false },
  getStatusLabel: { type: Function, required: true },
});

defineEmits([
  'load-more',
  'refresh',
  'refresh-restore',
  'card-click',
  'close-filter',
]);
</script>

<style lang="scss" scoped>
.hd-body {
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
  flex-direction: column;
  margin-top: -150rpx;
}

@import '../utils/hidden-danger-list-shared.scss';
</style>
