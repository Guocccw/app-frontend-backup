<template>
  <view class="abnormal-page">
    <custom-nav-bar :title="pageTitle" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="page-scroll">
      <view class="form-panel">
        <view v-if="!isEditMode" class="mode-row">
          <view class="mode-option" :class="{ active: form.reportMode === 'new' }" @tap="changeMode('new')">
            <text>上报新隐患</text>
          </view>
          <view class="mode-option" :class="{ active: form.reportMode === 'existing' }" @tap="changeMode('existing')">
            <text>关联已有隐患</text>
          </view>
        </view>

        <view v-if="isEditMode || form.reportMode === 'existing'" class="form-row selectable" @tap="openSelector('hazard')">
          <text class="form-label">隐患单号</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !selectedHazard }">{{ hazardLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openSelector('area')">
          <text class="form-label">异常区域</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !areaNode }">{{ areaLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openSelector('equipment')">
          <text class="form-label">异常设备</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !equipmentNode }">{{ equipmentLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row">
          <text class="form-label">现场是否处理</text>
          <view class="toggle-group">
            <view class="toggle-option" :class="{ active: form.sceneHandled }" @tap="form.sceneHandled = true">是</view>
            <view class="toggle-option" :class="{ active: !form.sceneHandled }" @tap="form.sceneHandled = false">否</view>
          </view>
        </view>

        <view class="form-row">
          <text class="form-label">是否停机</text>
          <view class="toggle-group">
            <view class="toggle-option" :class="{ active: form.causeStop }" @tap="form.causeStop = true">已停机</view>
            <view class="toggle-option" :class="{ active: !form.causeStop }" @tap="form.causeStop = false">未停机</view>
          </view>
        </view>

        <view v-if="form.causeStop" class="form-row selectable" @tap="openSelector('stopTime')">
          <text class="form-label">停机时刻点</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !stopDurationRecord }">{{ stopTimeLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view v-if="form.causeStop" class="form-row selectable" @tap="openSelector('stopReason')">
          <text class="form-label">停机原因</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !stopReason }">{{ stopReasonLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="desc-section">
          <text class="desc-title">异常描述/停机说明</text>
          <view class="desc-input-wrap">
            <textarea v-model="form.exceptionDesc" class="desc-textarea" maxlength="500" placeholder="请输入异常描述或停机说明"
              placeholder-class="desc-placeholder" :cursor-spacing="120" :show-confirm-bar="false" />
            <text class="word-count">{{ form.exceptionDesc.length }}/500</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="bottom-actions">
      <button class="action-btn cancel-btn" hover-class="btn-hover" @tap="handleCancel">取消</button>
      <button class="action-btn confirm-btn" hover-class="confirm-hover" :class="{ disabled: submitting }"
        :loading="submitting" :disabled="submitting" @tap="handleSubmit">
        确定
      </button>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { userInfoStore } from '@/stores/user.js';

const userStore = userInfoStore();
const SELECTION_KEY = 'abnormalReportSelection';
const EDIT_RECORD_KEY = 'abnormalReportEditRecord';

const form = reactive({
  reportMode: 'new',
  sceneHandled: false,
  causeStop: false,
  exceptionDesc: '',
});

const orgId = ref('');
const pageMode = ref('create');
const editRecordId = ref('');
const editRecord = ref(null);
const areaNode = ref(null);
const selectedPath = ref([]);
const equipmentNode = ref(null);
const selectedHazard = ref(null);
const stopReason = ref(null);
const stopDurationRecord = ref(null);
const submitting = ref(false);
const consumedSelectionTime = ref(0);

const isEditMode = computed(() => pageMode.value === 'edit');
const pageTitle = computed(() => (isEditMode.value ? '编辑异常填报' : '异常填报'));

const areaLabel = computed(() => {
  if (selectedPath.value.length) return selectedPath.value.join(' › ');
  return areaNode.value?.name || '请选择异常区域';
});

