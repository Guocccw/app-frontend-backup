<template>
  <scroll-view class="rpef-scroll" scroll-y :show-scrollbar="false">
    <repair-workflow-progress :task-id="taskId" />
  </scroll-view>
</template>

<script setup>
import RepairWorkflowProgress from './repair-workflow-progress.vue';

defineProps({
  taskId: {
    type: [String, Number],
    default: '',
  },
});
</script>

<style lang="scss" scoped>
.rpef-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}
</style>
