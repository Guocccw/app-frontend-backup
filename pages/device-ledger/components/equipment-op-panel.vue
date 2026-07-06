<template>
  <view class="dd-op-panel">
    <equipment-detail-sub-tabs :tabs="subTabOptions" :model-value="activeSubTab" @change="onSubTabChange" />
    <!-- 初始化或切换tab加载loading -->
    <view v-if="loading && !displayList.length" class="dd-panel-loading">
      <u-loading-icon mode="circle" size="32" />
    </view>

    <template v-else>
      <equipment-detail-kv-card v-for="item in displayList" :key="item.key" :title="item.title" :rows="item.rows"
        :abnormal="item.abnormal" :clickable="item.clickable" @click="onItemClick(item.raw)" />
      <!-- 加载完成空态 -->
      <view v-if="!displayList.length && finished" class="dd-empty-wrap">
        <u-empty mode="list" :text="$t('device.detail.emptyList')" margin-top="40" />
      </view>
      <!-- 加载更多loading -->
      <view v-if="loading && displayList.length" class="dd-panel-more">
        <u-loading-icon mode="circle" size="28" />
      </view>
    </template>
  </view>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { useDictStore } from '@/stores/dict.js';
import EquipmentDetailSubTabs from './equipment-detail-sub-tabs.vue';
import EquipmentDetailKvCard from './equipment-detail-kv-card.vue';
import {
  navigateEqtBugItem,
  navigateEqtPatrolItem,
  navigateEqtRepairItem,
  navigateEqtTaskItem,
} from '../utils/equipment-detail-actions.js';
import {
  DETAIL_TAB_PAGE_SIZE,
  fetchOpBugPage,
  fetchOpMaintPage,
  fetchOpPartPage,
  fetchOpPatrolRawPage,
  loadOpRepairList,
} from '../utils/equipment-detail-tabs.js';

/** 运维工子 Tab（旧版 activeOpName） */
const OP_SUB_TABS = [
  { key: 'opPatrol', labelKey: 'device.detail.opTabPatrol' },
  { key: 'opBug', labelKey: 'device.detail.opTabBug' },
  { key: 'opMaint', labelKey: 'device.detail.opTabMaint' },
  { key: 'opPart', labelKey: 'device.detail.opTabPart' },
  { key: 'opRepair', labelKey: 'device.detail.opTabRepair' },
];