const equipmentLabel = computed(() => {
  if (!equipmentNode.value) return '请选择异常设备';
  return `${equipmentNode.value.code ? `【${equipmentNode.value.code}】` : ''}${equipmentNode.value.name || ''}`;
});

const hazardLabel = computed(() => {
  if (!selectedHazard.value) return '请选择隐患单号';
  return selectedHazard.value.exceptionFaultCode || selectedHazard.value.code || selectedHazard.value.id;
});

const stopReasonLabel = computed(() => {
  if (!stopReason.value) return '请选择停机原因';
  return stopReason.value.stopRemark || stopReason.value.name || stopReason.value.stopReasonType;
});

const stopTimeLabel = computed(() => {
  if (!stopDurationRecord.value) return '请选择停机时刻点';
  return `${formatDateTime(stopDurationRecord.value.start)}${stopDurationRecord.value.duration ? ` · ${formatDuration(stopDurationRecord.value.duration)}` : ''}`;
});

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

const normalizeAreaDTO = node => {
  if (!node) return null;
  return JSON.parse(JSON.stringify(node));
};

const normalizeEquipmentDTO = item => {
  if (!item) return null;
  return JSON.parse(JSON.stringify(item));
};

const normalizeStopDurationDTO = item => {
  if (!item) return null;
  return JSON.parse(JSON.stringify(item));
};

const formatDateTime = value => {
  if (!value && value !== 0) return '未填写';
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return String(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
};

const formatDuration = value => {
  if (value === null || value === undefined || value === '') return '未填写';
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

const changeMode = mode => {
  if (isEditMode.value) return;
  form.reportMode = mode;
  if (mode === 'new') selectedHazard.value = null;
};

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

const openSelector = type => {
  if (!orgId.value) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return;
  }
  if ((type === 'equipment' || type === 'hazard') && !areaNode.value) {
    uni.showToast({ title: '请先选择异常区域', icon: 'none' });
    return;
  }
  if (type === 'stopTime' && !equipmentNode.value) {
    uni.showToast({ title: '请先选择异常设备', icon: 'none' });
    return;
  }
  uni.navigateTo({ url: buildSelectorUrl(type) });
};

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
  if (payload.type === 'hazard') selectedHazard.value = payload.item || null;
  if (payload.type === 'stopReason') stopReason.value = payload.item || null;
  if (payload.type === 'stopTime') stopDurationRecord.value = payload.item || null;
};

const validateForm = () => {
  if (!orgId.value) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return false;
  }
  if (form.reportMode === 'existing' && !selectedHazard.value) {
    uni.showToast({ title: '请选择隐患单号', icon: 'none' });
    return false;
  }
  if (!areaNode.value) {
    uni.showToast({ title: '请选择异常区域', icon: 'none' });
    return false;
  }
  if (!equipmentNode.value) {
    uni.showToast({ title: '请选择异常设备', icon: 'none' });
    return false;
  }
  if (form.causeStop && !stopDurationRecord.value) {
    uni.showToast({ title: '请选择停机时刻点', icon: 'none' });
    return false;
  }
  if (form.causeStop && !stopReason.value) {
    uni.showToast({ title: '请选择停机原因', icon: 'none' });
    return false;
  }
  if (!form.exceptionDesc.trim()) {
    uni.showToast({ title: '请输入异常描述/停机说明', icon: 'none' });
    return false;
  }
  if (!resolveInsertMan()) {
    uni.showToast({ title: '未获取到用户信息', icon: 'none' });
    return false;
  }
  return true;
};

const pickObject = (source, keys) => {
  for (const key of keys) {
    const value = pickFirst(source, [key]);
    if (value && typeof value === 'object') return value;
  }
  return null;
};

const parseBoolean = value => {
  if (typeof value === 'boolean') return value;
  if (value === 1 || value === '1' || value === 'true' || value === 'YES' || value === 'Y') return true;
  return false;
};

const getRecordDescription = record => {
  return pickFirst(record, ['exceptionDesc', 'log', 'abnormalDesc', 'description', 'content', 'remark']);
};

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
    insertMan: resolveInsertMan(),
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

const handleCancel = () => {
  uni.navigateBack();
};

