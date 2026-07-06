<template>
  <workflow-progress-timeline
    :sections="timelineSections"
    :loading="loading"
    :empty-text="$t('repair.repairPendingExecFlowEmpty')"
  />
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import {
  mapRepairWorkFlowProgressSections,
  REPAIR_WORKFLOW_PROGRESS_API_SOURCE,
} from '../utils/repair-workflow-progress.js';

const props = defineProps({
  taskId: {
    type: [String, Number],
    default: '',
  },
});

const { t: $t } = useI18n();

const loading = ref(false);
const sections = ref([]);

const sectionTitleMap = computed(() => ({
  PATROL: $t('repair.repairFlowSourcePatrol'),
  BUGREPORT: $t('repair.repairFlowSourceBugReport'),
  INSPECTPLAN: $t('repair.repairFlowSourceInspectPlan'),
  INSPECTWORK: $t('repair.repairFlowSourceInspectWork'),
}));

/** 通用时间轴组件使用 key 字段，业务 source 与之对应 */
const timelineSections = computed(() =>
  sections.value.map(section => ({
    key: section.source,
    title: section.title,
    steps: section.steps,
  }))
);

const loadProgress = async () => {
  const id = props.taskId;
  if (!id) {
    sections.value = [];
    return;
  }
  loading.value = true;
  try {
    const res = await API.repair.getAllWorkFlowInfo({
      id,
      source: REPAIR_WORKFLOW_PROGRESS_API_SOURCE,
    });
    if (res?.status === 'success' && Array.isArray(res.data)) {
      sections.value = mapRepairWorkFlowProgressSections(
        res.data,
        sectionTitleMap.value
      );
    } else {
      sections.value = [];
    }
  } catch (err) {
    console.error('[repair-workflow-progress] load failed', err);
    sections.value = [];
    uni.showToast({ title: $t('repair.repairFlowLoadFail'), icon: 'none' });
  } finally {
    loading.value = false;
  }
};

watch(
  () => props.taskId,
  () => {
    loadProgress();
  },
  { immediate: true }
);
</script>
