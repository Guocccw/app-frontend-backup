<template>
  <view class="alarm-process-page">
    <custom-nav-bar :title="$t('device.alarm.deviceAlarmAlarmProcess.ee9566')" :show-back="true" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <view class="alarm-process-scroll">
      <view class="alarm-process-form">
        <view v-for="row in visibleRows" :key="row.key" class="form-row"
          :class="{ 'form-row--readonly': !row.clickable }" hover-class="form-row--hover" :hover-stay-time="100"
          @click="openField(row)">
          <view class="form-label">
            <text v-if="row.required" class="required-star">*</text>
            <text>{{ row.label }}</text>
          </view>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ 'form-value--placeholder': row.placeholder }">
              {{ row.text }}
            </text>
            <u-icon v-if="row.clickable" name="arrow-right" size="36rpx" color="#9a9a9a" />
          </view>
        </view>

        <view class="textarea-block">
          <text class="textarea-title">{{ $t('device.alarm.deviceAlarmAlarmProcess.894cc1') }}</text>
          <textarea v-model="form.processContent" class="textarea-input" :placeholder="$t('device.alarm.deviceAlarmAlarmProcess.15aa4d')"
            placeholder-class="textarea-placeholder" :maxlength="500" :cursor-spacing="140" />
        </view>

        <view v-if="!isFalseAlarm" class="textarea-block textarea-block--last">
          <text class="textarea-title">{{ $t('device.alarm.deviceAlarmAlarmProcess.d7fa90') }}</text>
          <textarea v-model="form.suggestion" class="textarea-input" :placeholder="$t('device.alarm.deviceAlarmAlarmProcess.e0e950')"
            placeholder-class="textarea-placeholder" :maxlength="500" :cursor-spacing="140" />
        </view>
      </view>
    </view>

    <view class="alarm-process-footer">
      <view class="footer-btn footer-btn--cancel" hover-class="footer-btn--hover" :hover-stay-time="100"
        @click="handleCancel">
        <text class="footer-btn-text footer-btn-text--cancel">{{ $t('device.cancel') }}</text>
      </view>
      <view class="footer-btn footer-btn--confirm" :class="{ 'footer-btn--disabled': submitting }"
        hover-class="footer-btn--hover" :hover-stay-time="100" @click="handleSubmit">
        <text class="footer-btn-text footer-btn-text--confirm">{{ submitting ? $t('device.repairTaskSaving') : $t('device.confirm') }}</text>
      </view>
    </view>

    <custom-bottom-popup v-model:show="optionPopupShow" :title="activeOptionTitle" :scroll="false" max-height="70vh"
      body-padding="0 24rpx 24rpx">
      <view class="option-list">
        <view v-for="item in activeOptions" :key="item.value" class="option-row"
          :class="{ 'option-row--active': isOptionActive(item) }" hover-class="option-row--hover" :hover-stay-time="100"
          @click="selectOption(item)">
          <text class="option-text">{{ item.label }}</text>
          <u-icon v-if="isOptionActive(item)" name="checkmark" size="34rpx" color="#1478ff" />
        </view>
      </view>
    </custom-bottom-popup>

    <alarm-process-fault-popup
      v-model:show="faultPopupShow"
      v-model:fault-keyword="faultKeyword"
      :fault-list="faultList"
      :fault-loading="faultLoading"
      :pending-faults="pendingFaults"
      @toggle-fault="toggleFault"
      @confirm="confirmFaults"
      @search="loadFaultList"
      @keyword-input="onFaultKeywordInput"
    />

    <alarm-process-account-popup
      v-model:show="accountPopupShow"
      v-model:account-keyword="accountKeyword"
      :account-list="accountList"
      :account-loading="accountLoading"
      :account-loading-more="accountLoadingMore"
      :account-has-more="accountHasMore"
      :current-account-id="form.executorAccount?.id || ''"
      @select="selectAccount"
      @search="loadAccountFirstPage"
      @keyword-input="onAccountKeywordInput"
      @load-more="loadMoreAccounts"
    />
  </view>
</template>

