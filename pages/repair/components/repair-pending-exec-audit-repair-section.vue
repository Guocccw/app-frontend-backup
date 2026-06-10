<template>
  <view class="rpea-section rpea-section--gap">
    <view
      class="rpea-section-head"
      hover-class="rpea-section-head--hover"
      :hover-stay-time="100"
      @click="toggleRepairSection"
    >
      <view class="rpea-section-title-wrap">
        <view class="rpea-section-bar" />
        <text class="rpea-section-title">{{
          $t('device.repairTaskRepairSection')
        }}</text>
      </view>
      <u-icon
        :name="repairSectionExpanded ? 'arrow-up' : 'arrow-down'"
        size="28rpx"
        color="#cccccc"
      />
    </view>

    <view v-if="repairSectionExpanded" class="rpea-section-body">
      <view class="rpea-field">
        <text class="rpea-field-label">{{ $t('device.repairTaskInOut') }}</text>
        <text class="rpea-field-value">{{ form.inOutLabel || '—' }}</text>
      </view>
      <view class="rpea-field">
        <text class="rpea-field-label">{{
          $t('device.repairTaskServiceDept')
        }}</text>
        <text class="rpea-field-value">{{ form.serviceDeptLabel || '—' }}</text>
      </view>
      <view class="rpea-field">
        <text class="rpea-field-label">{{
          $t('device.repairTaskSpecialty')
        }}</text>
        <text class="rpea-field-value">{{ form.specialtyLabel || '—' }}</text>
      </view>
      <view class="rpea-field">
        <text class="rpea-field-label">{{
          $t('device.repairPendingExecMaintLeader')
        }}</text>
        <text class="rpea-field-value">{{ form.maintLeaderLabel || '—' }}</text>
      </view>
      <view class="rpea-field">
        <text class="rpea-field-label">{{
          $t('device.repairTaskMaintainer')
        }}</text>
        <text class="rpea-field-value">{{ form.maintainerLabel || '—' }}</text>
      </view>
      <view
        class="rpea-field rpea-field--select"
        hover-class="rpea-field--hover"
        :hover-stay-time="100"
        @click="onSelectSafetyLeader"
      >
        <text class="rpea-field-label">{{
          $t('device.repairTaskSafetyLeader')
        }}</text>
        <view class="rpea-field-right">
          <text
            class="rpea-field-placeholder"
            :class="{ 'rpea-field-value--filled': form.safetyLeaderLabel }"
          >
            {{ form.safetyLeaderLabel || $t('device.repairTaskPleaseSelect') }}
          </text>
          <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
        </view>
      </view>
      <view class="rpea-field">
        <text class="rpea-field-label">{{
          $t('device.repairTaskCooperateStaff')
        }}</text>
        <input
          v-model="form.cooperateStaff"
          class="rpea-input"
          type="text"
          maxlength="20"
          :placeholder="$t('device.repairTaskCooperateStaffPh')"
          placeholder-class="rpea-input-ph"
        />
      </view>
      <view class="rpea-field">
        <text class="rpea-field-label">{{
          $t('device.repairPendingExecDelayDesc')
        }}</text>
        <text
          class="rpea-field-value"
          :class="{ 'rpea-field-value--empty': !form.delayDescription }"
        >
          {{ form.delayDescription || '—' }}
        </text>
      </view>
      <view
        class="rpea-field rpea-field--select"
        hover-class="rpea-field--hover"
        :hover-stay-time="100"
        @click="openDatetimePicker('planStartTime')"
      >
        <text class="rpea-field-label">{{
          $t('device.repairTaskPlanStart')
        }}</text>
        <view class="rpea-field-right">
          <text
            class="rpea-field-placeholder"
            :class="{ 'rpea-field-value--filled': form.planStartTime }"
          >
            {{ form.planStartTime || $t('device.repairTaskPleaseSelect') }}
          </text>
          <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
        </view>
      </view>
      <view
        class="rpea-field rpea-field--select"
        hover-class="rpea-field--hover"
        :hover-stay-time="100"
        @click="openDatetimePicker('planEndTime')"
      >
        <text class="rpea-field-label">{{ $t('device.repairTaskPlanEnd') }}</text>
        <view class="rpea-field-right">
          <text
            class="rpea-field-placeholder"
            :class="{ 'rpea-field-value--filled': form.planEndTime }"
          >
            {{ form.planEndTime || $t('device.repairTaskPleaseSelect') }}
          </text>
          <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { usePendingExecFormInject } from '../composables/use-pending-exec-form-inject.js';

const {
  form,
  repairSectionExpanded,
  toggleRepairSection,
  onSelectSafetyLeader,
  openDatetimePicker,
} = usePendingExecFormInject();
</script>

<style lang="scss" scoped>
@import '../utils/repair-pending-exec-audit-shared.scss';
</style>
