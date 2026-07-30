<template>
  <custom-voice-input-popup
    :show="voicePopupShow"
    :title="$t('repair.repairPendingAcceptVoicePopupTitle')"
    :initial-text="form.acceptDesc"
    :max-record-sec="0"
    @close="closeVoicePopup"
    @confirm="onVoicePopupConfirm"
  />

  <repair-accept-check-popup
    :show="acceptCheckPopupShow"
    @close="onCloseAcceptCheckPopup"
    @confirm="onConfirmAcceptCheck"
  />
</template>

<script setup>
import { inject } from 'vue';
import RepairAcceptCheckPopup from './repair-accept-check-popup.vue';

const {
  form,
  voicePopupShow,
  closeVoicePopup,
  onVoicePopupConfirm,
  acceptCheckPopupShow,
  onCloseAcceptCheckPopup,
  onConfirmAcceptCheck,
} = inject('pendingAcceptForm');
</script>
