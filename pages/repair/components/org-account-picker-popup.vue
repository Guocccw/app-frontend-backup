<template>
  <org-account-picker
    :show="show"
    :title="title"
    :multiple="multiple"
    :default-user="defaultUser"
    @close="emit('close')"
    @confirm="emit('confirm', $event)"
  />
</template>

<script setup>
/**
 * 兼容层：维修等业务页历史 import 路径保留，实现已迁移至 components/org-account-picker。
 */
import OrgAccountPicker from '@/components/org-account-picker/org-account-picker.vue';

defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  defaultUser: {
    type: [Object, Array],
    default: null,
  },
});

const emit = defineEmits(['close', 'confirm']);
</script>
