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
</template>

<script setup>
import { useAddHiddenDangerFormInject } from '../composables/use-add-hidden-danger-form-inject.js';

const {
  datetimePickerShow,
  datetimePickerValue,
  specialtyPickerShow,
  specialtyPickerColumns,
  onDatetimeConfirm,
  onSpecialtyConfirm,
} = useAddHiddenDangerFormInject();
</script>
