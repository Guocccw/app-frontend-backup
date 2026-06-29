<template>
  <u-popup
    :show="show"
    mode="center"
    round="24"
    :close-on-click-overlay="false"
    @close="$emit('close')"
  >
    <view class="rp-batch-dialog">
      <text class="rp-batch-dialog-title">{{ title }}</text>

      <template v-if="batchType === 'dispatch'">
        <view
          class="rp-batch-field rp-batch-field--select"
          hover-class="rp-batch-field--hover"
          :hover-stay-time="100"
          @click="$emit('select-maintainer')"
        >
          <view class="rp-batch-field-label-row">
            <text class="rp-batch-required">*</text>
            <text class="rp-batch-field-label">{{
              $t('repair.repairTaskMaintainer')
            }}</text>
          </view>
          <view class="rp-batch-field-right">
            <text
              class="rp-batch-field-value"
              :class="{
                'rp-batch-field-value--empty': !maintainerLabel,
              }"
            >
              {{ maintainerLabel || $t('repair.repairTaskPleaseSelect') }}
            </text>
            <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
          </view>
        </view>
        <view
          class="rp-batch-field rp-batch-field--select"
          hover-class="rp-batch-field--hover"
          :hover-stay-time="100"
          @click="$emit('select-safety-leader')"
        >
          <text class="rp-batch-field-label">{{
            $t('repair.repairTaskSafetyLeader')
          }}</text>
          <view class="rp-batch-field-right">
            <text
              class="rp-batch-field-value"
              :class="{
                'rp-batch-field-value--empty': !safetyLeaderLabel,
              }"
            >
              {{ safetyLeaderLabel || $t('repair.repairTaskPleaseSelect') }}
            </text>
            <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
          </view>
        </view>
        <view class="rp-batch-field">
          <text class="rp-batch-field-label">{{
            $t('repair.repairTaskCooperateStaff')
          }}</text>
          <input
            :value="formData.cooperateWithStaff"
            class="rp-batch-input"
            type="text"
            maxlength="20"
            :placeholder="$t('repair.repairTaskCooperateStaffPh')"
            placeholder-class="rp-batch-input-ph"
            @input="onCooperateInput"
          />
        </view>
      </template>

      <template v-else-if="batchType === 'finished'">
        <view class="rp-batch-field rp-batch-field--block">
          <text class="rp-batch-field-label">{{
            $t('repair.repairBatchCompleteDesc')
          }}</text>
          <textarea
            :value="formData.completeDesc"
            class="rp-batch-textarea"
            :placeholder="$t('repair.repairPendingExecCompletionDescPh')"
            placeholder-class="rp-batch-textarea-ph"
            maxlength="512"
            :show-confirm-bar="false"
            @input="onCompleteDescInput"
          />
        </view>
        <view
          class="rp-batch-field rp-batch-field--select"
          hover-class="rp-batch-field--hover"
          :hover-stay-time="100"
          @click="$emit('open-datetime', 'maintTaskStartDate')"
        >
          <view class="rp-batch-field-label-row">
            <text class="rp-batch-required">*</text>
            <text class="rp-batch-field-label">{{
              $t('repair.repairBatchActualStart')
            }}</text>
          </view>
          <view class="rp-batch-field-right">
            <text
              class="rp-batch-field-value"
              :class="{
                'rp-batch-field-value--empty': !actualStartText,
              }"
            >
              {{ actualStartText || $t('repair.repairTaskPleaseSelect') }}
            </text>
            <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
          </view>
        </view>
        <view
          class="rp-batch-field rp-batch-field--select"
          hover-class="rp-batch-field--hover"
          :hover-stay-time="100"
          @click="$emit('open-datetime', 'maintTaskEndDate')"
        >
          <view class="rp-batch-field-label-row">
            <text class="rp-batch-required">*</text>
            <text class="rp-batch-field-label">{{
              $t('repair.repairBatchActualEnd')
            }}</text>
          </view>
          <view class="rp-batch-field-right">
            <text
              class="rp-batch-field-value"
              :class="{ 'rp-batch-field-value--empty': !actualEndText }"
            >
              {{ actualEndText || $t('repair.repairTaskPleaseSelect') }}
            </text>
            <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
          </view>
        </view>
      </template>

      <template v-else-if="batchType === 'delay'">
        <view class="rp-batch-field rp-batch-field--block">
          <text class="rp-batch-field-label">{{
            $t('repair.repairBatchDelayDesc')
          }}</text>
          <textarea
            :value="formData.delayDescription"
            class="rp-batch-textarea"
            :placeholder="$t('repair.repairPendingExecDelayDesc')"
            placeholder-class="rp-batch-textarea-ph"
            maxlength="200"
            :show-confirm-bar="false"
            @input="onDelayDescInput"
          />
        </view>
      </template>

      <view class="rp-batch-dialog-actions">
        <view
          class="rp-batch-dialog-btn rp-batch-dialog-btn--cancel"
          hover-class="rp-batch-dialog-btn--active"
          :hover-stay-time="100"
          @click="$emit('close')"
        >
          <text
            class="rp-batch-dialog-btn-txt rp-batch-dialog-btn-txt--cancel"
            >{{ $t('common.cancel') }}</text
          >
        </view>
        <view
          class="rp-batch-dialog-btn rp-batch-dialog-btn--confirm"
          hover-class="rp-batch-dialog-btn--active"
          :hover-stay-time="100"
          @click="$emit('confirm')"
        >
          <text class="rp-batch-dialog-btn-txt">{{
            $t('repair.repairConfirm')
          }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';
defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: '' },
  batchType: { type: String, default: '' },
  formData: { type: Object, default: () => ({}) },
  maintainerLabel: { type: String, default: '' },
  safetyLeaderLabel: { type: String, default: '' },
  actualStartText: { type: String, default: '' },
  actualEndText: { type: String, default: '' },
});