<script setup>
import { useAlarmProcessData } from './composables/useAlarmProcessData.js';
import AlarmProcessFaultPopup from './components/AlarmProcessFaultPopup.vue';
import AlarmProcessAccountPopup from './components/AlarmProcessAccountPopup.vue';

const {
  form,
  submitting,
  isFalseAlarm,
  visibleRows,
  optionPopupShow,
  activeOptions,
  activeOptionTitle,
  isOptionActive,
  selectOption,
  openField,
  faultPopupShow,
  faultKeyword,
  faultList,
  faultLoading,
  pendingFaults,
  toggleFault,
  confirmFaults,
  onFaultKeywordInput,
  loadFaultList,
  accountPopupShow,
  accountKeyword,
  accountList,
  accountLoading,
  accountLoadingMore,
  accountHasMore,
  selectAccount,
  onAccountKeywordInput,
  loadAccountFirstPage,
  loadMoreAccounts,
  handleCancel,
  handleSubmit,
  initPageData,
} = useAlarmProcessData();

onLoad(() => {
  initPageData();
});
</script>

<style lang="scss" scoped>
.alarm-process-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f5;
  font-family: "PingFang SC", sans-serif;
  box-sizing: border-box;
}

.alarm-process-scroll {
  flex: 1;
  min-height: 0;
  padding-bottom: calc(128rpx + env(safe-area-inset-bottom));
  background-color: #f5f5f5;
  -webkit-overflow-scrolling: touch;
  box-sizing: border-box;
}

.alarm-process-form {
  padding: 24rpx 44rpx;
  background-color: #ffffff;
  box-sizing: border-box;
}

.form-row {
  display: flex;
  align-items: center;
  min-height: 100rpx;
  border-bottom: 1rpx solid #eeeeee;
  box-sizing: border-box;
}

.form-row--hover {
  opacity: 0.78;
}

.form-label {
  width: 218rpx;
  min-width: 218rpx;
  display: flex;
  align-items: center;
  color: #707070;
  font-size: 30rpx;
  line-height: 42rpx;
}

.required-star {
  color: #ff4d4f;
  font-size: 30rpx;
  line-height: 42rpx;
}

.form-value-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
}

.form-value {
  flex: 1;
  min-width: 0;
  color: #333333;
  font-size: 30rpx;
  line-height: 42rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.form-value--placeholder {
  color: #9b9b9b;
}

.textarea-block {
  display: flex;
  flex-direction: column;
  padding: 30rpx 0 36rpx;
  min-height: 190rpx;
  border-bottom: 1rpx solid #eeeeee;
  box-sizing: border-box;
}

.textarea-block--last {
  border-bottom: 0;
}

.textarea-title {
  color: #707070;
  font-size: 30rpx;
  line-height: 42rpx;
  margin-bottom: 12rpx;
}

.textarea-input {
  width: 100%;
  min-height: 96rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
  box-sizing: border-box;
}

.textarea-placeholder {
  color: #9b9b9b;
  font-size: 28rpx;
  line-height: 40rpx;
}

.alarm-process-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16rpx;
  padding: 20rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-sizing: border-box;
}

.footer-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.footer-btn--cancel {
  border: 1rpx solid #dddddd;
  background-color: #ffffff;
}

.footer-btn--confirm {
  background-color: #1478ff;
}

.footer-btn--disabled {
  opacity: 0.56;
}

.footer-btn--hover {
  opacity: 0.82;
}

.footer-btn-text {
  font-size: 30rpx;
  line-height: 42rpx;
  font-weight: 500;
}

.footer-btn-text--cancel {
  color: #333333;
}

.footer-btn-text--confirm {
  color: #ffffff;
}

.option-list {
  padding-top: 8rpx;
}

.option-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 92rpx;
  padding: 0 8rpx;
  border-bottom: 1rpx solid #f1f3f6;
  box-sizing: border-box;
}

.option-row--hover {
  background-color: #f7f9fc;
}

.option-row--active .option-text {
  color: #1478ff;
  font-weight: 600;
}

.option-text {
  color: #222222;
  font-size: 30rpx;
  line-height: 42rpx;
}
</style>
