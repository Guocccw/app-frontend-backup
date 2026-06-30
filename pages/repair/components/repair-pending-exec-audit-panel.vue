<template>
  <scroll-view class="rpea-scroll" scroll-y :show-scrollbar="false">
    <view class="rpea-content">
      <repair-pending-exec-audit-summary />
      <repair-pending-exec-audit-repair-section />
      <repair-pending-exec-audit-completion-section />
      <repair-pending-exec-audit-maint-list />
      <repair-pending-exec-audit-manhour-list />
      <view class="rpea-scroll-bottom" />
    </view>

    <repair-pending-exec-audit-popups />
  </scroll-view>
</template>

<script setup>
import RepairPendingExecAuditSummary from './repair-pending-exec-audit-summary.vue';
import RepairPendingExecAuditRepairSection from './repair-pending-exec-audit-repair-section.vue';
import RepairPendingExecAuditCompletionSection from './repair-pending-exec-audit-completion-section.vue';
import RepairPendingExecAuditMaintList from './repair-pending-exec-audit-maint-list.vue';
import RepairPendingExecAuditManhourList from './repair-pending-exec-audit-manhour-list.vue';
import RepairPendingExecAuditPopups from './repair-pending-exec-audit-popups.vue';
</script>

<style lang="scss" scoped>
.rpea-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.rpea-content {
  // padding: 24rpx 24rpx 0;
  box-sizing: border-box;
}

.rpea-scroll-bottom {
  height: 32rpx;
}
</style>
