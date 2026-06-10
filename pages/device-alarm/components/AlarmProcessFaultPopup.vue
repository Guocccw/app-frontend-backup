<template>
  <custom-bottom-popup v-model:show="visible" :title="$t('device.alarm.deviceAlarmAlarmProcess.cb4808')" :scroll="false"
    max-height="86vh" body-padding="0">
    <view class="popup-search">
      <u-icon name="search" size="32rpx" color="#98a2b3" />
      <input v-model="faultKeyword" class="popup-search-input" type="text" confirm-type="search"
        :placeholder="$t('device.alarm.deviceAlarmAlarmProcess.6e016c')" placeholder-class="popup-search-placeholder"
        @input="onKeywordInput" @confirm="$emit('search')" />
    </view>

    <scroll-view class="popup-list popup-list--with-footer" scroll-y :show-scrollbar="false">
      <view v-if="faultLoading" class="popup-empty">
        <u-loading-icon mode="circle" size="40" />
      </view>
      <view v-else-if="!faultList.length" class="popup-empty">
        <u-empty mode="list" :text="$t('device.alarm.deviceAlarmAlarmProcess.0dc759')" margin-top="80" />
      </view>
      <template v-else>
        <view v-for="item in faultList" :key="item.id" class="list-row" hover-class="list-row--hover"
          :hover-stay-time="100" @click="$emit('toggle-fault', item)">
          <view class="list-main">
            <text class="list-title">{{ item.name || '—' }}</text>
            <text class="list-sub">{{ item.code || '—' }}</text>
          </view>
          <view class="multi-check" :class="{ 'multi-check--active': isFaultChecked(item) }">
            <u-icon v-if="isFaultChecked(item)" name="checkmark" size="24rpx" color="#ffffff" />
          </view>
        </view>
      </template>
    </scroll-view>

    <template #footer>
      <view class="popup-footer-btn" hover-class="popup-footer-btn--hover" :hover-stay-time="100"
        @click="$emit('confirm')">
        <text class="popup-footer-btn-text">{{ $t('device.confirm') }}</text>
      </view>
    </template>
  </custom-bottom-popup>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  show: { type: Boolean, default: false },
  faultList: { type: Array, default: () => [] },
  faultLoading: { type: Boolean, default: false },
  pendingFaults: { type: Array, default: () => [] },
  faultKeyword: { type: String, default: '' },
});

const emit = defineEmits(['update:show', 'update:faultKeyword', 'toggle-fault', 'confirm', 'search', 'keyword-input']);

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val),
});

const faultKeyword = computed({
  get: () => props.faultKeyword,
  set: (val) => emit('update:faultKeyword', val),
});

function isFaultChecked(item) {
  return props.pendingFaults.some(row => String(row.id) === String(item?.id));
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

.popup-list--with-footer {
  height: 50vh;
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

.multi-check {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  border: 2rpx solid #d0d5dd;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.multi-check--active {
  border-color: #1478ff;
  background-color: #1478ff;
}

.popup-footer-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 84rpx;
  border-radius: 8rpx;
  background-color: #1478ff;
}

.popup-footer-btn--hover {
  opacity: 0.84;
}

.popup-footer-btn-text {
  color: #ffffff;
  font-size: 30rpx;
  line-height: 42rpx;
  font-weight: 500;
}
</style>
