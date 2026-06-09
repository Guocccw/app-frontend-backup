<template>
  <view class="manufacturing-log-page">
    <custom-nav-bar :title="pageTitle" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <view class="page-body">
      <view class="form-panel">
        <view class="form-row selectable" @tap="openAreaSelector">
          <text class="form-label">{{ t('system.manufacturingLogFieldPath') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value">{{ pathLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row">
          <text class="form-label">{{ t('system.manufacturingLogFieldType') }}</text>
          <view class="form-value-wrap">
            <text class="form-value">{{ t('system.manufacturingLogRecordTypeShift') }}</text>
          </view>
        </view>

        <view class="log-section">
          <text class="log-title">{{ t('system.manufacturingLogContentTitle') }}</text>
          <textarea v-model="form.log" class="log-textarea" maxlength="500" :placeholder="t('system.manufacturingLogContentPlaceholder')"
            placeholder-class="log-placeholder" :cursor-spacing="120" :show-confirm-bar="false" />
        </view>
      </view>
    </view>

    <view class="assist-row">
      <view class="ai-summary" @tap="handleAiSummary">
        <text>{{ t('system.manufacturingLogAiSummary') }}</text>
        <uni-icons type="gear" size="13" color="#3f4254"></uni-icons>
      </view>
      <text class="word-count">{{ form.log.length }}/500</text>
    </view>

    <view class="bottom-actions">
      <button class="action-btn cancel-btn" hover-class="btn-hover" @tap="handleCancel">{{ t('common.cancel') }}</button>
      <button class="action-btn confirm-btn" hover-class="confirm-hover" :class="{ disabled: submitting }"
        :loading="submitting" :disabled="submitting" @tap="handleSubmit">
        {{ t('common.confirm') }}
      </button>
    </view>

    <custom-selector-popup v-model:show="showAreaPicker" :title="t('system.manufacturingLogSelectPath')">
      <template #prefix>
        <view class="selector-breadcrumb">
          <text class="selector-crumb" :class="{ active: pickerPath.length === 0 }" @tap="resetPicker">
            {{ t('common.all') }}
          </text>
          <text v-for="(node, index) in pickerPath" :key="node.id" class="selector-crumb" @tap="backToLevel(index)">
            / {{ node.name }}
          </text>
        </view>
      </template>

      <view v-if="treeLoading" class="selector-empty">{{ t('system.manufacturingLogPathLoading') }}</view>
      <view v-else-if="!currentPickerNodes.length" class="selector-empty">{{ t('system.manufacturingLogPathEmpty') }}</view>
      <view v-for="node in currentPickerNodes" :key="node.id" class="selector-row" @tap="selectPickerNode(node)">
        <view class="selector-row-main">
          <text class="selector-row-title">{{ node.name }}</text>
          <text v-if="node.children && node.children.length" class="selector-row-tip">{{ t('system.manufacturingLogPathDeeper') }}</text>
          <text v-else class="selector-row-tip">{{ t('system.manufacturingLogPathChoose') }}</text>
        </view>
        <uni-icons :type="node.children && node.children.length ? 'right' : 'checkbox-filled'" size="18"
          :color="node.children && node.children.length ? '#98a2b3' : '#1778FD'"></uni-icons>
      </view>
    </custom-selector-popup>
  </view>
</template>

<script setup>
// Mose 开发
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user.js';

const { t } = useI18n();
// 存储与上下文常量
const userStore = userInfoStore();
const EDIT_RECORD_KEY = 'manufacturingLogEditRecord';

// 表单数据模型
const form = reactive({
  log: '',
});

// 页面状态
const submitting = ref(false);
const pageMode = ref('create');
const editRecordId = ref('');
const editRecord = ref(null);
const areaNode = ref(null);
const selectedPath = ref([]);
const orgId = ref('');
const shiftTree = ref(null);
const showAreaPicker = ref(false);
const treeLoading = ref(false);
const pickerPath = ref([]);

// 默认生产记事类型
const SHIFT_RECORD_TYPE = {
  id: '1205442033448144897',
  createdBy: 'd17a1c61-c54c-4db4-bbb2-06e28520a447',
  createdDate: 1765329377000,
  lastModifiedBy: 'd17a1c61-c54c-4db4-bbb2-06e28520a447',
  lastModifiedDate: 1765329377000,
  orgId: '604034056782368769',
  shiftRecordSetId: '1205442033209069568',
  name: '记事',
};

// 派生状态
const isEditMode = computed(() => pageMode.value === 'edit');
const pageTitle = computed(() => (isEditMode.value ? t('system.manufacturingLogEditTitle') : t('system.manufacturingLogCreateTitle')));

const pathLabel = computed(() => {
  if (selectedPath.value.length) return selectedPath.value.join(' › ');
  return areaNode.value?.name || t('system.manufacturingLogChoosePath');
});

const currentPickerNodes = computed(() => {
  if (!shiftTree.value) return [];
  if (!pickerPath.value.length) return shiftTree.value.children || [];
  const last = pickerPath.value[pickerPath.value.length - 1];
  return (last && last.children) || [];
});

// 工具函数
const parseJsonOption = value => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch (rawError) {
    try {
      return JSON.parse(decodeURIComponent(value));
    } catch (decodeError) {
      console.error('[生产记事] 解析页面参数失败:', decodeError);
      return null;
    }
  }
};

const pickFirst = (source, keys) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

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

const resolvePayloadInsertMan = () => {
  if (isEditMode.value && editRecord.value?.insertMan) {
    return JSON.parse(JSON.stringify(editRecord.value.insertMan));
  }
  return resolveInsertMan();
};

const buildAreaDTO = () => {
  if (!areaNode.value) return null;
  return JSON.parse(JSON.stringify(areaNode.value));
};

const normalizeTree = node => {
  if (!node) return null;
  return {
    id: node.id,
    name: node.name,
    type: node.type || node.data?.type || 'AREA',
    data: node.data || {},
    root: Boolean(node.root),
    children: Array.isArray(node.children) ? node.children.map(normalizeTree).filter(Boolean) : [],
  };
};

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

// 业务函数
const loadShiftTree = async () => {
  if (!orgId.value) return;
  treeLoading.value = true;
  try {
    const res = await uni.$API.shiftHandover.getShiftTree(orgId.value);
    if (res?.status === 'success' && res.data) {
      shiftTree.value = normalizeTree(res.data);
      const currentPath = findNodePath(shiftTree.value, areaNode.value?.id);
      if (currentPath.length) {
        pickerPath.value = currentPath.slice(0, Math.max(currentPath.length - 1, 0));
      }
    } else {
      shiftTree.value = null;
      uni.showToast({ title: t('system.manufacturingLogLoadPathFail'), icon: 'none' });
    }
  } catch (error) {
    console.error('[生产记事] 加载工艺段失败:', error);
    shiftTree.value = null;
    uni.showToast({ title: t('system.manufacturingLogLoadPathFail'), icon: 'none' });
  } finally {
    treeLoading.value = false;
  }
};

const openAreaSelector = async () => {
  if (!orgId.value) {
    uni.showToast({ title: t('system.manufacturingLogNoOrg'), icon: 'none' });
    return;
  }
  showAreaPicker.value = true;
  if (!shiftTree.value && !treeLoading.value) {
    await loadShiftTree();
  }
};

const resetPicker = () => {
  pickerPath.value = [];
};

const backToLevel = index => {
  pickerPath.value = pickerPath.value.slice(0, index + 1);
};

const selectPickerNode = node => {
  const nextPath = [...pickerPath.value, node];
  if (node.children && node.children.length) {
    pickerPath.value = nextPath;
    return;
  }

  areaNode.value = node;
  selectedPath.value = nextPath.map(item => item.name);
  pickerPath.value = nextPath.slice(0, Math.max(nextPath.length - 1, 0));
  showAreaPicker.value = false;
};

const handleCancel = () => {
  uni.navigateBack();
};

const handleAiSummary = () => {
  uni.showToast({ title: t('system.manufacturingLogAiPending'), icon: 'none' });
};

const validateForm = () => {
  if (!orgId.value) {
    uni.showToast({ title: t('system.manufacturingLogNoOrg'), icon: 'none' });
    return false;
  }
  if (!buildAreaDTO()) {
    uni.showToast({ title: t('system.manufacturingLogNoArea'), icon: 'none' });
    return false;
  }
  if (!resolvePayloadInsertMan()) {
    uni.showToast({ title: t('system.manufacturingLogNoUser'), icon: 'none' });
    return false;
  }
  if (!form.log.trim()) {
    uni.showToast({ title: t('system.manufacturingLogContentRequired'), icon: 'none' });
    return false;
  }
  return true;
};

const hydrateEditRecord = record => {
  if (!record) return;
  editRecord.value = record;
  editRecordId.value = record.id || editRecordId.value;
  form.log = pickFirst(record, ['log', 'remark', 'shiftRemark', 'content', 'description']) || '';
  areaNode.value = record.areaDTO || record.area || areaNode.value;
};

const buildPayload = () => {
  const areaDTO = buildAreaDTO();
  return {
    ...(isEditMode.value && editRecord.value ? JSON.parse(JSON.stringify(editRecord.value)) : {}),
    id: isEditMode.value ? editRecordId.value || editRecord.value?.id || null : null,
    insertMan: resolvePayloadInsertMan(),
    orgId: orgId.value,
    areaDTO,
    insertTime: isEditMode.value ? editRecord.value?.insertTime || Date.now() : Date.now(),
    shiftRecordTypeDTO: isEditMode.value && editRecord.value?.shiftRecordTypeDTO
      ? JSON.parse(JSON.stringify(editRecord.value.shiftRecordTypeDTO))
      : {
        ...SHIFT_RECORD_TYPE,
        orgId: orgId.value,
      },
    logType: '1',
    log: form.log.trim(),
    dwhStatDurationDTO: null,
    exceptionPositionEqtDTO: null,
    exceptionPositionAreaDTO: null,
    exceptionDesc: null,
    exceptionHandleMethod: null,
    exceptionFaultId: null,
    exceptionFaultCode: null,
    exceptionCauseStop: null,
    exceptionSceneHandled: null,
    status: null,
    stopEqtDTO: null,
  };
};

const handleSubmit = async () => {
  if (submitting.value || !validateForm()) return;

  const payload = buildPayload();

  submitting.value = true;
  uni.showLoading({ title: t('common.submitting'), mask: true });
  try {
    if (isEditMode.value) {
      await uni.$API.shiftHandover.updateManufacturingLog(payload.id, payload);
    } else {
      await uni.$API.shiftHandover.createManufacturingLog(payload);
    }
    uni.setStorageSync('manufacturingLogCreated', true);
    uni.hideLoading();
    uni.showToast({ title: t('common.submitSuccess'), icon: 'success' });
    setTimeout(() => {
      uni.navigateBack();
    }, 500);
  } catch (error) {
    console.error('[生产记事] 提交失败:', error);
    uni.hideLoading();
    uni.showToast({ title: error?.message || t('common.submitFail'), icon: 'none' });
  } finally {
    submitting.value = false;
  }
};

// 生命周期
onLoad(async options => {
  orgId.value = options?.orgId || '';
  pageMode.value = options?.mode === 'edit' ? 'edit' : 'create';
  editRecordId.value = options?.id || '';
  areaNode.value = parseJsonOption(options?.area);
  const path = parseJsonOption(options?.path);
  selectedPath.value = Array.isArray(path) ? path : [];
  if (isEditMode.value) {
    const editPayload = uni.getStorageSync(EDIT_RECORD_KEY);
    const parsedPayload = typeof editPayload === 'string' ? parseJsonOption(editPayload) : editPayload;
    const record = parsedPayload?.record || parsedPayload;
    hydrateEditRecord(record);
    const editPath = parsedPayload?.path;
    if (Array.isArray(editPath) && editPath.length) selectedPath.value = editPath;
  }
  await loadShiftTree();
});
</script>

<style lang="scss" scoped>
@import "@/style/form-layout.scss";

.manufacturing-log-page {
  position: relative;
  min-height: 100vh;
  padding-bottom: calc(96px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #f5f5f5;
  color: #222222;
  font-family: "PingFang SC", sans-serif;
}

.page-body {
  margin-top: 12px;
  box-sizing: border-box;
}

.form-panel {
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

.path-value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.log-section {
  padding: 15px 0 0;
  box-sizing: border-box;
}

.log-title {
  display: block;
  color: #666666;
  font-size: 15px;
  line-height: 22px;
}

.log-textarea {
  width: 100%;
  min-height: 280px;
  margin-top: 12px;
  color: #333333;
  font-size: 15px;
  line-height: 22px;
  box-sizing: border-box;
}

:deep(.log-placeholder) {
  color: #999999;
  font-size: 15px;
}

.assist-row {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: calc(96px + env(safe-area-inset-bottom));
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
}

.ai-summary {
  display: flex;
  align-items: center;
  gap: 6rpx;
  height: 62rpx;
  padding: 0 22rpx;
  border-radius: 999rpx;
  background: #f0f1ff;
  color: #3f4254;
  font-size: 22rpx;
  line-height: 32rpx;
  pointer-events: auto;
}

.word-count {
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

.selector-breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 24rpx;
  color: #667085;
  font-size: 24rpx;
}

.selector-crumb.active {
  color: #1778fd;
}

.selector-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 180rpx;
  color: #98a2b3;
  font-size: 26rpx;
}

.selector-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  min-height: 100rpx;
  padding: 0 8rpx;
  border-bottom: 1rpx solid #eef1f5;
}

.selector-row-main {
  min-width: 0;
}

.selector-row-title {
  display: block;
  color: #202631;
  font-size: 30rpx;
  line-height: 40rpx;
}

.selector-row-tip {
  display: block;
  margin-top: 8rpx;
  color: #98a2b3;
  font-size: 24rpx;
  line-height: 32rpx;
}
</style>
