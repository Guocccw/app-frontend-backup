<template>
  <view class="rpea-summary">
    <view class="rpea-field rpea-field--summary">
      <view class="rpea-field-label-row">
        <text class="rpea-required">*</text>
        <text class="rpea-field-label">{{
          $t('device.repairTaskEquipment')
        }}</text>
      </view>
      <text class="rpea-field-value">{{ form.equipmentLabel || '—' }}</text>
    </view>
    <view class="rpea-field rpea-field--summary rpea-field--block">
      <view class="rpea-field-block-head">
        <text class="rpea-field-label">{{
          $t('device.repairTaskMaintDesc')
        }}</text>
        <repair-risk-control-entry @click="onRiskControl" />
      </view>
      <text class="rpea-field-value rpea-field-value--multiline">{{
        form.maintDesc || '—'
      }}</text>
    </view>
  </view>
</template>

<script setup>
import RepairRiskControlEntry from './repair-risk-control-entry.vue';
import { usePendingExecFormInject } from '../composables/use-pending-exec-form-inject.js';

const { form, onRiskControl } = usePendingExecFormInject();
</script>

<style lang="scss" scoped>
@import '../utils/repair-pending-exec-audit-shared.scss';
</style>
