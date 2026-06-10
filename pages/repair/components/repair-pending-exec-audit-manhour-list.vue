<template>
  <view v-if="manHourList.length" class="rpea-manhour-section">
    <view class="rpea-manhour-bar">
      <text class="rpea-manhour-bar-title">{{
        $t('device.repairPendingExecManHourSection')
      }}</text>
    </view>
    <view class="rpea-manhour-body">
      <view
        v-for="(row, rowIdx) in manHourList"
        :key="row.localKey"
        class="rpea-field"
      >
        <text class="rpea-field-label">{{ getRepairerLabel(rowIdx) }}</text>
        <input
          v-model="row.manHour"
          class="rpea-input"
          type="digit"
          maxlength="10"
          :placeholder="$t('device.repairTaskPleaseEnter')"
          placeholder-class="rpea-input-ph"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import { usePendingExecFormInject } from '../composables/use-pending-exec-form-inject.js';

const { manHourList, getRepairerLabel } = usePendingExecFormInject();
</script>

<style lang="scss" scoped>
@import '../utils/repair-pending-exec-audit-shared.scss';
</style>
