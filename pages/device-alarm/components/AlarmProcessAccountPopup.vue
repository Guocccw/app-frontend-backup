<template>
  <custom-bottom-popup v-model:show="visible" :title="$t('device.alarm.deviceAlarmAlarmProcess.b27bd0')" :scroll="false"
    max-height="86vh" body-padding="0">
    <view class="popup-search">
      <u-icon name="search" size="32rpx" color="#98a2b3" />
      <input v-model="accountKeyword" class="popup-search-input" type="text" confirm-type="search"
        :placeholder="$t('device.alarm.deviceAlarmAlarmProcess.7ca1e0')" placeholder-class="popup-search-placeholder"
        @input="onKeywordInput" @confirm="$emit('search')" />
    </view>

    <scroll-view class="popup-list" scroll-y :show-scrollbar="false" :lower-threshold="120"
      @scrolltolower="$emit('load-more')">
      <view v-if="accountLoading && !accountList.length" class="popup-empty">
        <u-loading-icon mode="circle" size="40" />
      </view>
      <view v-else-if="!accountList.length" class="popup-empty">
        <u-empty mode="list" :text="$t('device.alarm.deviceAlarmAlarmProcess.2c829f')" margin-top="80" />
      </view>
      <template v-else>
        <view v-for="item in accountList" :key="item.id" class="list-row" hover-class="list-row--hover"
          :hover-stay-time="100" @click="$emit('select', item)">
          <view class="list-main">
            <text class="list-title">{{ item.personName || item.accountName || '—' }}</text>
            <text v-if="item.accountName && item.personName !== item.accountName" class="list-sub">{{
              item.accountName }}</text>
          </view>
          <u-icon v-if="isSelected(item)" name="checkmark" size="34rpx" color="#1478ff" />
        </view>
        <view class="popup-load-more">
          <text v-if="accountLoadingMore" class="popup-load-text">{{ $t('device.loading') }}</text>
          <text v-else-if="!accountHasMore" class="popup-load-text">{{ $t('device.repairNoMore') }}</text>
        </view>
      </template>
    </scroll-view>
  </custom-bottom-popup>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  show: { type: Boolean, default: false },
  accountList: { type: Array, default: () => [] },
  accountLoading: { type: Boolean, default: false },
  accountLoadingMore: { type: Boolean, default: false },
  accountHasMore: { type: Boolean, default: true },
  currentAccountId: { type: [String, Number], default: '' },
  accountKeyword: { type: String, default: '' },
});

const emit = defineEmits(['update:show', 'update:accountKeyword', 'select', 'search', 'load-more', 'keyword-input']);

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val),
});

const accountKeyword = computed({
  get: () => props.accountKeyword,
  set: (val) => emit('update:accountKeyword', val),
});

function isSelected(item) {
  return Boolean(props.currentAccountId && String(props.currentAccountId) === String(item?.id));
}

function onKeywordInput() {
  emit('keyword-input');
}
</script>

<style lang="scss" scoped>
.popup-search {
  display: flex;
  align-items: center;
  gap: 16rpx;
  height: 72rpx;
  margin: 0 24rpx 16rpx;
  padding: 0 24rpx;
  border-radius: 8rpx;
  background-color: #f4f6f8;
  box-sizing: border-box;
}

.popup-search-input {
  flex: 1;
  min-width: 0;
  height: 72rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 72rpx;
}

.popup-search-placeholder {
  color: #9b9b9b;
  font-size: 28rpx;
}

.popup-list {
  height: 56vh;
  min-height: 0;
  padding: 0 24rpx 24rpx;
  box-sizing: border-box;
}

.popup-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300rpx;
}

.list-row {
  display: flex;
  align-items: center;
  min-height: 100rpx;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  box-sizing: border-box;
}

.list-row--hover {
  opacity: 0.82;
}

.list-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.list-title {
  color: #333333;
  font-size: 30rpx;
  line-height: 42rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.list-sub {
  color: #8b8b8b;
  font-size: 24rpx;
  line-height: 34rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.popup-load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 80rpx;
}

.popup-load-text {
  color: #999999;
  font-size: 24rpx;
  line-height: 34rpx;
}
</style>
