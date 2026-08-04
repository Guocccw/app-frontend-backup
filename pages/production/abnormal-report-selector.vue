<template>
  <view class="selector-page">
    <custom-nav-bar :title="pageTitle" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <view v-if="type === 'area'" class="breadcrumb">
      <text class="crumb" :class="{ active: pickerPath.length === 0 }" @tap="resetPicker">{{ t('common.all') }}</text>
      <text v-for="(node, index) in pickerPath" :key="node.id" class="crumb" @tap="backToLevel(index)">
        / {{ node.name }}
      </text>
    </view>

    <view v-if="type !== 'area'" class="search-box">
      <uni-icons type="search" size="16" color="#98a2b3"></uni-icons>
      <input v-model="keyword" class="search-input" :placeholder="searchPlaceholder"
        placeholder-class="search-placeholder" confirm-type="search" @confirm="loadData" />
    </view>

    <scroll-view scroll-y class="selector-list">
      <view v-if="loading" class="empty-state">{{ t('common.loading') }}</view>
      <view v-else-if="!filteredItems.length" class="empty-state">{{ emptyText }}</view>

      <view v-for="item in filteredItems" :key="item.key" class="selector-row"
        :class="{ 'hazard-row': type === 'hazard' }" @tap="selectItem(item.raw)">
        <view v-if="type === 'hazard'" class="selector-main hazard-main">
          <text class="hazard-title">{{ item.title }}</text>
          <text class="hazard-code">{{ item.code }}</text>
          <text v-if="item.spec" class="hazard-spec">{{ item.spec }}</text>
        </view>
        <view v-else class="selector-main">
          <text class="selector-title">{{ item.title }}</text>
          <text v-if="item.subtitle" class="selector-subtitle">{{ item.subtitle }}</text>
        </view>
        <uni-icons :type="item.hasChildren || type === 'hazard' ? 'right' : 'checkbox-filled'" size="18"
          :color="item.hasChildren || type === 'hazard' ? '#98a2b3' : '#1778FD'"></uni-icons>
      </view>
    </scroll-view>
  </view>
  <custom-global-modal />
</template>

<script setup>

// Mose 开发
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

// 存储键与页面标题映射
const SELECTION_KEY = 'abnormalReportSelection';
const titleMap = {
  area: 'system.abnormalSelectorArea',
  equipment: 'system.abnormalSelectorEquipment',
  hazard: 'system.abnormalSelectorHazard',
  stopReason: 'system.abnormalSelectorStopReason',
};

// 页面上下文
const type = ref('area');
const orgId = ref('');
const areaNode = ref(null);
const selectedPath = ref([]);

// 页面状态
const loading = ref(false);
const keyword = ref('');
const shiftTree = ref(null);
const pickerPath = ref([]);
const list = ref([]);

// 页面文案与展示派生
const pageTitle = computed(() => t(titleMap[type.value] || 'system.abnormalSelectorChoose'));

const searchPlaceholder = computed(() => {
  const map = {
    equipment: t('system.abnormalSelectorSearchEquipment'),
    hazard: t('system.abnormalSelectorSearchHazard'),
    stopReason: t('system.abnormalSelectorSearchStopReason'),
  };
  return map[type.value] || t('common.search');
});

const emptyText = computed(() => {
  const map = {
    area: t('system.abnormalSelectorEmptyArea'),
    equipment: t('system.abnormalSelectorEmptyEquipment'),
    hazard: t('system.abnormalSelectorEmptyHazard'),
    stopReason: t('system.abnormalSelectorEmptyStopReason'),
  };
  return map[type.value] || t('common.noData');
});

const currentAreaNodes = computed(() => {
  if (!shiftTree.value) return [];
  if (!pickerPath.value.length) return shiftTree.value.children || [];
  const last = pickerPath.value[pickerPath.value.length - 1];
  return (last && last.children) || [];
});

