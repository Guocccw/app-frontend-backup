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
    :title="$t('repair.repairTaskSafetyLeader')"
    :default-user="safetyLeaderDefaultUser"
    @close="safetyLeaderPickerShow = false"
    @confirm="onSafetyLeaderConfirm"
  />

  <custom-voice-input-popup
    :show="voicePopupShow"
    :title="$t('repair.repairPendingExecVoicePopupTitle')"
    :text-label="$t('repair.repairBatchCompleteDesc')"
    :initial-text="form.completeDesc"
    :max-record-sec="0"
    @close="closeVoicePopup"
    @confirm="onVoicePopupConfirm"
  />

  <repair-task-item-popup
    :show="maintItemPopupShow"
    :edit-item="editingMaintItem"
    :material-select-tick="materialSelectTick"
    @close="onCloseMaintItemPopup"
    @save="onSaveMaintItem"
    @delete="onDeleteMaintItem"
  />
</template>

<script setup>
import OrgAccountPickerPopup from './org-account-picker-popup.vue';
import RepairTaskItemPopup from './repair-task-item-popup.vue';
import { usePendingExecFormInject } from '../composables/use-pending-exec-form-inject.js';

const {
  form,
  datetimePickerShow,
  datetimePickerValue,
  safetyLeaderPickerShow,
  safetyLeaderDefaultUser,
  voicePopupShow,
  maintItemPopupShow,
  editingMaintItem,
  materialSelectTick,
  onSafetyLeaderConfirm,
  onDatetimeConfirm,
  closeVoicePopup,
  onVoicePopupConfirm,
  onCloseMaintItemPopup,
  onSaveMaintItem,
  onDeleteMaintItem,
} = usePendingExecFormInject();
</script>
