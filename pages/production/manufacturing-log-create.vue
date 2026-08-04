<template>
  <view class="manufacturing-log-page">
    <custom-nav-bar :title="pageTitle" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <view class="page-body">
      <view class="form-panel">
        <view class="form-row selectable" @tap="openAreaSelector">
          <text class="form-label">{{ t('system.manufacturingLogFieldPath') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !selectedScopeText }">{{ selectedScopeText || t('system.manufacturingLogChoosePath') }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="showTimePicker = true">
          <text class="form-label">{{ t('system.manufacturingLogFieldTime') }}</text>
          <view class="form-value-wrap">
            <text class="form-value">{{ manufacturingLogTimeText }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openTypeSelector">
          <text class="form-label">{{ t('system.manufacturingLogFieldType') }}</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !shiftRecordTypeDTO?.name }">{{ shiftRecordTypeDTO?.name || t('system.manufacturingLogPickType') }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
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

    <custom-scope-picker
      v-model:show="showAreaPicker"
      :title="t('common.selectProductionScope')"
      :options="scopeOptions"
      :selected-id="areaNode?.id"
      :loading="treeLoading"
      :error-text="treeErrorText"
      :empty-text="t('system.manufacturingLogPathEmpty')"
      search-mode="always"
      @retry="loadShiftTree"
      @confirm="selectScope"
    />

    <app-date-time-picker
      v-model:show="showTimePicker"
      v-model="form.insertTime"
      mode="datetime"
      precision="second"
      value-type="timestamp"
      format="YYYY-MM-DD HH:mm:ss"
    />
  </view>
  <custom-global-modal />
</template>

<script setup>

// Mose 开发
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { AppDateTimePicker, formatDateValue } from '@/components/common/date-picker';
import { userInfoStore } from '@/stores/user.js';
import { normalizeProductionScopeOptions } from './utils/production-scope-selector.js';
const { t } = useI18n();

// 存储与上下文常量
const userStore = userInfoStore();
const EDIT_RECORD_KEY = 'manufacturingLogEditRecord';

// 表单数据模型
const form = reactive({
  log: '',
  insertTime: Date.now(),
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
const treeErrorText = ref('');
const showTimePicker = ref(false);


// 动态获取的生产记事类型数据
const recordTypes = ref([]);
const shiftRecordTypeDTO = ref(null);

// 派生状态
const isEditMode = computed(() => pageMode.value === 'edit');
const pageTitle = computed(() => (isEditMode.value ? t('system.manufacturingLogEditTitle') : t('system.manufacturingLogCreateTitle')));

const pathLabel = computed(() => {
  if (selectedPath.value.length) return selectedPath.value.join(' › ');
  return areaNode.value?.name || t('system.manufacturingLogChoosePath');
});

const selectedScopeText = computed(() =>
  selectedPath.value.length ? pathLabel.value : areaNode.value?.name || ''
);
const scopeOptions = computed(() => normalizeProductionScopeOptions(shiftTree.value));
const manufacturingLogTimeText = computed(() =>
  formatDateValue(form.insertTime, 'YYYY-MM-DD HH:mm:ss')
);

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

const findFirstLeafPath = node => {
  if (!node) return [];
  if (!node.children?.length) return [node];
  for (const child of node.children) {
    const childPath = findFirstLeafPath(child);
    if (childPath.length) return [node, ...childPath];
  }
  return [];
};

// 业务函数
const loadShiftTree = async () => {
  if (!orgId.value) return;
  treeLoading.value = true;
  treeErrorText.value = '';
  try {
    const res = await uni.$API.shiftHandover.getShiftTree(orgId.value);
    if (res?.status === 'success' && res.data) {
      shiftTree.value = normalizeTree(res.data);
      const currentPath = findNodePath(shiftTree.value, areaNode.value?.id);
      if (currentPath.length) {
        if (!selectedPath.value.length) selectedPath.value = currentPath.map(item => item.name);
      } else if (!areaNode.value) {
        const defaultPath = findFirstLeafPath(shiftTree.value).slice(1);
        const defaultLeaf = defaultPath[defaultPath.length - 1];
        if (defaultLeaf) {
          areaNode.value = defaultLeaf;
          selectedPath.value = defaultPath.map(item => item.name);
        }
      }
    } else {
      shiftTree.value = null;
      treeErrorText.value = t('system.manufacturingLogLoadPathFail');
      showNoticeModal({ title: t('system.manufacturingLogLoadPathFail'), icon: 'none' });
    }
  } catch (error) {
    console.error('[生产记事] 加载工艺段失败:', error);
    shiftTree.value = null;
    treeErrorText.value = t('system.manufacturingLogLoadPathFail');
    showNoticeModal({ title: t('system.manufacturingLogLoadPathFail'), icon: 'none' });
  } finally {
    treeLoading.value = false;
  }
};

const openAreaSelector = async () => {
  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  showAreaPicker.value = true;
  if (!shiftTree.value && !treeLoading.value) {
    await loadShiftTree();
  }
};

const selectScope = ({ node, path }) => {
  areaNode.value = node.raw || node;
  selectedPath.value = path.map(item => item.name);
  shiftRecordTypeDTO.value = null;
  fetchRecordTypes();
};

const handleCancel = () => {
  uni.navigateBack();
};

const fetchRecordTypes = async () => {
  if (!areaNode.value?.id) return;
  try {
    const res = await uni.$API.shiftHandover.getShiftRecordTypes(areaNode.value.id);
    if (res?.status === 'success' && Array.isArray(res.data) && res.data.length) {
      recordTypes.value = res.data;
      if (!shiftRecordTypeDTO.value?.name) {
        shiftRecordTypeDTO.value = res.data[0];
      }
    }
  } catch (error) {
    console.error('[生产记事] 获取记录类型失败:', error);
  }
};

const openTypeSelector = () => {
  if (!recordTypes.value.length) {
    showNoticeModal({ title: t('system.manufacturingLogNoTypes'), icon: 'none' });
    return;
  }
  const itemList = recordTypes.value.map(item => item.name);
  uni.showActionSheet({
    itemList,
    success: res => {
      const selected = recordTypes.value[res.tapIndex];
      if (selected) {
        shiftRecordTypeDTO.value = selected;
      }
    },
  });
};

const handleAiSummary = () => {
  showNoticeModal({ title: t('system.manufacturingLogAiPending'), icon: 'none' });
};

const validateForm = () => {
  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return false;
  }
  if (!buildAreaDTO()) {
    showNoticeModal({ title: t('system.manufacturingLogNoArea'), icon: 'none' });
    return false;
  }
  if (!resolvePayloadInsertMan()) {
    showNoticeModal({ title: t('system.manufacturingLogNoUser'), icon: 'none' });
    return false;
  }
  if (!form.log.trim()) {
    showNoticeModal({ title: t('system.manufacturingLogContentRequired'), icon: 'none' });
    return false;
  }
  return true;
};

const hydrateEditRecord = record => {
  if (!record) return;
  editRecord.value = record;
  editRecordId.value = record.id || editRecordId.value;
  form.log = pickFirst(record, ['log', 'remark', 'shiftRemark', 'content', 'description']) || '';
  form.insertTime = pickFirst(record, [
    'shiftTime',
    'handoverTime',
    'createTime',
    'insertTime',
    'updateTime',
    'createdDate',
  ]) || Date.now();
  areaNode.value = record.areaDTO || record.area || areaNode.value;
  if (record.shiftRecordTypeDTO) {
    shiftRecordTypeDTO.value = JSON.parse(JSON.stringify(record.shiftRecordTypeDTO));
  }
};

const buildPayload = () => {
  const areaDTO = buildAreaDTO();
  return {
    ...(isEditMode.value && editRecord.value ? JSON.parse(JSON.stringify(editRecord.value)) : {}),
    id: isEditMode.value ? editRecordId.value || editRecord.value?.id || null : null,
    insertMan: resolvePayloadInsertMan(),
    orgId: orgId.value,
    areaDTO,
    insertTime: form.insertTime,
    shiftRecordTypeDTO: isEditMode.value && editRecord.value?.shiftRecordTypeDTO
      ? JSON.parse(JSON.stringify(editRecord.value.shiftRecordTypeDTO))
      : (shiftRecordTypeDTO.value || {}),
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
    showNoticeModal({ title: t('common.submitSuccess'), icon: 'success' });
    setTimeout(() => {
      uni.navigateBack();
    }, 500);
  } catch (error) {
    console.error('[生产记事] 提交失败:', error);
    uni.hideLoading();
    showNoticeModal({ title: error?.message || t('common.submitFail'), icon: 'none' });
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
  if (areaNode.value?.id) {
    await fetchRecordTypes();
  }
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

.form-value.placeholder {
  color: #b8b8b8;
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

</style>