/** 将时间戳或日期值格式化为 MM-DD HH:mm，异常值返回空字符串。 */
const formatDateTime = value => {
  if (!value && value !== 0) return '';
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${month}-${day} ${hour}:${minute}`;
};

/** 兼容后端多字段命名，按优先级返回第一个可用值。 */
const pickFirst = (source, keys) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

/** 生成隐患项中的设备标题，统一展示编码与名称。 */
const formatEquipmentTitle = item => {
  const code = pickFirst(item, [
    'equipmentDTO.code',
    'equipment.code',
    'eqtDTO.code',
    'eqt.code',
    'equipmentCode',
    'eqtCode',
  ]);
  const name = pickFirst(item, [
    'equipmentDTO.name',
    'equipment.name',
    'eqtDTO.name',
    'eqt.name',
    'equipmentName',
    'eqtName',
  ]);
  const title = `${code ? `【${code}】` : ''}${name || ''}`;
  return title || pickFirst(item, ['bugDesc', 'faultDesc', 'remark']) || t('system.abnormalSelectorUnnamedEquipment');
};

/** 提取设备规格首行，并补齐统一前缀。 */
const formatSpec = item => {
  const spec = pickFirst(item, [
    'equipmentDTO.spec',
    'equipment.spec',
    'eqtDTO.spec',
    'eqt.spec',
    'spec',
    'equipmentSpec',
    'specificationsAndModels',
  ]);
  if (!spec) return '';
  const firstLine = String(spec).split(/\r?\n/).find(line => line.trim()) || '';
  const specLabel = t('system.abnormalReportSpec');
  return firstLine.startsWith(specLabel) ? firstLine : t('system.abnormalReportSpecLine', { value: firstLine });
};

/** 根据选择类型构造统一列表项结构，便于模板复用。 */
const displayItems = computed(() => {
  if (type.value === 'area') {
    return currentAreaNodes.value.map(item => ({
      key: item.id,
      raw: item,
      title: item.name,
      subtitle: item.children?.length ? t('system.abnormalSelectorDeeper') : t('system.abnormalSelectorChooseArea'),
      hasChildren: Boolean(item.children?.length),
      searchText: item.name,
    }));
  }

  if (type.value === 'equipment') {
    return list.value.map(item => ({
      key: item.id,
      raw: item,
      title: `${item.code ? `【${item.code}】` : ''}${item.name || ''}`,
      subtitle: item.area?.name || item.equipmentCategory?.name || '',
      searchText: `${item.code || ''} ${item.name || ''}`,
    }));
  }

  if (type.value === 'hazard') {
    return list.value.map(item => {
      const code = item.exceptionFaultCode || item.code || item.id;
      const desc = item.bugDesc || item.exceptionDesc || item.log || item.stopRemark || item.remark || '';
      const title = formatEquipmentTitle(item);
      const spec = formatSpec(item);
      return {
        key: item.id || code,
        raw: item,
        title,
        code,
        spec,
        subtitle: `${formatDateTime(item.reportTime || item.insertTime || item.createdDate)} ${desc}`.trim(),
        searchText: `${title} ${code} ${spec} ${desc}`,
      };
    });
  }

  return list.value.map(item => ({
    key: item.id || item.stopReasonType || item.stopRemark,
    raw: item,
    title: item.stopRemark || item.name || item.stopReasonType,
    subtitle: item.stopReasonType || '',
    searchText: `${item.stopReasonType || ''} ${item.stopRemark || item.name || ''}`,
  }));
});

/** 统一执行关键字过滤，避免在模板中拼接筛选逻辑。 */
const filteredItems = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  if (!text) return displayItems.value;
  return displayItems.value.filter(item => item.searchText.toLowerCase().includes(text));
});

/** 解析页面参数，兼容普通 JSON 与 encodeURIComponent(JSON) 两种传参方式。 */
const parseJsonOption = value => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch (rawError) {
    try {
      return JSON.parse(decodeURIComponent(value));
    } catch (decodeError) {
      console.error('[异常填报选择] 解析页面参数失败:', decodeError);
      return null;
    }
  }
};

/** 归一化班次树节点结构，确保子节点字段一致。 */
const normalizeTree = node => {
  if (!node) return null;
  return {
    id: node.id,
    name: node.name,
    code: node.code || node.data?.code,
    type: node.type || node.data?.type || 'AREA',
    data: node.data || {},
    root: Boolean(node.root),
    children: Array.isArray(node.children) ? node.children.map(normalizeTree).filter(Boolean) : [],
  };
};

/** 在树中查找目标节点路径，用于回显已选区域层级。 */
const findNodePath = (node, targetId, path = []) => {
  if (!node || !targetId) return [];
  const nextPath = node.root ? path : [...path, node];
  if (node.id === targetId) return nextPath;
  for (const child of node.children || []) {
    const match = findNodePath(child, targetId, nextPath);
    if (match.length) return match;
  }
  return [];
};

/** 组装设备查询参数，固定分页与组织过滤条件。 */
const buildEquipmentParams = () => ({
  page: {
    orders: [{ property: 'id', direction: 'ASC' }],
    page: 0,
    size: 50,
  },
  condition: {
    property: null,
    value: null,
    type: null,
    operator: null,
    connect: 'AND',
    children: [
      { property: 'orgId', value: [orgId.value], operator: 'EQ', connect: 'SINGLE', children: null },
      { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
      { property: 'level', value: [1], operator: 'EQ', connect: 'SINGLE', children: null },
    ],
  },
  addition: {
    id: areaNode.value?.id,
    type: areaNode.value?.type || 'AREA',
  },
});

/** 组装隐患查询参数，按当前区域过滤。 */
const buildBugReportParams = () => ({
  page: {
    orders: [{ property: 'id', direction: 'ASC' }],
    page: 0,
    size: 10,
  },
  addition: {
    inspectPlanAreaFilter: areaNode.value?.id,
  },
  condition: {
    property: null,
    value: null,
    type: null,
    operator: null,
    connect: 'AND',
    children: [
      { property: 'orgId', value: [orgId.value], operator: 'EQ', connect: 'SINGLE', children: null },
      { property: 'idDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
    ],
  },
});

/** 加载区域树并回显当前节点所在层级。 */
const loadAreaTree = async () => {
  loading.value = true;
  try {
    const res = await uni.$API.shiftHandover.getShiftTree(orgId.value);
    shiftTree.value = res?.status === 'success' && res.data ? normalizeTree(res.data) : null;
    const currentPath = findNodePath(shiftTree.value, areaNode.value?.id);
    if (currentPath.length) pickerPath.value = currentPath.slice(0, Math.max(currentPath.length - 1, 0));
  } catch (error) {
    console.error('[异常填报选择] 加载区域失败:', error);
    shiftTree.value = null;
    showNoticeModal({ title: t('system.abnormalSelectorLoadAreaFail'), icon: 'none' });
  } finally {
    loading.value = false;
  }
};

/** 按区域加载设备列表。 */
const loadEquipments = async () => {
  if (!areaNode.value?.id) return;
  loading.value = true;
  try {
    const res = await uni.$API.shiftHandover.getChildEquipmentsOfTreeNode(buildEquipmentParams());
    list.value = Array.isArray(res?.data) ? res.data : [];
  } catch (error) {
    console.error('[异常填报选择] 加载设备失败:', error);
    list.value = [];
    showNoticeModal({ title: t('system.abnormalSelectorLoadEquipmentFail'), icon: 'none' });
  } finally {
    loading.value = false;
  }
};

/** 按区域加载隐患列表。 */
const loadHazards = async () => {
  if (!areaNode.value?.id) return;
  loading.value = true;
  try {
    const res = await uni.$API.shiftHandover.getBugReports(buildBugReportParams());
    list.value = Array.isArray(res?.data) ? res.data : [];
  } catch (error) {
    console.error('[异常填报选择] 加载隐患失败:', error);
    list.value = [];
    showNoticeModal({ title: t('system.abnormalSelectorLoadHazardFail'), icon: 'none' });
  } finally {
    loading.value = false;
  }
};

/** 加载停机原因列表。 */
const loadStopReasons = async () => {
  loading.value = true;
  try {
    const res = await uni.$API.shiftHandover.getExceptionExplains(orgId.value);
    list.value = Array.isArray(res?.data) ? res.data : [];
  } catch (error) {
    console.error('[异常填报选择] 加载停机原因失败:', error);
    list.value = [];
    showNoticeModal({ title: t('system.abnormalSelectorLoadStopReasonFail'), icon: 'none' });
  } finally {
    loading.value = false;
  }
};

/** 根据页面类型分发对应数据加载逻辑。 */
const loadData = async () => {
  if (type.value === 'area') await loadAreaTree();
  if (type.value === 'equipment') await loadEquipments();
  if (type.value === 'hazard') await loadHazards();
  if (type.value === 'stopReason') await loadStopReasons();
};

/** 返回区域根层级。 */
const resetPicker = () => {
  pickerPath.value = [];
};

/** 回退到指定区域层级。 */
const backToLevel = index => {
  pickerPath.value = pickerPath.value.slice(0, index + 1);
};

/** 处理列表项选择并写入统一结果缓存。 */
const selectItem = item => {
  if (type.value === 'area') {
    const nextPath = [...pickerPath.value, item];
    // 区域节点有子级时继续下钻，无子级时才确认选择并回传。
    if (item.children && item.children.length) {
      pickerPath.value = nextPath;
      return;
    }
    uni.setStorageSync(SELECTION_KEY, {
      type: type.value,
      item,
      path: nextPath.map(node => node.name),
      time: Date.now(),
    });
    uni.navigateBack();
    return;
  }

  uni.setStorageSync(SELECTION_KEY, {
    type: type.value,
    item,
    path: selectedPath.value,
    time: Date.now(),
  });
  uni.navigateBack();
};

/** 页面初始化：读取路由参数并加载对应数据。 */
onLoad(async options => {
  type.value = options?.type || 'area';
  orgId.value = options?.orgId || '';
  areaNode.value = parseJsonOption(options?.area);
  const path = parseJsonOption(options?.path);
  selectedPath.value = Array.isArray(path) ? path : [];

  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  await loadData();
});
</script>

<style lang="scss" scoped>
.selector-page {
  min-height: 100vh;
  background: #f6f7f9;
  color: #222222;
  font-family: "PingFang SC", sans-serif;
}

.breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;
  margin: 20rpx 24rpx 0;
  padding: 24rpx;
  border-radius: 12rpx;
  background: #ffffff;
  color: #667085;
  font-size: 24rpx;
  box-sizing: border-box;
}

.crumb.active {
  color: #1778fd;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 12rpx;
  height: 78rpx;
  margin: 20rpx 24rpx 0;
  padding: 0 24rpx;
  border-radius: 12rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.search-input {
  flex: 1;
  min-width: 0;
  color: #333333;
  font-size: 28rpx;
}

:deep(.search-placeholder) {
  color: #98a2b3;
}

.selector-list {
  height: calc(100vh - 170rpx);
  margin-top: 16rpx;
  padding: 0 24rpx 32rpx;
  box-sizing: border-box;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 260rpx;
  color: #98a2b3;
  font-size: 28rpx;
}

.selector-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  min-height: 112rpx;
  padding: 20rpx 24rpx;
  border-bottom: 1rpx solid #eef1f5;
  background: #ffffff;
  box-sizing: border-box;
}

.selector-row.hazard-row {
  align-items: center;
  min-height: 148rpx;
  padding-top: 22rpx;
  padding-bottom: 22rpx;
}

.selector-row.hazard-row uni-icons {
  margin-top: 0;
}

.selector-row:first-of-type {
  border-radius: 14rpx 14rpx 0 0;
}

.selector-row:last-child {
  border-bottom: none;
  border-radius: 0 0 14rpx 14rpx;
}

.selector-main {
  min-width: 0;
  flex: 1;
}

.hazard-main {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.hazard-title {
  display: block;
  color: #202631;
  font-size: 34rpx;
  font-weight: 600;
  line-height: 40rpx;
  word-break: break-word;
}

.hazard-code {
  display: block;
  padding-left: 22rpx;
  color: #3d4757;
  font-size: 28rpx;
  line-height: 40rpx;
  word-break: break-word;
}

.hazard-spec {
  display: block;
  padding-left: 22rpx;
  color: #7a8494;
  font-size: 26rpx;
  line-height: 38rpx;
  word-break: break-word;
}

.selector-title {
  display: block;
  color: #202631;
  font-size: 30rpx;
  line-height: 42rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selector-subtitle {
  display: block;
  margin-top: 8rpx;
  color: #98a2b3;
  font-size: 24rpx;
  line-height: 34rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
