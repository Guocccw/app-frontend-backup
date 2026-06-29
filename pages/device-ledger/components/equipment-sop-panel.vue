<template>
  <view class="dd-sop-panel">
    <equipment-detail-sub-tabs :tabs="subTabOptions" :model-value="activeSubTab" @change="onSubTabChange" />

    <!-- 首屏/切tabloading -->
    <view v-if="loading && !list.length" class="dd-panel-loading">
      <u-loading-icon mode="circle" size="32" />
    </view>
    <template v-else>
      <equipment-detail-kv-card v-for="item in list" :key="item.id" :title="item.title" :rows="item.rows" />
      <view v-if="!list.length && finished" class="dd-empty-wrap">
        <u-empty mode="list" :text="$t('device.detail.emptyList')" margin-top="40" />
      </view>

      <!-- 下拉刷新loading -->
      <view v-if="loading && list.length" class="dd-panel-more">
        <u-loading-icon mode="circle" size="28" />
      </view>
    </template>
  </view>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import EquipmentDetailSubTabs from './equipment-detail-sub-tabs.vue';
import EquipmentDetailKvCard from './equipment-detail-kv-card.vue';
import {
  DETAIL_TAB_PAGE_SIZE,
  fetchSopMaintPage,
  fetchSopPartPage,
  fetchSopPatrolPage,
  mapSopBugRows,
  mapSopRepairRows,
} from '../utils/equipment-detail-tabs.js';

/** SOP 子 Tab（旧版 activeSopName） */
const SOP_SUB_TABS = [
  { key: 'sopPatrol', labelKey: 'device.detail.sopTabPatrol' },
  { key: 'sopMaint', labelKey: 'device.detail.sopTabMaint' },
  { key: 'sopPart', labelKey: 'device.detail.sopTabPart' },
  { key: 'sopRepair', labelKey: 'device.detail.sopTabRepair' },
  { key: 'sopBug', labelKey: 'device.detail.sopTabBug' },
];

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

const activeSubTab = ref('sopPatrol');
const list = ref([]);
const pageNo = ref(0);
const finished = ref(false);
const loading = ref(false);

const subTabOptions = computed(() =>
  SOP_SUB_TABS.map(item => ({ key: item.key, label: t(item.labelKey) }))
);

/** 检修/故障来自详情内嵌，无需分页 */
const isEmbeddedTab = computed(() => activeSubTab.value === 'sopRepair' || activeSubTab.value === 'sopBug');

function resetState() {
  list.value = [];
  pageNo.value = 0;
  finished.value = false;
}

// 不需要额外请求接口的tab，检修和故障
async function loadEmbedded() {
  if (!props.baseInfo) {
    list.value = [];
    finished.value = true;
    return;
  }
  list.value =
    activeSubTab.value === 'sopRepair'
      ? mapSopRepairRows(props.baseInfo?.eqtEquipmentMaintenanceStandards || [])
      : mapSopBugRows(props.baseInfo?.eqtEquipmentTroubleshootings || []);
  finished.value = true;
}


async function loadPage(isReset = false) {
  if (!props.orgId || !props.baseInfo?.id) {
    list.value = [];
    finished.value = true;
    return;
  }
  if (loading.value || (finished.value && !isReset)) return;

  // 切换tab或者首次加载清空数据
  if (isReset) {
    resetState();
  }

  // 加载检修或故障
  if (isEmbeddedTab.value) {
    await loadEmbedded();
    return;
  }

  loading.value = true;
  try {
    let rows = [];
    const id = props.baseInfo.id;
    const orgId = props.orgId;
    const page = pageNo.value;

    // 巡检
    if (activeSubTab.value === 'sopPatrol') {
      rows = await fetchSopPatrolPage(API, orgId, id, page);
    } else if (activeSubTab.value === 'sopMaint') {
      // 润滑
      rows = await fetchSopMaintPage(API, orgId, id, page);
    } else if (activeSubTab.value === 'sopPart') {
      // 备件
      rows = await fetchSopPartPage(API, orgId, id, page);
    }

    list.value = isReset ? rows : [...list.value, ...rows];
    if (rows.length < DETAIL_TAB_PAGE_SIZE) {
      finished.value = true;
    } else {
      pageNo.value += 1;
    }
  } catch (error) {
    console.error('[设备详情 SOP] 加载失败:', error);
    finished.value = true;
    if (!list.value.length) {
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

function loadMore() {
  if (isEmbeddedTab.value || loading.value || finished.value) return;
  loadPage(false);
}

onMounted(() => {
  loadPage(true);
});

defineExpose({ loadMore, reload: () => loadPage(true) });
</script>

<style lang="scss" scoped>
.dd-sop-panel {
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
