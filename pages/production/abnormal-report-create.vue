<template>
  <view class="abnormal-page">
    <custom-nav-bar :title="pageTitle" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="page-scroll">
      <view class="form-panel">
        <view v-if="!isEditMode" class="form-row">
          <text class="form-label">{{ t('system.abnormalCreateReportType') }}</text>
          <view class="toggle-group">
            <view class="toggle-option" :class="{ active: form.reportMode === 'new' }" @tap="changeMode('new')">
              <text>{{ t('system.abnormalCreateNewHazard') }}</text>
            </view>
            <view class="toggle-option" :class="{ active: form.reportMode === 'existing' }"
              @tap="changeMode('existing')">
              <text>{{ t('system.abnormalCreateLinkHazard') }}</text>
            </view>
          </view>
        </view>

        <view v-if="isEditMode || form.reportMode === 'existing'" class="form-row selectable"
          @tap="openSelector('hazard')">
          <text class="form-label">{{ t('system.abnormalCreateHazardNo') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !selectedHazard }">{{ hazardLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openSelector('area')">
          <text class="form-label">{{ t('system.abnormalCreateArea') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !areaNode }">{{ areaLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row" :class="{ selectable: !isExistingHazardMode, disabled: isExistingHazardMode }"
          @tap="handleEquipmentTap">
          <text class="form-label">{{ t('system.abnormalCreateEquipment') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !equipmentNode }">{{ equipmentLabel }}</text>
            <uni-icons v-if="!isExistingHazardMode" type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row">
          <text class="form-label">{{ t('system.abnormalCreateResult') }}</text>
          <view class="toggle-group">
            <view class="toggle-option" :class="{ active: form.sceneHandled }"
              @tap="form.sceneHandled = !form.sceneHandled">
              {{ t('system.abnormalCreateHandled') }}
            </view>
            <view class="toggle-option" :class="{ active: form.causeStop }" @tap="form.causeStop = !form.causeStop">
              {{ t('system.abnormalCreateStopped') }}
            </view>
          </view>
        </view>

        <view v-if="form.causeStop" class="form-row selectable" @tap="openSelector('stopTime')">
          <text class="form-label">{{ t('system.abnormalCreateStopTime') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !stopDurationRecord }">{{ stopTimeLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view v-if="form.causeStop" class="form-row selectable" @tap="openSelector('stopReason')">
          <text class="form-label">{{ t('system.abnormalCreateStopReason') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !stopReason }">{{ stopReasonLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="desc-section">
          <text class="desc-title">{{ t('system.abnormalCreateDesc') }}</text>
          <view class="desc-input-wrap">
            <textarea v-model="form.exceptionDesc" class="desc-textarea" maxlength="200" :placeholder="t('system.abnormalCreateDescPlaceholder')"
              placeholder-class="desc-placeholder" :cursor-spacing="120" :show-confirm-bar="false" />
            <text class="word-count">{{ t('system.abnormalCreateWordCount', { count: 200 - form.exceptionDesc.length }) }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="bottom-actions">
      <button class="action-btn cancel-btn" hover-class="btn-hover" @tap="handleCancel">{{ t('common.cancel') }}</button>
      <button class="action-btn confirm-btn" hover-class="confirm-hover" :class="{ disabled: submitting }"
        :loading="submitting" :disabled="submitting" @tap="handleSubmit">
        {{ t('common.confirm') }}
      </button>
    </view>

    <custom-selector-popup v-model:show="showHazardPicker" v-model:keyword="hazardKeyword" :title="t('system.abnormalCreateSelectHazard')" searchable
      :search-placeholder="t('system.abnormalCreateSearchHazard')" @search="loadHazards">
      <view v-if="hazardLoading" class="selector-empty">{{ t('common.loading') }}</view>
      <view v-else-if="!filteredHazards.length" class="selector-empty">{{ t('system.abnormalCreateNoHazard') }}</view>

      <view v-for="item in filteredHazards" :key="item.key" class="selector-row hazard-row"
        @tap="selectHazard(item.raw)">
        <view class="selector-row-main hazard-main">
          <text class="hazard-title">{{ item.title }}</text>
          <text class="hazard-code">{{ item.code }}</text>
          <text v-if="item.subtitle" class="hazard-subtitle">{{ item.subtitle }}</text>
          <text v-if="item.spec" class="hazard-spec">{{ item.spec }}</text>
        </view>
        <uni-icons type="circle" size="24" color="#98a2b3"></uni-icons>
      </view>
    </custom-selector-popup>

    <custom-selector-popup v-model:show="showEquipmentPicker" v-model:keyword="equipmentKeyword" :title="t('system.abnormalCreateSelectEquipment')"
      searchable :search-placeholder="t('system.abnormalCreateSearchEquipment')" @search="loadEquipments">
      <view v-if="equipmentLoading" class="selector-empty">{{ t('common.loading') }}</view>
      <view v-else-if="!filteredEquipments.length" class="selector-empty">{{ t('system.abnormalCreateNoEquipment') }}</view>

      <view v-for="item in filteredEquipments" :key="item.key" class="selector-row hazard-row"
        @tap="selectEquipment(item.raw)">
        <view class="selector-row-main hazard-main">
          <text class="hazard-title">{{ item.title }}</text>
          <text v-if="item.code" class="hazard-code">{{ item.code }}</text>
          <text v-if="item.subtitle" class="hazard-subtitle">{{ item.subtitle }}</text>
          <text v-if="item.spec" class="hazard-spec">{{ item.spec }}</text>
        </view>
        <uni-icons type="circle" size="24" color="#98a2b3"></uni-icons>
      </view>
    </custom-selector-popup>

    <custom-selector-popup v-model:show="showStopReasonPicker" v-model:keyword="stopReasonKeyword" :title="t('system.abnormalCreateSelectStopReason')"
      searchable :search-placeholder="t('system.abnormalCreateSearchStopReason')" @search="loadStopReasons">
      <view v-if="stopReasonLoading" class="selector-empty">{{ t('common.loading') }}</view>
      <view v-else-if="!filteredStopReasons.length" class="selector-empty">{{ t('system.abnormalCreateNoStopReason') }}</view>

      <view v-for="item in filteredStopReasons" :key="item.key" class="selector-row hazard-row"
        @tap="selectStopReason(item.raw)">
        <view class="selector-row-main hazard-main">
          <text class="hazard-title">{{ item.title }}</text>
          <text v-if="item.subtitle" class="hazard-subtitle">{{ item.subtitle }}</text>
        </view>
        <uni-icons type="circle" size="24" color="#98a2b3"></uni-icons>
      </view>
    </custom-selector-popup>
  </view>
</template>

<script setup>
// Mose 开发
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user.js';

// 存储与上下文常量
const userStore = userInfoStore();
const { t } = useI18n();
const SELECTION_KEY = 'abnormalReportSelection';
const EDIT_RECORD_KEY = 'abnormalReportEditRecord';

// 表单数据模型
const form = reactive({
  reportMode: 'new',
  sceneHandled: false,
  causeStop: false,
  exceptionDesc: '',
});

// 页面上下文
const orgId = ref('');
const pageMode = ref('create');
const editRecordId = ref('');
const editRecord = ref(null);

// 表单选择状态
const areaNode = ref(null);
const selectedPath = ref([]);
const equipmentNode = ref(null);
const selectedHazard = ref(null);
const stopReason = ref(null);
const stopDurationRecord = ref(null);
const submitting = ref(false);
const consumedSelectionTime = ref(0);

// 弹层与搜索状态
const showHazardPicker = ref(false);
const hazardLoading = ref(false);
const hazardKeyword = ref('');
const hazardList = ref([]);
const showEquipmentPicker = ref(false);
const equipmentLoading = ref(false);
const equipmentKeyword = ref('');
const equipmentList = ref([]);
const showStopReasonPicker = ref(false);
const stopReasonLoading = ref(false);
const stopReasonKeyword = ref('');
const stopReasonList = ref([]);

// 页面模式与标题
const isEditMode = computed(() => pageMode.value === 'edit');
const isExistingHazardMode = computed(() => form.reportMode === 'existing');
const pageTitle = computed(() => (isEditMode.value ? t('system.abnormalCreateEditTitle') : t('system.abnormalCreateTitle')));

// 选择结果展示文案
const areaLabel = computed(() => {
  if (selectedPath.value.length) return selectedPath.value.join(' › ');
  return areaNode.value?.name || t('system.abnormalCreateSelectArea');
});

const equipmentLabel = computed(() => {
  if (!equipmentNode.value) return t('system.abnormalCreateSelectEquipmentHint');
  const name = equipmentNode.value.name || equipmentNode.value.equipmentName || t('system.abnormalCreateUnnamedEquipment');
  const code = equipmentNode.value.code || equipmentNode.value.equipmentCode || equipmentNode.value.uuid || '';
  return code ? `[${code}]${name}` : name;
});

const hazardLabel = computed(() => {
  if (!selectedHazard.value) return t('system.abnormalCreateSelectHazardHint');
  return selectedHazard.value.exceptionFaultCode || selectedHazard.value.code || selectedHazard.value.id;
});

const stopReasonLabel = computed(() => {
  if (!stopReason.value) return t('system.abnormalCreateSelectStopReasonHint');
  return stopReason.value.stopRemark || stopReason.value.name || stopReason.value.stopReasonType;
});

const stopTimeLabel = computed(() => {
  if (!stopDurationRecord.value) return t('system.abnormalCreateSelectStopTimeHint');
  return `${formatDateTime(stopDurationRecord.value.start)}${stopDurationRecord.value.duration ? ` · ${formatDuration(stopDurationRecord.value.duration)}` : ''}`;
});

/** 将隐患时间戳格式化为列表展示的月日时分格式。 */
const formatHazardDate = value => {
  if (!value && value !== 0) return '';
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${month}-${day} ${hour}:${minute}`;
};

/** 兼容 URI 编码场景，安全解析路由参数里的 JSON 字符串。 */
const parseJsonOption = value => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch (rawError) {
    try {
      return JSON.parse(decodeURIComponent(value));
    } catch (decodeError) {
      console.error('[异常填报] 解析页面参数失败:', decodeError);
      return null;
    }
  }
};

/** 按候选字段顺序提取首个有效值，屏蔽后端字段命名差异。 */
const pickFirst = (source, keys) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

/** 生成隐患条目的设备标题，优先展示设备名，其次回退到描述或编码。 */
const formatHazardEquipmentTitle = item => {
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
  return name || pickFirst(item, ['bugDesc', 'faultDesc', 'remark']) || code || t('system.abnormalCreateUnnamedEquipment');
};

/** 标准化规格展示文案，统一补齐“规格：”前缀并仅取首行有效信息。 */
const formatHazardSpec = item => {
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
  return firstLine.startsWith('规格') ? firstLine : `规格：${firstLine}`;
};

/** 从多个候选路径中提取首个对象类型字段，用于 DTO 兼容解析。 */
const pickNestedObject = (source, keys) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source);
    if (value && typeof value === 'object') return value;
  }
  return null;
};

/** 从隐患记录中归一化设备信息，保证后续提交和展示使用统一结构。 */
const normalizeEquipmentFromHazard = source => {
  if (!source) return null;
  const equipment = pickNestedObject(source, [
    'exceptionPositionEqtDTO',
    'equipmentDTO',
    'equipment',
    'eqtDTO',
    'eqt',
  ]);
  if (equipment) return JSON.parse(JSON.stringify(equipment));

  const id = pickFirst(source, ['equipmentId', 'eqtId', 'eqtAreaId', 'equipmentDTO.id', 'eqtDTO.id']);
  const code = pickFirst(source, ['equipmentCode', 'eqtCode', 'tagCode', 'equipmentDTO.code', 'eqtDTO.code']);
  const name = pickFirst(source, ['equipmentName', 'eqtName', 'equipmentDTO.name', 'eqtDTO.name']);
  if (!id && !code && !name) return null;
  return {
    id,
    code,
    name,
    uuid: pickFirst(source, ['equipmentUuid', 'eqtUuid', 'uuid']),
    orgId: pickFirst(source, ['equipmentOrgId', 'orgId']),
    spec: pickFirst(source, ['equipmentSpec', 'spec', 'specificationsAndModels']),
  };
};

// 弹层候选项派生
const hazardItems = computed(() => hazardList.value.map(item => {
  const code = item.exceptionFaultCode || item.code || item.id;
  const desc = item.bugDesc || item.exceptionDesc || item.log || item.stopRemark || item.remark || '';
  const title = formatHazardEquipmentTitle(item);
  const spec = formatHazardSpec(item);
  return {
    key: item.id || code,
    raw: item,
    title,
    code,
    spec,
    subtitle: `${formatHazardDate(item.reportTime || item.insertTime || item.createdDate)} ${desc}`.trim(),
    searchText: `${title} ${code} ${spec} ${desc}`,
  };
}));

const filteredHazards = computed(() => {
  const text = hazardKeyword.value.trim().toLowerCase();
  if (!text) return hazardItems.value;
  return hazardItems.value.filter(item => item.searchText.toLowerCase().includes(text));
});

// 设备候选项派生
const equipmentItems = computed(() => equipmentList.value.map(item => {
  const code = item.code || item.equipmentCode || item.uuid || '';
  const title = item.name || item.equipmentName || t('system.abnormalCreateUnnamedEquipment');
  const category = item.area?.name || item.equipmentCategory?.name || item.major || '';
  const spec = formatHazardSpec(item);
  return {
    key: item.id || item.uuid || code || title,
    raw: item,
    title,
    code,
    subtitle: category,
    spec,
    searchText: `${code} ${item.name || ''} ${item.equipmentName || ''} ${category} ${spec}`,
  };
}));

const filteredEquipments = computed(() => {
  const text = equipmentKeyword.value.trim().toLowerCase();
  if (!text) return equipmentItems.value;
  return equipmentItems.value.filter(item => item.searchText.toLowerCase().includes(text));
});

// 停机原因候选项派生
const stopReasonItems = computed(() => stopReasonList.value.map(item => {
  const title = item.stopRemark || item.name || item.stopReasonType || t('system.abnormalCreateUnnamedStopReason');
  const subtitle = item.stopReasonType || '';
  return {
    key: item.id || item.stopReasonType || item.stopRemark || title,
    raw: item,
    title,
    subtitle,
    searchText: `${title} ${subtitle}`,
  };
}));

const filteredStopReasons = computed(() => {
  const text = stopReasonKeyword.value.trim().toLowerCase();
  if (!text) return stopReasonItems.value;
  return stopReasonItems.value.filter(item => item.searchText.toLowerCase().includes(text));
});

/** 从用户信息中提取提交人字段，兼容不同登录态数据结构。 */
const resolveInsertMan = () => {
  const info = userStore.userInfo || {};
  const id = pickFirst(info, ['accountId', 'id', 'userId']);
  const personName = pickFirst(info, [
    'personName',
    'name',
    'realName',
    'userName',
    'accountName',
    'person.realName',
    'person.personName',
    'person.name',
    'personInfo.personName',
    'personInfo.name',
    'employeeDTO.personName',
  ]);
  if (!id || !personName) return null;
  return { id, personName };
};

/** 编辑态优先沿用原记录提交人，创建态回退到当前登录人。 */
const resolvePayloadInsertMan = () => {
  if (isEditMode.value && editRecord.value?.insertMan) {
    return JSON.parse(JSON.stringify(editRecord.value.insertMan));
  }
  return resolveInsertMan();
};

/** 深拷贝区域 DTO，避免表单提交时污染页面响应式对象。 */
const normalizeAreaDTO = node => {
  if (!node) return null;
  return JSON.parse(JSON.stringify(node));
};

/** 深拷贝设备 DTO，避免提交组装过程修改原对象。 */
const normalizeEquipmentDTO = item => {
  if (!item) return null;
  return JSON.parse(JSON.stringify(item));
};

/** 深拷贝停机时段 DTO，确保提交参数与页面状态解耦。 */
const normalizeStopDurationDTO = item => {
  if (!item) return null;
  return JSON.parse(JSON.stringify(item));
};

/** 将时间值格式化为“YYYY-MM-DD HH:mm”，用于页面标签展示。 */
const formatDateTime = value => {
  if (!value && value !== 0) return t('common.notFilled');
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return String(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
};

/** 将秒/毫秒时长转成人类可读格式，兼容 h/m/s 展示。 */
const formatDuration = value => {
  if (value === null || value === undefined || value === '') return t('common.notFilled');
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  const totalSeconds = num >= 1000 && num % 1000 === 0 ? Math.floor(num / 1000) : Math.floor(num);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h${minutes}m${seconds}s`;
  if (minutes > 0) return `${minutes}m${seconds}s`;
  return `${seconds}s`;
};

/** 切换填报模式时重置关联字段，避免新旧模式数据串用。 */
const changeMode = mode => {
  if (isEditMode.value) return;
  form.reportMode = mode;
  selectedHazard.value = null;
  equipmentNode.value = null;
  stopReason.value = null;
  stopDurationRecord.value = null;
};

/** 根据选择器类型拼接跳转 URL，并透传当前页面上下文参数。 */
const buildSelectorUrl = type => {
  const query = {
    orgId: orgId.value,
  };
  let targetUrl = '/pages/production/abnormal-report-selector';

  if (type === 'stopTime') {
    targetUrl = '/pages/production/abnormal-stop-time-selector';
    if (areaNode.value) query.area = encodeURIComponent(JSON.stringify(areaNode.value));
    if (equipmentNode.value) query.equipment = encodeURIComponent(JSON.stringify(equipmentNode.value));
  } else {
    query.type = type;
    if (areaNode.value) query.area = encodeURIComponent(JSON.stringify(areaNode.value));
    if (selectedPath.value.length) query.path = encodeURIComponent(JSON.stringify(selectedPath.value));
  }

  return `${targetUrl}?${Object.entries(query)
    .map(([key, value]) => `${key}=${value}`)
    .join('&')}`;
};

/** 构建隐患列表查询参数，统一收敛分页与过滤条件。 */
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

/** 构建设备列表查询参数，按区域节点拉取可选设备。 */
const buildEquipmentParams = () => ({
  page: {
    orders: [{ property: 'id', direction: 'ASC' }],
    page: 0,
    size: 10,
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

/** 加载当前区域下的隐患单号候选数据。 */
const loadHazards = async () => {
  if (!areaNode.value?.id || hazardLoading.value) return;
  hazardLoading.value = true;
  try {
    const res = await uni.$API.shiftHandover.getBugReports(buildBugReportParams());
    hazardList.value = Array.isArray(res?.data) ? res.data : [];
  } catch (error) {
    console.error('[异常填报] 加载隐患单号失败:', error);
    hazardList.value = [];
    uni.showToast({ title: t('system.abnormalCreateLoadHazardFail'), icon: 'none' });
  } finally {
    hazardLoading.value = false;
  }
};

/** 打开隐患选择弹层并刷新数据。 */
const openHazardPicker = async () => {
  showHazardPicker.value = true;
  hazardKeyword.value = '';
  await loadHazards();
};

/** 关闭隐患选择弹层。 */
const closeHazardPicker = () => {
  showHazardPicker.value = false;
};

/** 选中隐患后回填设备并清理停机相关选择。 */
const selectHazard = item => {
  selectedHazard.value = item || null;
  equipmentNode.value = normalizeEquipmentFromHazard(item);
  stopReason.value = null;
  stopDurationRecord.value = null;
  closeHazardPicker();
};

/** 加载当前区域下的设备候选数据。 */
const loadEquipments = async () => {
  if (!areaNode.value?.id || equipmentLoading.value) return;
  equipmentLoading.value = true;
  try {
    const res = await uni.$API.shiftHandover.getChildEquipmentsOfTreeNode(buildEquipmentParams());
    equipmentList.value = Array.isArray(res?.data) ? res.data : [];
  } catch (error) {
    console.error('[异常填报] 加载异常设备失败:', error);
    equipmentList.value = [];
    uni.showToast({ title: t('system.abnormalCreateLoadEquipmentFail'), icon: 'none' });
  } finally {
    equipmentLoading.value = false;
  }
};

/** 打开设备选择弹层并刷新数据。 */
const openEquipmentPicker = async () => {
  showEquipmentPicker.value = true;
  equipmentKeyword.value = '';
  await loadEquipments();
};

/** 关闭设备选择弹层。 */
const closeEquipmentPicker = () => {
  showEquipmentPicker.value = false;
};

/** 选中设备后重置停机相关字段，避免旧数据残留。 */
const selectEquipment = item => {
  equipmentNode.value = item || null;
  stopReason.value = null;
  stopDurationRecord.value = null;
  closeEquipmentPicker();
};

/** 拉取停机原因字典，供停机场景选择。 */
const loadStopReasons = async () => {
  if (stopReasonLoading.value) return;
  stopReasonLoading.value = true;
  try {
    const res = await uni.$API.shiftHandover.getExceptionExplains(orgId.value);
    stopReasonList.value = Array.isArray(res?.data) ? res.data : [];
  } catch (error) {
    console.error('[异常填报] 加载停机原因失败:', error);
    stopReasonList.value = [];
    uni.showToast({ title: t('system.abnormalCreateLoadStopReasonFail'), icon: 'none' });
  } finally {
    stopReasonLoading.value = false;
  }
};

/** 打开停机原因弹层并刷新数据。 */
const openStopReasonPicker = async () => {
  showStopReasonPicker.value = true;
  stopReasonKeyword.value = '';
  await loadStopReasons();
};

/** 关闭停机原因弹层。 */
const closeStopReasonPicker = () => {
  showStopReasonPicker.value = false;
};

/** 选择停机原因并关闭弹层。 */
const selectStopReason = item => {
  stopReason.value = item || null;
  closeStopReasonPicker();
};

/** 新增模式下允许手动选设备，关联隐患模式改为随隐患自动回填。 */
const handleEquipmentTap = () => {
  if (isExistingHazardMode.value) return;
  openSelector('equipment');
};

/** 统一处理各类选择入口的前置校验与跳转逻辑。 */
const openSelector = type => {
  if (!orgId.value) {
    uni.showToast({ title: t('system.abnormalCreateNoOrg'), icon: 'none' });
    return;
  }
  if ((type === 'equipment' || type === 'hazard') && !areaNode.value) {
    uni.showToast({ title: t('system.abnormalCreateNeedArea'), icon: 'none' });
    return;
  }
  if (type === 'stopTime' && !equipmentNode.value) {
    uni.showToast({ title: t('system.abnormalCreateNeedEquipment'), icon: 'none' });
    return;
  }
  if (type === 'hazard') {
    openHazardPicker();
    return;
  }
  if (type === 'equipment') {
    openEquipmentPicker();
    return;
  }
  if (type === 'stopReason') {
    openStopReasonPicker();
    return;
  }
  uni.navigateTo({ url: buildSelectorUrl(type) });
};

/** 消费选择器页面回传结果，并按类型更新当前表单状态。 */
const handleSelection = payload => {
  if (!payload || payload.time === consumedSelectionTime.value) return;
  consumedSelectionTime.value = payload.time;

  if (payload.type === 'area') {
    areaNode.value = payload.item || null;
    selectedPath.value = Array.isArray(payload.path) ? payload.path : [];
    equipmentNode.value = null;
    selectedHazard.value = null;
    stopReason.value = null;
    stopDurationRecord.value = null;
  }
  if (payload.type === 'equipment') {
    equipmentNode.value = payload.item || null;
    stopReason.value = null;
    stopDurationRecord.value = null;
  }
  if (payload.type === 'hazard') {
    selectedHazard.value = payload.item || null;
    equipmentNode.value = normalizeEquipmentFromHazard(payload.item);
    stopReason.value = null;
    stopDurationRecord.value = null;
  }
  if (payload.type === 'stopReason') stopReason.value = payload.item || null;
  if (payload.type === 'stopTime') stopDurationRecord.value = payload.item || null;
};

/** 提交前执行必填与业务约束校验，失败时给出明确提示。 */
const validateForm = () => {
  if (!orgId.value) {
    uni.showToast({ title: t('system.abnormalCreateNoOrg'), icon: 'none' });
    return false;
  }
  if (form.reportMode === 'existing' && !selectedHazard.value) {
    uni.showToast({ title: t('system.abnormalCreateNeedHazard'), icon: 'none' });
    return false;
  }
  if (!areaNode.value) {
    uni.showToast({ title: t('system.abnormalCreateSelectArea'), icon: 'none' });
    return false;
  }
  if (isExistingHazardMode.value && selectedHazard.value && !equipmentNode.value) {
    uni.showToast({ title: t('system.abnormalCreateHazardNoEquipment'), icon: 'none' });
    return false;
  }
  if (!equipmentNode.value) {
    uni.showToast({ title: t('system.abnormalCreateSelectEquipmentHint'), icon: 'none' });
    return false;
  }
  if (form.causeStop && !stopDurationRecord.value) {
    uni.showToast({ title: t('system.abnormalCreateNeedStopTime'), icon: 'none' });
    return false;
  }
  if (form.causeStop && !stopReason.value) {
    uni.showToast({ title: t('system.abnormalCreateNeedStopReason'), icon: 'none' });
    return false;
  }
  if (!form.exceptionDesc.trim()) {
    uni.showToast({ title: t('system.abnormalCreateNeedDesc'), icon: 'none' });
    return false;
  }
  if (!resolvePayloadInsertMan()) {
    uni.showToast({ title: t('system.abnormalCreateNoUser'), icon: 'none' });
    return false;
  }
  return true;
};

/** 从候选路径中提取对象字段，用于编辑态数据兼容解析。 */
const pickObject = (source, keys) => {
  for (const key of keys) {
    const value = pickFirst(source, [key]);
    if (value && typeof value === 'object') return value;
  }
  return null;
};

/** 将后端多形态布尔值统一转换为 true/false。 */
const parseBoolean = value => {
  if (typeof value === 'boolean') return value;
  if (value === 1 || value === '1' || value === 'true' || value === 'YES' || value === 'Y') return true;
  return false;
};

/** 兼容不同字段名读取异常描述文本。 */
const getRecordDescription = record => {
  return pickFirst(record, ['exceptionDesc', 'log', 'abnormalDesc', 'description', 'content', 'remark']);
};

/** 从编辑记录中归一化停机原因信息，兼容历史字段结构。 */
const getRecordStopReason = record => {
  const lastBoundManuLog = pickObject(record, ['dwhStatDurationDTO.lastBoundManuLog', 'lastBoundManuLog']) || {};
  const stopReasonType = pickFirst(record, [
    'stopReasonType',
    'stopReason.type',
    'reason.type',
    'stopCauseType',
  ]) || pickFirst(lastBoundManuLog, ['stopReasonType']);
  const stopRemark = pickFirst(record, [
    'stopRemark',
    'stopReason.stopRemark',
    'stopReason.name',
    'reason.stopRemark',
    'reason.name',
    'stopCause',
  ]) || pickFirst(lastBoundManuLog, ['stopRemark']);

  if (!stopReasonType && !stopRemark) return null;
  return { stopReasonType, stopRemark };
};

/** 将编辑记录回填到页面表单，保证编辑态初始数据完整可见。 */
const hydrateEditRecord = record => {
  if (!record) return;

  editRecord.value = record;
  editRecordId.value = record.id || editRecordId.value;
  form.reportMode = record.exceptionFaultId || record.exceptionFaultCode ? 'existing' : 'new';
  form.sceneHandled = parseBoolean(pickFirst(record, ['exceptionSceneHandled', 'sceneHandled', 'isHandled', 'handled']));
  form.causeStop = parseBoolean(pickFirst(record, ['exceptionCauseStop', 'causeStop', 'isStop', 'hasStop']));
  form.exceptionDesc = getRecordDescription(record) || '';

  areaNode.value = pickObject(record, ['exceptionPositionAreaDTO', 'areaDTO', 'area']);
  equipmentNode.value = pickObject(record, ['exceptionPositionEqtDTO', 'equipmentDTO', 'equipment']);
  stopDurationRecord.value = pickObject(record, ['dwhStatDurationDTO', 'stopDurationDTO']);

  stopReason.value = getRecordStopReason(record);

  if (record.exceptionFaultId || record.exceptionFaultCode) {
    selectedHazard.value = {
      id: record.exceptionFaultId,
      exceptionFaultId: record.exceptionFaultId,
      exceptionFaultCode: record.exceptionFaultCode,
    };
  }
};

/** 组装提交 payload，统一处理新增/编辑与停机分支字段。 */
const buildPayload = () => {
  const areaDTO = normalizeAreaDTO(areaNode.value);
  const equipmentDTO = normalizeEquipmentDTO(equipmentNode.value);
  const stopDurationDTO = normalizeStopDurationDTO(stopDurationRecord.value);
  const reason = stopReason.value || {};
  const payload = {
    ...(isEditMode.value && editRecord.value ? JSON.parse(JSON.stringify(editRecord.value)) : {}),
    id: isEditMode.value ? editRecordId.value || editRecord.value?.id || null : null,
    orgId: orgId.value,
    logType: '3',
    insertMan: resolvePayloadInsertMan(),
    insertTime: isEditMode.value ? editRecord.value?.insertTime || Date.now() : Date.now(),
    exceptionDesc: form.exceptionDesc.trim(),
    exceptionCauseStop: Boolean(form.causeStop),
    exceptionSceneHandled: Boolean(form.sceneHandled),
    areaDTO,
    exceptionPositionAreaDTO: areaDTO,
    exceptionPositionEqtDTO: equipmentDTO,
    exceptionHandleMethod: null,
    log: null,
    status: null,
  };

  if (selectedHazard.value) {
    payload.exceptionFaultId = selectedHazard.value.exceptionFaultId || selectedHazard.value.id || null;
    payload.exceptionFaultCode = selectedHazard.value.exceptionFaultCode || selectedHazard.value.code || null;
  } else {
    payload.exceptionFaultId = null;
    payload.exceptionFaultCode = null;
  }

  if (form.causeStop) {
    // 停机场景补齐停机原因与停机时段，确保后端可直接落库。
    payload.stopReasonType = reason.stopReasonType || reason.type || null;
    payload.stopRemark = reason.stopRemark || reason.name || '';
    payload.dwhStatDurationDTO = {
      ...stopDurationDTO,
      type: stopDurationDTO?.type || 'EQT',
      eqtAreaId: stopDurationDTO?.eqtAreaId || equipmentDTO.id,
      tagCode: stopDurationDTO?.tagCode || equipmentDTO.uuid || equipmentDTO.code,
      lastBoundManuLog: {
        ...(stopDurationDTO?.lastBoundManuLog || {}),
        stopType: 'exception',
        stopReasonType: payload.stopReasonType,
        stopRemark: payload.stopRemark,
      },
    };
    payload.stopEqtDTO = null;
  } else {
    payload.stopReasonType = null;
    payload.stopRemark = null;
    payload.dwhStatDurationDTO = null;
    payload.stopEqtDTO = null;
  }

  return payload;
};

/** 取消填报并返回上一页。 */
const handleCancel = () => {
  uni.navigateBack();
};

/** 提交异常填报，成功后写入标记并返回列表。 */
const handleSubmit = async () => {
  if (submitting.value || !validateForm()) return;

  submitting.value = true;
  uni.showLoading({ title: t('system.abnormalCreateSubmitting'), mask: true });
  try {
    await uni.$API.shiftHandover.saveExceptionLog(buildPayload());
    uni.setStorageSync('manufacturingLogCreated', true);
    uni.hideLoading();
    uni.showToast({ title: t('system.abnormalCreateSubmitSuccess'), icon: 'success' });
    setTimeout(() => {
      uni.navigateBack();
    }, 500);
  } catch (error) {
    console.error('[异常填报] 提交失败:', error);
    uni.hideLoading();
    uni.showToast({ title: error?.message || t('system.abnormalCreateSubmitFail'), icon: 'none' });
  } finally {
    submitting.value = false;
  }
};

/** 页面加载：初始化路由参数并在编辑态回填历史记录。 */
onLoad(options => {
  orgId.value = options?.orgId || '';
  pageMode.value = options?.mode === 'edit' ? 'edit' : 'create';
  editRecordId.value = options?.id || '';
  uni.removeStorageSync(SELECTION_KEY);
  consumedSelectionTime.value = 0;
  areaNode.value = parseJsonOption(options?.area);
  const path = parseJsonOption(options?.path);
  selectedPath.value = Array.isArray(path) ? path : [];
  equipmentNode.value = parseJsonOption(options?.equipment);

  if (isEditMode.value) {
    const editPayload = uni.getStorageSync(EDIT_RECORD_KEY);
    const parsedPayload = typeof editPayload === 'string' ? parseJsonOption(editPayload) : editPayload;
    const record = parsedPayload?.record || parsedPayload;
    hydrateEditRecord(record);
    const editPath = parsedPayload?.path;
    if (Array.isArray(editPath) && editPath.length) selectedPath.value = editPath;
  }
});

/** 页面回显：消费选择器回传数据并同步到当前表单。 */
onShow(() => {
  const selection = uni.getStorageSync(SELECTION_KEY);
  if (selection) handleSelection(typeof selection === 'string' ? parseJsonOption(selection) : selection);
});
</script>

<style lang="scss" scoped>
@import "@/style/form-layout.scss";
.abnormal-page {
  position: relative;
  min-height: 100vh;
  padding-bottom: calc(96px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #f5f5f5;
  color: #222222;
  font-family: "PingFang SC", sans-serif;
}

.page-scroll {
  height: calc(100vh - 96px - env(safe-area-inset-bottom));
}

.form-panel {
  margin-top: 12px;
  padding: 16px 12px 0;
  background: #ffffff;
  overflow: hidden;
}

.form-row {
  @include record-form-row;
}

.form-row.selectable:active {
  opacity: 0.78;
}

.form-label {
  @include record-form-label;
}

.form-value-wrap {
  @include record-form-value-wrap;
}

.form-value {
  @include record-form-value;
}

.form-value.placeholder {
  color: #b8b8b8;
}

.path-value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toggle-group {
  display: flex;
  justify-content: flex-end;
  flex: 1;
  gap: 16px;
  min-width: 0;
}

.toggle-option {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 0;
  min-width: 0;
  height: 32px;
  padding: 0 12px;
  border-radius: 31px;
  color: #333333;
  font-size: 15px;
  line-height: 32px;
  text-align: center;
  white-space: nowrap;
  background: #f5f5f5;
  box-sizing: border-box;
}

.toggle-option.active {
  background: rgba(23, 120, 253, 0.1);
  color: #1778fd;
}

.datetime-row {
  align-items: center;
}

.datetime-wrap {
  flex: 1;
  min-width: 0;
}

:deep(.uni-date-x) {
  width: 100%;
}

:deep(.uni-date__x-input) {
  text-align: right;
  font-size: 28rpx;
}

.desc-section {
  padding: 15px 0 14px;
  border-bottom: 1px solid #f0f0f0;
  box-sizing: border-box;
}

.desc-title {
  display: block;
  color: #666666;
  font-size: 15px;
  line-height: 22px;
}

.desc-title::before {
  content: '*';
  color: #ff4d4f;
}

.desc-input-wrap {
  position: relative;
  margin-top: 12px;
  padding-bottom: 24px;
  box-sizing: border-box;
}

.desc-textarea {
  width: 100%;
  min-height: 120px;
  color: #333333;
  font-size: 15px;
  line-height: 22px;
  box-sizing: border-box;
}

:deep(.desc-placeholder) {
  color: #999999;
  font-size: 15px;
}

.word-count {
  position: absolute;
  right: 0;
  bottom: 0;
  color: #999999;
  font-size: 15px;
  line-height: 20px;
}

.bottom-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16px;
  padding: 24px 12px calc(12px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #f7f7f7;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  margin: 0;
  border-radius: 3px;
  font-size: 15px;
  line-height: 44px;
}

.action-btn::after {
  border: none;
}

.cancel-btn {
  border: 1px solid #dddddd;
  background: #ffffff;
  color: #333333;
}

.confirm-btn {
  background: #1778fd;
  color: #ffffff;
}

.confirm-btn.disabled {
  opacity: 0.72;
}

.btn-hover,
.confirm-hover {
  opacity: 0.86;
}

.selector-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 240rpx;
  color: #98a2b3;
  font-size: 28rpx;
}

.selector-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  min-height: 118rpx;
  padding: 20rpx 24rpx;
  border-bottom: 1rpx solid #eef1f5;
  background: #ffffff;
  box-sizing: border-box;
}

.selector-row:active {
  background: #f7f9fc;
}

.selector-row-main {
  flex: 1;
  min-width: 0;
}

.hazard-row {
  align-items: center;
  min-height: 146rpx;
}

.hazard-main {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.hazard-title {
  color: #202631;
  font-size: 30rpx;
  font-weight: 500;
  line-height: 40rpx;
  word-break: break-word;
}

.hazard-code {
  color: #1778fd;
  font-size: 25rpx;
  line-height: 34rpx;
  word-break: break-word;
}

.hazard-subtitle,
.hazard-spec {
  color: #667085;
  font-size: 24rpx;
  line-height: 34rpx;
  word-break: break-word;
}

@media screen and (max-width: 340px) {
  .form-label {
    flex-basis: 72px;
  }

  .toggle-group {
    gap: 12px;
  }

  .toggle-option {
    padding: 0 6px;
    font-size: 14px;
  }
}
</style>
