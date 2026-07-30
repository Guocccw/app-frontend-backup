<template>
  <org-account-picker
    :show="show"
    :title="title"
    :multiple="multiple"
    :default-user="defaultUser"
    :dep-uuid="depUuid"
    :dep-id="depId"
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
  /** 部门 UUID：有值时仅展示该部门人员（对齐归档 listMulti depUuid） */
  depUuid: {
    type: String,
    default: '',
  },
  /** 部门 ID：无 uuid 时回退按部门加载人员 */
  depId: {
    type: [String, Number],
    default: '',
  },
});

const emit = defineEmits(['close', 'confirm']);
</script>
