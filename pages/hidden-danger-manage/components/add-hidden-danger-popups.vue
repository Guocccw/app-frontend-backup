<template>
  <app-date-time-picker
    v-model:show="datetimePickerShow"
    v-model="datetimePickerValue"
    mode="datetime"
    precision="second"
    value-type="timestamp"
    format="YYYY-MM-DD HH:mm:ss"
    :max-date="datetimePickerField === 'findDate' ? Date.now() : ''"
    @confirm="onDatetimeConfirm"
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
    :title="$t('ehs.voicePopupTitle')"
    :initial-text="form.description"
    :max-record-sec="0"
    @close="closeVoicePopup"
    @confirm="onVoicePopupConfirm"
  />
</template>

<script setup>
import { AppDateTimePicker } from '@/components/common/date-picker';
import { useAddHiddenDangerFormInject } from '../composables/use-add-hidden-danger-form-inject.js';

const {
  form,
  datetimePickerShow,
  datetimePickerValue,
  datetimePickerField,
  specialtyPickerShow,
  specialtyPickerColumns,
  voicePopupShow,
  onDatetimeConfirm,
  onSpecialtyConfirm,
  closeVoicePopup,
  onVoicePopupConfirm,
} = useAddHiddenDangerFormInject();
</script>
