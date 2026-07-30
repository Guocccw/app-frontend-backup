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
          $t('repair.repairTaskRepairSection')
        }}</text>
      </view>
      <u-icon
        :name="repairSectionExpanded ? 'arrow-up' : 'arrow-down'"
        size="32rpx"
        color="#000000"
      />
    </view>

    <view v-if="repairSectionExpanded" class="rpea-section-body">
      <view class="rpea-field">
        <text class="rpea-field-label">{{ $t('repair.repairTaskInOut') }}</text>
        <text class="rpea-field-value">{{ form.inOutLabel || '—' }}</text>
      </view>
      <view class="rpea-field">
        <text class="rpea-field-label">{{
          $t('repair.repairTaskServiceDept')
        }}</text>
        <text class="rpea-field-value">{{ form.serviceDeptLabel || '—' }}</text>
      </view>
      <view class="rpea-field">
        <text class="rpea-field-label">{{
          $t('repair.repairTaskSpecialty')
        }}</text>
        <text class="rpea-field-value">{{ form.specialtyLabel || '—' }}</text>
      </view>
      <view class="rpea-field">
        <text class="rpea-field-label">{{
          $t('repair.repairPendingExecMaintLeader')
        }}</text>
        <text class="rpea-field-value">{{ form.maintLeaderLabel || '—' }}</text>
      </view>
      <view
        class="rpea-field"
        :class="{ 'rpea-field--select': canChangeMaintainer }"
        :hover-class="canChangeMaintainer ? 'rpea-field--hover' : ''"
        :hover-stay-time="100"
        @click="onSelectMaintainer"
      >
        <text class="rpea-field-label">{{
          $t('repair.repairTaskMaintainer')
        }}</text>
        <view v-if="canChangeMaintainer" class="rpea-field-right">
          <text
            class="rpea-field-placeholder"
            :class="{ 'rpea-field-value--filled': form.maintainerLabel }"
          >
            {{ form.maintainerLabel || $t('common.pleaseSelect') }}
          </text>
          <u-icon
            name="arrow-right"
            size="28rpx"
            :color="REPAIR_THEME.iconMuted"
          />
        </view>
        <text v-else class="rpea-field-value">{{
          form.maintainerLabel || '—'
        }}</text>
      </view>
      <view
        class="rpea-field rpea-field--select"
        hover-class="rpea-field--hover"
        :hover-stay-time="100"
        @click="onSelectSafetyLeader"
      >
        <text class="rpea-field-label">{{
          $t('repair.repairTaskSafetyLeader')
        }}</text>
        <view class="rpea-field-right">
          <text
            class="rpea-field-placeholder"
            :class="{ 'rpea-field-value--filled': form.safetyLeaderLabel }"
          >
            {{ form.safetyLeaderLabel || $t('common.pleaseSelect') }}
          </text>
          <u-icon
            name="arrow-right"
            size="28rpx"
            :color="REPAIR_THEME.iconMuted"
          />
        </view>
      </view>
      <view class="rpea-field">
        <text class="rpea-field-label">{{
          $t('repair.repairTaskCooperateStaff')
        }}</text>
        <input
          v-model="form.cooperateStaff"
          class="rpea-input"
          type="text"
          maxlength="20"
          :placeholder="$t('repair.repairTaskCooperateStaffPh')"
          placeholder-class="rpea-input-ph"
        />
      </view>
      <view class="rpea-field">
        <text class="rpea-field-label">{{
          $t('repair.repairPendingExecDelayDesc')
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
          $t('repair.repairTaskPlanStart')
        }}</text>
        <view class="rpea-field-right">
          <text
            class="rpea-field-placeholder"
            :class="{ 'rpea-field-value--filled': form.planStartTime }"
          >
            {{ form.planStartTime || $t('common.pleaseSelect') }}
          </text>
          <u-icon
            name="arrow-right"
            size="28rpx"
            :color="REPAIR_THEME.iconMuted"
          />
        </view>
      </view>
      <view
        class="rpea-field rpea-field--select"
        hover-class="rpea-field--hover"
        :hover-stay-time="100"
        @click="openDatetimePicker('planEndTime')"
      >
        <text class="rpea-field-label">{{
          $t('repair.repairTaskPlanEnd')
        }}</text>
        <view class="rpea-field-right">
          <text
            class="rpea-field-placeholder"
            :class="{ 'rpea-field-value--filled': form.planEndTime }"
          >
            {{ form.planEndTime || $t('common.pleaseSelect') }}
          </text>
          <u-icon
            name="arrow-right"
            size="28rpx"
            :color="REPAIR_THEME.iconMuted"
          />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';
import { usePendingExecFormInject } from '../composables/use-pending-exec-form-inject.js';

const {
  form,
  repairSectionExpanded,
  canChangeMaintainer,
  toggleRepairSection,
  onSelectSafetyLeader,
  onSelectMaintainer,
  openDatetimePicker,
} = usePendingExecFormInject();
</script>

<style lang="scss" scoped>
@import '../utils/repair-pending-exec-audit-shared.scss';
</style>
