<template>
  <view class="rp-body">
    <scroll-view
      class="rp-list-scroll"
      scroll-y
      :show-scrollbar="false"
      :lower-threshold="120"
      refresher-enabled
      :refresher-triggered="refresherTriggered"
      @scrolltolower="$emit('load-more')"
      @refresherrefresh="$emit('refresh')"
      @refresherrestore="$emit('refresh-restore')"
    >
      <view class="rp-list-pad">
        <view v-if="loading" class="loading-wrap">
          <u-loading-icon mode="circle" size="40" />
        </view>
        <view v-else-if="recordList.length === 0" class="rp-empty">
          <u-empty
            mode="list"
            :text="$t('device.repairEmptyList')"
            margin-top="80"
          />
        </view>

        <template v-else>
          <view
            v-for="item in recordList"
            :key="item.id"
            class="rp-card"
            hover-class="rp-card--hover"
            :hover-stay-time="100"
            @click="$emit('card-click', item)"
          >
            <view
              v-if="batchFlag"
              class="rp-card-check"
              @click.stop="$emit('toggle-select', item.id)"
            >
              <view
                class="rp-check-box"
                :class="{ 'rp-check-box--on': isItemSelected(item.id) }"
              >
                <u-icon
                  v-if="isItemSelected(item.id)"
                  name="checkmark"
                  size="24rpx"
                  color="#ffffff"
                />
              </view>
            </view>
            <view class="rp-card-head">
              <text class="rp-card-title">{{ item.equipmentTitle }}</text>
              <view class="rp-tag" :class="item.tagClass">
                <text class="rp-tag-txt">{{ item.statusLabel }}</text>
              </view>
            </view>
            <view class="rp-card-meta">
              <text class="rp-meta-item"
                >{{ $t('device.repairListExecutor') }}
                {{ item.executorText }}</text
              >
              <text class="rp-meta-item"
                >{{ $t('device.repairListPlanTime') }}
                {{ item.planTimeText }}</text
              >
            </view>
            <view class="rp-card-divider" />
            <view class="rp-card-foot">
              <view class="rp-time-wrap">
                <u-icon name="clock" size="24rpx" color="#999999" />
                <text class="rp-time-txt">{{ item.completeTimeText }}</text>
              </view>
              <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
            </view>
          </view>
          <view v-if="recordList.length" class="rp-load-more">
            <text v-if="noMore" class="rp-load-more-txt">{{
              $t('device.repairNoMore')
            }}</text>
            <text v-else-if="loadMoreLoading" class="rp-load-more-txt">{{
              $t('device.loading')
            }}</text>
          </view>
        </template>

        <view
          v-if="!loading && recordList.length > 0"
          class="rp-list-footer-space"
        />
      </view>
    </scroll-view>
    <view
      v-if="filterVisible"
      class="rp-filter-mask"
      @click="$emit('close-filter')"
    />
  </view>
</template>

<script setup>
defineProps({
  recordList: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  loadMoreLoading: { type: Boolean, default: false },
  noMore: { type: Boolean, default: false },
  refresherTriggered: { type: Boolean, default: false },
  batchFlag: { type: Boolean, default: false },
  filterVisible: { type: Boolean, default: false },
  isItemSelected: { type: Function, required: true },
});

defineEmits([
  'load-more',
  'refresh',
  'refresh-restore',
  'card-click',
  'toggle-select',
  'close-filter',
]);
</script>

<style lang="scss" scoped>
.rp-body {
  // flex: 1;
  // min-height: 0;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  margin-top: -150rpx;
}

@import '../utils/repair-list-shared.scss';
</style>