/** 毫秒 → yyyy-MM-dd HH:mm（旧版 FormatDateForS 简版） */
function formatEquipmentDateTime(ms) {
  if (ms === undefined || ms === null || ms === '') return '—';
  const date = new Date(Number(ms));
  if (Number.isNaN(date.getTime())) return '—';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}`;
}

const props = defineProps({
  baseInfo: {
    type: Object,
    default: null,
  },
  orgId: {
    type: String,
    default: '',
  },
});

const { t } = useI18n();
const dictStore = useDictStore();

const activeSubTab = ref('opPatrol');
const rawList = ref([]);
const pageNo = ref(0);
const finished = ref(false);
const loading = ref(false);

const subTabOptions = computed(() =>
  OP_SUB_TABS.map(item => ({ key: item.key, label: t(item.labelKey) }))
);

function resetState() {
  rawList.value = [];
  pageNo.value = 0;
  finished.value = false;
}

const displayList = computed(() => {
  // 巡检
  if (activeSubTab.value === 'opPatrol') {
    return rawList.value.map(item => ({
      key: item.id,
      raw: item,
      title: item.eqtPatrolScheme?.name || '—',
      abnormal: item.patrolResult && item.patrolResult !== 'NORMAL',
      clickable: true,
      rows: [
        { labelKey: 'device.detail.opPatrolExecutor', value: item.actualAccount?.personName || '—' },
        { labelKey: 'device.detail.opPatrolEndTime', value: formatEquipmentDateTime(item.actualEndTime) },
      ],
    }));
  }

  // 隐患
  if (activeSubTab.value === 'opBug') {
    return rawList.value.map(item => ({
      key: item.bugReportId || item.id,
      raw: item,
      clickable: true,
      rows: [
        { labelKey: 'device.detail.opBugFinder', value: item.finderAccount?.personName || '—' },
        { labelKey: 'device.detail.opBugFindDate', value: formatEquipmentDateTime(item.findDate) },
        { labelKey: 'device.detail.opBugMajor', value: dictStore.getLabel('Major', item.major) || '—' },
        { labelKey: 'device.detail.opBugProcess', value: dictStore.getLabel('ProcessMode', item.processMode) || '—' },
        { labelKey: 'device.detail.opBugSymptom', value: item.description || '—', multiline: true },
      ],
    }));
  }

  // 润滑
  if (activeSubTab.value === 'opMaint') {
    return rawList.value.map(item => {
      const materials = (item.taskMaterialList || [])
        .map(mat => {
          const name = mat.material?.name || '—';
          const usage = mat.realUsage ?? '—';
          const unit = mat.material?.unit?.name || '';
          return `${name} ${usage}${unit}`;
        })
        .join('\n');
      return {
        key: item.id,
        raw: item,
        clickable: true,
        rows: [
          { labelKey: 'device.detail.opMaintName', value: item.name || '—' },
          { labelKey: 'device.detail.opMaintPosition', value: item.lubriPosition || '—' },
          { labelKey: 'device.detail.opMaintEndTime', value: formatEquipmentDateTime(item.endtime) },
          { labelKey: 'device.detail.opMaintExecutor', value: item.account || '—' },
          { labelKey: 'device.detail.opMaintMaterials', value: materials || '—', multiline: true },
        ],
      };
    });
  }

  // 备件
  if (activeSubTab.value === 'opPart') {
    return rawList.value.map((item, index) => ({
      key: `${item.id}-${index}`,
      raw: item,
      clickable: true,
      rows: [
        { labelKey: 'device.detail.opPartName', value: item.name || '—' },
        { labelKey: 'device.detail.opPartSpec', value: item.spec || '—' },
        { labelKey: 'device.detail.opPartCount', value: item.realUsage ?? '—' },
        { labelKey: 'device.detail.opPartDate', value: formatEquipmentDateTime(item.endtime) },
        { labelKey: 'device.detail.opPartExecutor', value: item.account || '—' },
      ],
    }));
  }

  // 维护
  return rawList.value.map(item => ({
    key: item.maintTaskId || item.id,
    raw: item,
    clickable: true,
    rows: [
      { labelKey: 'device.detail.opRepairType', value: dictStore.getLabel('TaskType', item.taskType) || '—' },
      { labelKey: 'device.detail.opRepairExecutor', value: item.actualExecutorAccount?.personName || '—' },
      { labelKey: 'device.detail.opRepairEndTime', value: formatEquipmentDateTime(item.maintTaskEndDate) },
      { labelKey: 'device.detail.opRepairDesc', value: item.maintDesc || '—', multiline: true },
    ],
  }));
});

async function loadPage(isReset = false) {
  if (!props.orgId || !props.baseInfo?.code) {
    rawList.value = [];
    finished.value = true;
    return;
  }
  if (loading.value || (finished.value && !isReset)) return;

  if (isReset) {
    resetState();
  }

  loading.value = true;
  try {
    const orgId = props.orgId;
    const code = props.baseInfo.code;
    const tab = activeSubTab.value;

    if (tab === 'opRepair') {
      const result = await loadOpRepairList(API, orgId, code, pageNo.value);
      rawList.value = isReset ? result.rows : [...rawList.value, ...result.rows];
      pageNo.value = result.nextPageNo;
      finished.value = true;
      return;
    }

    let rows = [];
    if (tab === 'opPatrol') {
      rows = await fetchOpPatrolRawPage(API, orgId, code, pageNo.value);
    } else if (tab === 'opBug') {
      rows = await fetchOpBugPage(API, orgId, code, pageNo.value);
    } else if (tab === 'opMaint') {
      rows = await fetchOpMaintPage(API, orgId, code, pageNo.value);
    } else if (tab === 'opPart') {
      rows = await fetchOpPartPage(API, orgId, code, pageNo.value);
    }

    rawList.value = isReset ? rows : [...rawList.value, ...rows];
    if (rows.length < DETAIL_TAB_PAGE_SIZE) {
      finished.value = true;
    } else {
      pageNo.value += 1;
    }
  } catch (error) {
    console.error('[设备详情 运维工] 加载失败:', error);
    finished.value = true;
    if (!rawList.value.length) {
      uni.showToast({ title: t('device.detail.tabLoadFail'), icon: 'none' });
    }
  } finally {
    loading.value = false;
  }
}

function onSubTabChange(key) {
  if (activeSubTab.value === key) return;
  activeSubTab.value = key;
  loadPage(true);
}

function onItemClick(raw) {
  if (!raw) return;
  if (activeSubTab.value === 'opPatrol') {
    navigateEqtPatrolItem(raw);
    return;
  }
  if (activeSubTab.value === 'opBug') {
    navigateEqtBugItem(raw);
    return;
  }
  if (activeSubTab.value === 'opMaint' || activeSubTab.value === 'opPart') {
    navigateEqtTaskItem(raw);
    return;
  }
  if (activeSubTab.value === 'opRepair') {
    navigateEqtRepairItem(raw);
  }
}

function loadMore() {
  if (loading.value || finished.value || activeSubTab.value === 'opRepair') return;
  loadPage(false);
}

onMounted(() => {
  loadPage(true);
});

defineExpose({ loadMore, reload: () => loadPage(true) });
</script>

<style lang="scss" scoped>
.dd-op-panel {
  min-height: 200rpx;
}

.dd-panel-loading,
.dd-panel-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0;
}

.dd-empty-wrap {
  min-height: 280rpx;
}
</style>
