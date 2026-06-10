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
            <view class="rp-card-row">
              <text class="rp-row-label">{{
                $t('device.repairOrderDate')
              }}</text>
              <text class="rp-row-value">{{ item.orderDateText }}</text>
            </view>
            <view v-if="item.descText" class="rp-card-row rp-card-row--desc">
              <text class="rp-row-label">{{
                $t('device.repairMaintDesc')
              }}</text>
              <text class="rp-row-value rp-row-value--ellipsis">{{
                item.descText
              }}</text>
            </view>
            <view class="rp-card-foot">
              <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
            </view>
          </view>
          <view v-if="recordList.length" class="rp-load-more">
            <text v-if="noMore" class="rp-load-more-txt">{{
              $t('device.repairNoMore')
            }}</text>
            <text v-else-if="loadMoreLoading" class="rp-load-more-txt">{{
              $t('device.repairLoadingMore')
            }}</text>
          </view>
        </template>
      </view>
    </scroll-view>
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
  isItemSelected: { type: Function, required: true },
});

defineEmits([
  'load-more',
  'refresh',
  'refresh-restore',
  'card-click',
  'toggle-select',
]);
</script>

<style lang="scss" scoped>
.rp-body {
  flex: 1;
  min-height: 1000rpx;
  height: 0;
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

.rp-list-scroll {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
}

.rp-list-pad {
  padding: 20rpx 24rpx 180rpx;
  box-sizing: border-box;
}

.rp-card {
  position: relative;
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 28rpx 28rpx 20rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
  overflow: hidden;
  background-image: url(/static/image/todo/item_bg.png);
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-position: center 2px;
}

.rp-card:has(.rp-card-check) {
  padding-left: 80rpx;
}

.rp-card--hover {
  opacity: 0.96;
}

.rp-card-check {
  position: absolute;
  left: 24rpx;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
}

.rp-check-box {
  width: 36rpx;
  height: 36rpx;
  border-radius: 8rpx;
  border: 2rpx solid #cccccc;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  background-color: #ffffff;
}

.rp-check-box--on {
  border-color: $mainColor;
  background-color: $mainColor;
}

.rp-card-head {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.rp-card-title {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.rp-tag {
  flex-shrink: 0;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
}

.rp-tag-txt {
  font-size: 24rpx;
  font-weight: 500;
  line-height: 32rpx;
}

.rp-tag--dispatch {
  background-color: #fff3e6;

  .rp-tag-txt {
    color: #fa8c16;
  }
}

.rp-tag--pending {
  background-color: #fff1f0;

  .rp-tag-txt {
    color: #ff4d4f;
  }
}

.rp-tag--executed {
  background-color: #e8f3ff;

  .rp-tag-txt {
    color: #1677ff;
  }
}

.rp-tag--accepted {
  background-color: #f5f5f5;

  .rp-tag-txt {
    color: #8c8c8c;
  }
}

.rp-card-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 12rpx;
  margin-bottom: 8rpx;
}

.rp-card-row--desc {
  margin-bottom: 12rpx;
}

.rp-row-label {
  flex-shrink: 0;
  font-size: 26rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.rp-row-value {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: $textColor;
  line-height: 40rpx;
}

.rp-row-value--ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rp-card-foot {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  padding-top: 4rpx;
}

.rp-empty {
  padding-top: 40rpx;
}

.rp-load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0 8rpx;
}

.rp-load-more-txt {
  font-size: 24rpx;
  color: #999999;
  line-height: 36rpx;
}
</style>
