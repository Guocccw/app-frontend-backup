<template>
  <app-date-time-picker
    v-model:show="datetimePickerShow"
    v-model="datetimePickerValue"
    mode="datetime"
    value-type="timestamp"
    :max-date="String(datetimePickerField).startsWith('actual') ? Date.now() : ''"
    @confirm="onDatetimeConfirm"
  />

  <org-account-picker-popup
    :show="safetyLeaderPickerShow"
    :title="$t('repair.repairTaskSafetyLeader')"
    :default-user="safetyLeaderDefaultUser"
    @close="safetyLeaderPickerShow = false"
    @confirm="onSafetyLeaderConfirm"
  />

  <org-account-picker-popup
    :show="maintainerPickerShow"
    :title="$t('repair.repairChangeMaintainerTitle')"
    :multiple="true"
    :default-user="maintainerDefaultUsers"
    :dep-uuid="maintainerFilterDepUuid"
    :dep-id="maintainerFilterDepId"
    @close="maintainerPickerShow = false"
    @confirm="onMaintainerConfirm"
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
import { AppDateTimePicker } from '@/components/common/date-picker';
import OrgAccountPickerPopup from './org-account-picker-popup.vue';
import RepairTaskItemPopup from './repair-task-item-popup.vue';
import { usePendingExecFormInject } from '../composables/use-pending-exec-form-inject.js';

const {
  form,
  datetimePickerShow,
  datetimePickerValue,
  datetimePickerField,
  safetyLeaderPickerShow,
  safetyLeaderDefaultUser,
  maintainerPickerShow,
  maintainerDefaultUsers,
  maintainerFilterDepUuid,
  maintainerFilterDepId,
  voicePopupShow,
  maintItemPopupShow,
  editingMaintItem,
  materialSelectTick,
  onSafetyLeaderConfirm,
  onMaintainerConfirm,
  onDatetimeConfirm,
  closeVoicePopup,
  onVoicePopupConfirm,
  onCloseMaintItemPopup,
  onSaveMaintItem,
  onDeleteMaintItem,
} = usePendingExecFormInject();
</script>
