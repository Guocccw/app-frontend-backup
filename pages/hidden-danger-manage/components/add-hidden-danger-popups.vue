<template>
  <u-datetime-picker
    :show="datetimePickerShow"
    v-model="datetimePickerValue"
    mode="datetime"
    @confirm="onDatetimeConfirm"
    @cancel="datetimePickerShow = false"
    @close="datetimePickerShow = false"
  />

  <u-picker
    :show="specialtyPickerShow"
    :columns="specialtyPickerColumns"
    key-name="label"
    @confirm="onSpecialtyConfirm"
    @cancel="specialtyPickerShow = false"
    @close="specialtyPickerShow = false"
  />

  <custom-voice-input-popup
    :show="voicePopupShow"
    :title="$t('ehs.hiddenDanger.voicePopupTitle')"
    :initial-text="form.description"
    :max-record-sec="0"
    @close="closeVoicePopup"
    @confirm="onVoicePopupConfirm"
  />
</template>

<script setup>
import { useAddHiddenDangerFormInject } from '../composables/use-add-hidden-danger-form-inject.js';

const {
  form,
  datetimePickerShow,
  datetimePickerValue,
  specialtyPickerShow,
  specialtyPickerColumns,
  voicePopupShow,
  onDatetimeConfirm,
  onSpecialtyConfirm,
  closeVoicePopup,
  onVoicePopupConfirm,
} = useAddHiddenDangerFormInject();
</script>
