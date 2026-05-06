<template>
  <view class="manufacturing-log-page">
    <custom-nav-bar title="生产记事" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <view class="page-body">
      <view class="form-panel">
        <view class="form-row selectable" @tap="openAreaSelector">
          <text class="form-label">工艺段</text>
          <view class="form-value-wrap">
            <text class="form-value path-value">{{ pathLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row">
          <text class="form-label">生产记事类型</text>
          <view class="form-value-wrap">
            <text class="form-value">生产记事</text>
          </view>
        </view>

        <view class="log-section">
          <text class="log-title">生产操作记录</text>
          <textarea v-model="form.log" class="log-textarea" maxlength="500" placeholder="请输入生产操作记录"
            placeholder-class="log-placeholder" :cursor-spacing="120" :show-confirm-bar="false" />
        </view>
      </view>
    </view>

    <view class="assist-row">
      <view class="ai-summary" @tap="handleAiSummary">
        <text>AI智能总结</text>
        <uni-icons type="gear" size="13" color="#3f4254"></uni-icons>
      </view>
      <text class="word-count">{{ form.log.length }}/500</text>
    </view>

    <view class="bottom-actions">
      <button class="action-btn cancel-btn" hover-class="btn-hover" @tap="handleCancel">取消</button>
      <button class="action-btn confirm-btn" hover-class="confirm-hover" :class="{ disabled: submitting }"
        :loading="submitting" :disabled="submitting" @tap="handleSubmit">
        确定
      </button>
    </view>

    <view v-if="showAreaPicker" class="selector-mask" @tap="closeAreaSelector">
      <view class="selector-panel" @tap.stop>
        <view class="selector-head">
          <text class="selector-title">选择工艺段</text>
          <uni-icons type="closeempty" size="22" color="#667085" @tap="closeAreaSelector"></uni-icons>
        </view>

        <view class="selector-breadcrumb">
          <text class="selector-crumb" :class="{ active: pickerPath.length === 0 }" @tap="resetPicker">
            全部
          </text>
          <text v-for="(node, index) in pickerPath" :key="node.id" class="selector-crumb" @tap="backToLevel(index)">
            / {{ node.name }}
          </text>
        </view>

        <scroll-view scroll-y class="selector-list">
          <view v-if="treeLoading" class="selector-empty">加载工艺段中...</view>
          <view v-else-if="!currentPickerNodes.length" class="selector-empty">暂无可选工艺段</view>
          <view v-for="node in currentPickerNodes" :key="node.id" class="selector-row" @tap="selectPickerNode(node)">
            <view class="selector-row-main">
              <text class="selector-row-title">{{ node.name }}</text>
              <text v-if="node.children && node.children.length" class="selector-row-tip">继续选择下一级</text>
              <text v-else class="selector-row-tip">点击选为工艺段</text>
            </view>
            <uni-icons :type="node.children && node.children.length ? 'right' : 'checkbox-filled'" size="18"
              :color="node.children && node.children.length ? '#98a2b3' : '#1778FD'"></uni-icons>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { userInfoStore } from '@/stores/user.js';

const userStore = userInfoStore();

const form = reactive({
  log: '',
});
const submitting = ref(false);
const areaNode = ref(null);
const selectedPath = ref([]);
const orgId = ref('');
const shiftTree = ref(null);
const showAreaPicker = ref(false);
const treeLoading = ref(false);
const pickerPath = ref([]);

const SHIFT_RECORD_TYPE = {
  id: '705787006248046596',
  createdBy: '48e0e0a9-0ed4-4b23-9fa4-03c86c5103d9',
  createdDate: 1646202335000,
  lastModifiedBy: '48e0e0a9-0ed4-4b23-9fa4-03c86c5103d9',
  lastModifiedDate: 1646202335000,
  orgId: '604034056782368769',
  tenantId: null,
  remark: null,
  sequenceTime: null,
  bizVariable: null,
  shiftRecordSetId: '705787006243852292',
  name: '生产记事',
  status: null,
};

const pathLabel = computed(() => {
  if (selectedPath.value.length) return selectedPath.value.join(' › ');
  return areaNode.value?.name || '请选择工艺段';
});

const currentPickerNodes = computed(() => {
  if (!shiftTree.value) return [];
  if (!pickerPath.value.length) return shiftTree.value.children || [];
  const last = pickerPath.value[pickerPath.value.length - 1];
  return (last && last.children) || [];
});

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
  console.log('[生产记事] 解析用户信息:', info);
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

const buildAreaDTO = () => {
  if (!areaNode.value) return null;
  return {
    id: areaNode.value.id,
    name: areaNode.value.name,
    type: areaNode.value.type || 'AREA',
    children: Array.isArray(areaNode.value.children) ? areaNode.value.children : [],
    data: areaNode.value.data || {},
    root: Boolean(areaNode.value.root),
  };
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
      uni.showToast({ title: '加载工艺段失败', icon: 'none' });
    }
  } catch (error) {
    console.error('[生产记事] 加载工艺段失败:', error);
    shiftTree.value = null;
    uni.showToast({ title: '加载工艺段失败', icon: 'none' });
  } finally {
    treeLoading.value = false;
  }
};