const emit = defineEmits([
  'close',
  'confirm',
  'select-maintainer',
  'select-safety-leader',
  'open-datetime',
  'update-field',
]);

const onCooperateInput = event => {
  emit('update-field', 'cooperateWithStaff', event.detail.value);
};

const onCompleteDescInput = event => {
  emit('update-field', 'completeDesc', event.detail.value);
};

const onDelayDescInput = event => {
  emit('update-field', 'delayDescription', event.detail.value);
};
</script>

<style lang="scss" scoped>
.rp-batch-dialog {
  width: 640rpx;
  max-width: 92vw;
  padding: 32rpx;
  box-sizing: border-box;
  background-color: $appLightBgColor;
  border-radius: 24rpx;
}

.rp-batch-dialog-title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
  text-align: center;
  margin-bottom: 24rpx;
}

.rp-batch-field {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 20rpx 0;
  border-bottom: 1rpx solid $uni-bg-color-hover;
  box-sizing: border-box;
}

.rp-batch-field--block {
  flex-direction: column;
  align-items: stretch;
}

.rp-batch-field--select {
  cursor: pointer;
}

.rp-batch-field--hover {
  opacity: 0.88;
}

.rp-batch-field-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4rpx;
  flex-shrink: 0;
}

.rp-batch-field-label {
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  flex-shrink: 0;
}

.rp-batch-required {
  font-size: 28rpx;
  color: $errorColor;
  line-height: 40rpx;
}

.rp-batch-field-right {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}

.rp-batch-field-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
}

.rp-batch-field-value--empty {
  color: $textLighterColor;
}

.rp-batch-input {
  flex: 1;
  min-width: 0;
  height: 40rpx;
  font-size: 28rpx;
  color: $textColor;
  text-align: right;
}

.rp-batch-input-ph {
  color: $textLighterColor;
}

.rp-batch-textarea {
  width: 100%;
  min-height: 160rpx;
  margin-top: 12rpx;
  padding: 16rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  background-color: $uni-bg-color-grey;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.rp-batch-textarea-ph {
  color: $textLighterColor;
}

.rp-batch-dialog-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24rpx;
  margin-top: 32rpx;
}

.rp-batch-dialog-btn {
  flex: 1;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;
  box-sizing: border-box;
}

.rp-batch-dialog-btn--cancel {
  border: 2rpx solid $mainColor;
  background-color: $appLightBgColor;
}

.rp-batch-dialog-btn--confirm {
  background-color: $mainColor;
}

.rp-batch-dialog-btn--active {
  opacity: 0.88;
}

.rp-batch-dialog-btn-txt {
  font-size: 30rpx;
  color: $appLightBgColor;
  font-weight: 500;
}

.rp-batch-dialog-btn-txt--cancel {
  color: $mainColor;
}
</style>
