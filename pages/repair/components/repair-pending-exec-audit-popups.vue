<template>
  <u-datetime-picker
    :show="datetimePickerShow"
    v-model="datetimePickerValue"
    mode="datetime"
    @confirm="onDatetimeConfirm"
    @cancel="datetimePickerShow = false"
    @close="datetimePickerShow = false"
  />

  <org-account-picker-popup
    :show="safetyLeaderPickerShow"
    :title="$t('device.repairTaskSafetyLeader')"
    :default-user="safetyLeaderDefaultUser"
    @close="safetyLeaderPickerShow = false"
    @confirm="onSafetyLeaderConfirm"
  />
</template>

<script setup>
import OrgAccountPickerPopup from './org-account-picker-popup.vue';
import { usePendingExecFormInject } from '../composables/use-pending-exec-form-inject.js';

const {
  datetimePickerShow,
  datetimePickerValue,
  safetyLeaderPickerShow,
  safetyLeaderDefaultUser,
  onSafetyLeaderConfirm,
  onDatetimeConfirm,
} = usePendingExecFormInject();
</script>