const handleSubmit = async () => {
  if (submitting.value || !validateForm()) return;

  submitting.value = true;
  uni.showLoading({ title: '提交中', mask: true });
  try {
    await uni.$API.shiftHandover.saveExceptionLog(buildPayload());
    uni.setStorageSync('manufacturingLogCreated', true);
    uni.hideLoading();
    uni.showToast({ title: '提交成功', icon: 'success' });
    setTimeout(() => {
      uni.navigateBack();
    }, 500);
  } catch (error) {
    console.error('[异常填报] 提交失败:', error);
    uni.hideLoading();
    uni.showToast({ title: error?.message || '提交失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
};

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

onShow(() => {
  const selection = uni.getStorageSync(SELECTION_KEY);
  if (selection) handleSelection(typeof selection === 'string' ? parseJsonOption(selection) : selection);
});
</script>

<style lang="scss" scoped>
.abnormal-page {
  position: relative;
  min-height: 100vh;
  padding-bottom: calc(126rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #f6f7f9;
  color: #222222;
  font-family: "PingFang SC", sans-serif;
}

.page-scroll {
  height: calc(100vh - 126rpx - env(safe-area-inset-bottom));
}

.form-panel {
  margin: 20rpx 24rpx 0;
  background: #ffffff;
  border-radius: 18rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 18rpx rgba(16, 24, 40, 0.04);
}

.mode-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16rpx;
  padding: 24rpx 28rpx;
  border-bottom: 1rpx solid #eeeeee;
}

.mode-option {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 72rpx;
  border: 1rpx solid #d7dce5;
  border-radius: 6rpx;
  color: #3d4757;
  font-size: 28rpx;
  background: #ffffff;
}

.mode-option.active {
  border-color: #1778fd;
  background: #eef6ff;
  color: #1778fd;
  font-weight: 600;
}

.form-row {
  display: flex;
  align-items: center;
  min-height: 106rpx;
  margin-left: 28rpx;
  padding-right: 28rpx;
  border-bottom: 1rpx solid #eeeeee;
  box-sizing: border-box;
}

.form-row.selectable:active {
  opacity: 0.78;
}

.form-label {
  flex: 0 0 214rpx;
  color: #666666;
  font-size: 28rpx;
  line-height: 44rpx;
}

.form-value-wrap {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 0;
  flex: 1;
  gap: 10rpx;
}

.form-value {
  min-width: 0;
  color: #333333;
  font-size: 28rpx;
  line-height: 44rpx;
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
  gap: 12rpx;
}

.toggle-option {
  min-width: 112rpx;
  height: 58rpx;
  padding: 0 18rpx;
  border: 1rpx solid #d7dce5;
  border-radius: 6rpx;
  color: #667085;
  font-size: 26rpx;
  line-height: 58rpx;
  text-align: center;
  box-sizing: border-box;
}

.toggle-option.active {
  border-color: #1778fd;
  background: #eef6ff;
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
  padding: 30rpx 28rpx 28rpx;
  box-sizing: border-box;
}

.desc-title {
  display: block;
  color: #666666;
  font-size: 28rpx;
  line-height: 44rpx;
}

.desc-input-wrap {
  position: relative;
  margin-top: 14rpx;
  padding-bottom: 48rpx;
  box-sizing: border-box;
}

.desc-textarea {
  width: 100%;
  min-height: 430rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 44rpx;
  box-sizing: border-box;
}

:deep(.desc-placeholder) {
  color: #b8b8b8;
  font-size: 26rpx;
}

.word-count {
  position: absolute;
  right: 0;
  bottom: 0;
  color: #999999;
  font-size: 26rpx;
  line-height: 40rpx;
}

.bottom-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 28rpx;
  padding: 28rpx 24rpx calc(28rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #f7f7f7;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  margin: 0;
  border-radius: 6rpx;
  font-size: 30rpx;
  line-height: 88rpx;
}

.action-btn::after {
  border: none;
}

.cancel-btn {
  border: 1rpx solid #dddddd;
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