const openAreaSelector = async () => {
  if (!orgId.value) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return;
  }
  showAreaPicker.value = true;
  if (!shiftTree.value && !treeLoading.value) {
    await loadShiftTree();
  }
};

const closeAreaSelector = () => {
  showAreaPicker.value = false;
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
  uni.showToast({ title: 'AI智能总结待接入', icon: 'none' });
};

const validateForm = () => {
  if (!orgId.value) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return false;
  }
  if (!buildAreaDTO()) {
    uni.showToast({ title: '未获取到工艺段信息', icon: 'none' });
    return false;
  }
  if (!resolveInsertMan()) {
    uni.showToast({ title: '未获取到用户信息', icon: 'none' });
    return false;
  }
  if (!form.log.trim()) {
    uni.showToast({ title: '请输入生产操作记录', icon: 'none' });
    return false;
  }
  return true;
};

const handleSubmit = async () => {
  if (submitting.value || !validateForm()) return;

  const areaDTO = buildAreaDTO();
  const insertMan = resolveInsertMan();
  const payload = {
    id: null,
    insertMan,
    orgId: orgId.value,
    areaDTO,
    insertTime: Date.now(),
    shiftRecordTypeDTO: {
      ...SHIFT_RECORD_TYPE,
      orgId: orgId.value,
    },
    logType: '1',
    log: form.log.trim(),
  };

  submitting.value = true;
  uni.showLoading({ title: '提交中', mask: true });
  try {
    await uni.$API.shiftHandover.createManufacturingLog(payload);
    uni.setStorageSync('manufacturingLogCreated', true);
    uni.hideLoading();
    uni.showToast({ title: '提交成功', icon: 'success' });
    setTimeout(() => {
      uni.navigateBack();
    }, 500);
  } catch (error) {
    console.error('[生产记事] 提交失败:', error);
    uni.hideLoading();
    uni.showToast({ title: error?.message || '提交失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
};

onLoad(options => {
  orgId.value = options?.orgId || '';
  areaNode.value = parseJsonOption(options?.area);
  const path = parseJsonOption(options?.path);
  selectedPath.value = Array.isArray(path) ? path : [];
  loadShiftTree();
});
</script>

<style lang="scss" scoped>
.manufacturing-log-page {
  position: relative;
  min-height: 100vh;
  padding-bottom: calc(126rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #f6f7f9;
  color: #222222;
  font-family: "PingFang SC", sans-serif;
}

.page-body {
  padding: 20rpx 24rpx 0;
  box-sizing: border-box;
}

.form-panel {
  background: #ffffff;
  border-radius: 18rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 18rpx rgba(16, 24, 40, 0.04);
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

.path-value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.log-section {
  padding: 30rpx 28rpx 0;
  box-sizing: border-box;
}

.log-title {
  display: block;
  color: #666666;
  font-size: 28rpx;
  line-height: 44rpx;
}

.log-textarea {
  width: 100%;
  min-height: 560rpx;
  margin-top: 14rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 44rpx;
  box-sizing: border-box;
}

:deep(.log-placeholder) {
  color: #b8b8b8;
  font-size: 26rpx;
}

.assist-row {
  position: fixed;
  left: 52rpx;
  right: 52rpx;
  bottom: calc(144rpx + env(safe-area-inset-bottom));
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

.selector-mask {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1001;
  display: flex;
  align-items: flex-end;
  background: rgba(16, 24, 40, 0.45);
}

.selector-panel {
  width: 100%;
  max-height: 72vh;
  padding: 28rpx 28rpx calc(28rpx + env(safe-area-inset-bottom));
  border-radius: 24rpx 24rpx 0 0;
  background: #ffffff;
  box-sizing: border-box;
}

.selector-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.selector-title {
  color: #202631;
  font-size: 32rpx;
  font-weight: 600;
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

.selector-list {
  max-height: 52vh;
  margin-top: 18rpx;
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
