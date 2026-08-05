<template>
  <view class="rpea-summary">
    <!-- 对齐 Imom eqtrepairdetail：有隐患单号时展示，可进详情 -->
    <view
      v-if="form.bugReportId || form.bugReportLabel"
      class="rpea-field rpea-field--summary"
      :class="{ 'rpea-field--link': form.bugReportId }"
      :hover-class="form.bugReportId ? 'rpea-field--hover' : ''"
      :hover-stay-time="100"
      @click="onOpenBugDetail"
    >
      <text class="rpea-field-label">{{ $t('repair.repairTaskBugNo') }}</text>
      <text
        class="rpea-field-value"
        :class="{ 'rpea-field-value--link': form.bugReportId }"
      >
        {{ form.bugReportLabel || form.bugReportId }}
      </text>
    </view>
    <view class="rpea-field rpea-field--summary">
      <view class="rpea-field-label-row">
        <text class="rpea-required">*</text>
        <text class="rpea-field-label">{{
          $t('repair.repairTaskEquipment')
        }}</text>
      </view>
      <text class="rpea-field-value">{{ form.equipmentLabel || '—' }}</text>
    </view>
    <view class="rpea-field rpea-field--summary rpea-field--block">
      <view class="rpea-field-block-head">
        <text class="rpea-field-label">{{
          $t('repair.repairTaskMaintDesc')
        }}</text>
        <repair-risk-control-entry
          :added="riskList.length > 0"
          @click="onRiskControl"
        />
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

const { form, riskList, onRiskControl } = usePendingExecFormInject();

const onOpenBugDetail = () => {
  if (!form.bugReportId) {
    return;
  }
  uni.navigateTo({
    url: `/pages/hidden-danger-manage/hidden-danger-information?id=${form.bugReportId}`,
  });
};
</script>

<style lang="scss" scoped>
@import '../utils/repair-pending-exec-audit-shared.scss';
</style>
