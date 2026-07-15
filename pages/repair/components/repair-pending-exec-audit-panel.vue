<template>
  <scroll-view class="rpea-scroll" scroll-y :show-scrollbar="false">
    <view class="rpea-content">
      <view class="rpea-content--value-left">
        <repair-pending-exec-audit-summary />
        <repair-pending-exec-audit-repair-section />
      </view>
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

/* 设备与维修信息：右侧内容左对齐，与待验收页一致 */
.rpea-content--value-left {
  $rpea-label-width: 216rpx;

  :deep(.rpea-summary) {
    // 摘要区统一去掉 border-top，分隔线只走设备行底部分割，避免真机出现双线
    .rpea-field.rpea-field--summary {
      border-top: none;
    }

    .rpea-field.rpea-field--summary:not(.rpea-field--block) {
      position: relative;
      justify-content: flex-start;
      align-items: center;

      &::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 1rpx;
        background-color: $borderLightColor;
      }
    }

    .rpea-field-label-row {
      width: $rpea-label-width;
      max-width: $rpea-label-width;
    }

    .rpea-field.rpea-field--summary:not(.rpea-field--block) .rpea-field-value {
      text-align: left;
    }
  }

  :deep(.rpea-section-body) {
    .rpea-field {
      position: relative;
      justify-content: flex-start;
      align-items: flex-start;
      border-top: none;
    }

    .rpea-field:not(:last-child)::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 1rpx;
      background-color: $borderLightColor;
    }

    .rpea-field:not(.rpea-field--block) {
      align-items: center;
    }

    .rpea-field-label {
      width: $rpea-label-width;
      max-width: $rpea-label-width;
    }

    .rpea-field-value {
      text-align: left;
    }

    .rpea-field-placeholder {
      flex: 1;
      min-width: 0;
      text-align: left;
    }

    .rpea-field-right {
      flex: 1;
      min-width: 0;
      justify-content: space-between;
    }

    .rpea-input {
      text-align: left;
    }
  }
}
</style>
