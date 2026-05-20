<template>
  <view class="dispatch-page">
    <custom-nav-bar title="待派工保养任务" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="page-scroll">
      <view class="form-panel">
        <view class="form-row selectable" @tap="openEquipmentPanel">
          <text class="form-label required">设备</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !selectedEquipment }">{{ equipmentLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openOptionPanel('specialty')">
          <text class="form-label required">专业</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !selectedSpecialty }">{{ specialtyLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openOptionPanel('team')">
          <text class="form-label">班组</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !selectedTeam }">{{ teamLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openExecutorPanel">
          <text class="form-label">执行计划人</text>
          <view class="form-value-wrap">
            <text class="form-value multi-value" :class="{ placeholder: !selectedExecutors.length }">{{ executorLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row date-row">
          <text class="form-label required">任务计划时间</text>
          <view class="date-controls">
            <picker mode="date" :value="planDate" @change="onPlanDateChange">
              <view class="date-control">{{ planDate }}</view>
            </picker>
            <picker mode="time" :value="planTime" @change="onPlanTimeChange">
              <view class="date-control">{{ planTime }}</view>
            </picker>
          </view>
        </view>

        <view class="desc-section">
          <text class="desc-title">保养说明</text>
          <view class="desc-input-wrap">
            <textarea
              v-model="form.remark"
              class="desc-textarea"
              maxlength="500"
              placeholder="可填写详细保养说明，派工时会自动补充项目说明"
              placeholder-class="desc-placeholder"
              :cursor-spacing="120"
              :show-confirm-bar="false"
            />
            <text class="word-count">{{ form.remark.length }}/500</text>
          </view>
        </view>
      </view>

      <view class="item-panel">
        <view class="panel-header">
          <text class="panel-title">保养项目</text>
          <view class="add-item-btn" @tap="openItemSelector">
            <uni-icons type="plus" size="16" color="#1778FD"></uni-icons>
            <text>选择添加项目</text>
          </view>
        </view>

        <view v-if="!selectedItems.length" class="empty-items">至少选择一条保养项目</view>
        <view v-else class="item-list">
          <view v-for="item in selectedItems" :key="item.localKey" class="maint-item">
            <view class="maint-item__main">
              <text class="maint-item__title">{{ item.part || '未填写部位' }}</text>
              <text class="maint-item__desc">{{ item.description || buildItemDescription(item) }}</text>
              <text class="maint-item__meta">{{ item.typeLabel }} · {{ item.materialLabel }} · {{ item.pointCount || 0 }} 点</text>
            </view>
            <uni-icons type="trash" size="18" color="#d14343" @tap.stop="removeItem(item.localKey)"></uni-icons>
          </view>
        </view>
      </view>

      <view class="safe-bottom"></view>
    </scroll-view>

    <view class="bottom-actions">
      <button class="action-btn cancel-btn" hover-class="btn-hover" @tap="goBack">取消</button>
      <button
        class="action-btn confirm-btn"
        hover-class="confirm-hover"
        :class="{ disabled: submitting }"
        :loading="submitting"
        :disabled="submitting"
        @tap="handleDispatch"
      >
        派工
      </button>
    </view>

    <u-popup :show="showEquipmentPanel" mode="bottom" round="20" @close="showEquipmentPanel = false">
      <view class="popup-panel">
        <view class="popup-header">
          <text class="popup-cancel" @tap="showEquipmentPanel = false">取消</text>
          <text class="popup-title">选择设备</text>
          <text class="popup-action" @tap="scanEquipment">扫码</text>
        </view>
        <view class="popup-search">
          <uni-icons type="search" size="16" color="#98a2b3"></uni-icons>
          <input v-model="equipmentKeyword" class="popup-search-input" placeholder="搜索设备编号或名称" confirm-type="search" @confirm="loadEquipmentList" />
        </view>
        <scroll-view scroll-y class="popup-list">
          <view v-if="equipmentLoading" class="popup-empty">加载中...</view>
          <view v-else-if="!equipmentList.length" class="popup-empty">暂无设备</view>
          <view v-for="item in equipmentList" :key="item.id" class="popup-row" @tap="selectEquipment(item)">
            <view class="popup-row-main">
              <text class="popup-row-title">【{{ item.code || '设备编号' }}】{{ item.name || '设备名称' }}</text>
              <text v-if="item.area?.name || item.equipmentCategory?.name" class="popup-row-sub">{{ item.area?.name || item.equipmentCategory?.name }}</text>
            </view>
            <uni-icons type="checkbox-filled" size="18" color="#1778FD"></uni-icons>
          </view>
        </scroll-view>
      </view>
    </u-popup>

    <u-popup :show="showOptionPanel" mode="bottom" round="20" @close="showOptionPanel = false">
      <view class="popup-panel short">
        <view class="popup-header">
          <text class="popup-cancel" @tap="showOptionPanel = false">取消</text>
          <text class="popup-title">{{ optionPanelTitle }}</text>
          <text class="popup-action"></text>
        </view>
        <scroll-view scroll-y class="popup-list">
          <view v-if="!currentOptions.length" class="popup-empty">暂无可选项</view>
          <view v-for="item in currentOptions" :key="item.id || item.value" class="popup-row" @tap="selectOption(item)">
            <view class="popup-row-main">
              <text class="popup-row-title">{{ item.name || item.label }}</text>
            </view>
            <uni-icons type="checkbox-filled" size="18" color="#1778FD"></uni-icons>
          </view>
        </scroll-view>
      </view>
    </u-popup>

    <u-popup :show="showExecutorPanel" mode="bottom" round="20" @close="showExecutorPanel = false">
      <view class="popup-panel">
        <view class="popup-header">
          <text class="popup-cancel" @tap="resetExecutors">重置</text>
          <text class="popup-title">执行计划人</text>
          <text class="popup-action" @tap="confirmExecutors">确认</text>
        </view>
        <view class="popup-search">
          <uni-icons type="search" size="16" color="#98a2b3"></uni-icons>
          <input v-model="executorKeyword" class="popup-search-input" placeholder="搜索人员姓名" confirm-type="search" />
        </view>
        <scroll-view scroll-y class="popup-list">
          <view v-if="!filteredExecutors.length" class="popup-empty">暂无人员</view>
          <view v-for="item in filteredExecutors" :key="item.id" class="popup-row" @tap="toggleExecutor(item)">
            <view class="popup-row-main">
              <text class="popup-row-title">{{ item.name }}</text>
              <text v-if="item.teamName" class="popup-row-sub">{{ item.teamName }}</text>
            </view>
            <uni-icons :type="isExecutorChecked(item) ? 'checkbox-filled' : 'circle'" size="18" :color="isExecutorChecked(item) ? '#1778FD' : '#c6ceda'"></uni-icons>
          </view>
        </scroll-view>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user.js';

const ITEM_SELECTION_KEY = 'maintenanceDispatchItemSelection';
const ITEM_DRAFT_KEY = 'maintenanceItemDraft';
const userStore = userInfoStore();

const taskId = ref('');
const selectedEquipment = ref(null);
const selectedSpecialty = ref(null);
const selectedTeam = ref(null);
const selectedExecutors = ref([]);
const pendingExecutors = ref([]);
const selectedItems = ref([]);
const specialties = ref([]);
const teams = ref([]);
const executors = ref([]);
const showEquipmentPanel = ref(false);
const showOptionPanel = ref(false);
const showExecutorPanel = ref(false);
const optionType = ref('specialty');
const equipmentKeyword = ref('');
const executorKeyword = ref('');
const equipmentList = ref([]);
const equipmentLoading = ref(false);
const submitting = ref(false);
const consumedSelectionTime = ref(0);

const now = new Date();
const planDate = ref(formatDate(now.getTime()));
const planTime = ref(formatTime(now.getTime()));
const form = reactive({
  remark: '',
});

const equipmentLabel = computed(() => {
  if (!selectedEquipment.value) return '请选择设备';
  return `【${selectedEquipment.value.code || '设备编号'}】${selectedEquipment.value.name || '设备名称'}`;
});
const specialtyLabel = computed(() => selectedSpecialty.value?.name || selectedSpecialty.value?.label || '请选择专业');
const teamLabel = computed(() => selectedTeam.value?.name || selectedTeam.value?.label || '请选择班组');
const executorLabel = computed(() => {
  if (!selectedExecutors.value.length) return '请选择执行计划人';
  return selectedExecutors.value.map(item => item.name).join('，');
});
const optionPanelTitle = computed(() => (optionType.value === 'specialty' ? '选择专业' : '选择班组'));
const currentOptions = computed(() => (optionType.value === 'specialty' ? specialties.value : teams.value));
const filteredExecutors = computed(() => {
  const kw = executorKeyword.value.trim().toLowerCase();
  if (!kw) return executors.value;
  return executors.value.filter(item => `${item.name || ''} ${item.teamName || ''}`.toLowerCase().includes(kw));
});

onLoad(options => {
  taskId.value = options?.id || '';
  loadBaseOptions();
});

onShow(() => {
  consumeSelectedItems();
});

function getCurrentOrgId() {
  return (
    userStore.userInfo?.orgUnit?.id ||
    userStore.userInfo?.currentOrgId ||
    userStore.userInfo?.orgId ||
    uni.getStorageSync('currentOrgId') ||
    uni.getStorageSync('orgId') ||
    ''
  );
}

function formatDate(value) {
  const date = new Date(value);
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatTime(value) {
  const date = new Date(value);
  const pad = num => String(num).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function onPlanDateChange(event) {
  planDate.value = event.detail.value;
}

function onPlanTimeChange(event) {
  planTime.value = event.detail.value;
}

async function loadBaseOptions() {
  const orgId = getCurrentOrgId();
  specialties.value = [
    { id: 'MECHANICAL', name: '机械' },
    { id: 'ELECTRICAL', name: '电气' },
    { id: 'INSTRUMENT', name: '仪表' },
  ];
  teams.value = [];
  executors.value = [];

  try {
    const [specialtyRes, teamRes, executorRes] = await Promise.allSettled([
      API.maintenance.getMaintSpecialties({ orgId }),
      API.maintenance.getMaintTeams({ orgId }),
      API.maintenance.getMaintPlanExecutors({ orgId }),
    ]);
    if (specialtyRes.status === 'fulfilled' && Array.isArray(specialtyRes.value.data)) {
      specialties.value = specialtyRes.value.data.map(normalizeOption);
    }
    if (teamRes.status === 'fulfilled' && Array.isArray(teamRes.value.data)) {
      teams.value = teamRes.value.data.map(normalizeOption);
    }
    if (executorRes.status === 'fulfilled' && Array.isArray(executorRes.value.data)) {
      executors.value = executorRes.value.data.map(normalizeUser);
    }
  } catch (error) {
    console.warn('[保养派工] 基础选项加载失败:', error);
  }
}

function normalizeOption(item) {
  return {
    ...item,
    id: item.id || item.value || item.code || item.name,
    name: item.name || item.label || item.text || item.code,
  };
}

function normalizeUser(item) {
  return {
    ...item,
    id: item.id || item.userId || item.accountId,
    name: item.name || item.personName || item.realName || item.userName || item.accountName,
    teamName: item.teamName || item.team?.name || item.orgName,
  };
}

function openEquipmentPanel() {
  showEquipmentPanel.value = true;
  loadEquipmentList();
}

async function loadEquipmentList() {
  equipmentLoading.value = true;
  try {
    const orgId = getCurrentOrgId();
    const children = [
      { property: 'orgId', value: [orgId], operator: 'EQ', connect: 'SINGLE', children: null },
      { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
    ];
    const kw = equipmentKeyword.value.trim();
    if (kw) {
      children.push({
        property: 'code',
        value: [kw],
        operator: 'LIKE',
        connect: 'OR',
        children: null,
      });
      children.push({
        property: 'name',
        value: [kw],
        operator: 'LIKE',
        connect: 'OR',
        children: null,
      });
    }
    const res = await API.deviceCard.searchEquipments({
      page: {
        orders: [{ property: 'id', direction: 'ASC' }],
        page: 0,
        size: 30,
      },
      condition: {
        property: null,
        value: null,
        type: null,
        operator: null,
        connect: 'AND',
        children,
      },
    });
    equipmentList.value = res.data || [];
  } catch (error) {
    console.error('[保养派工] 加载设备失败:', error);
    uni.showToast({ title: '加载设备失败', icon: 'none' });
    equipmentList.value = [];
  } finally {
    equipmentLoading.value = false;
  }
}

function selectEquipment(item) {
  selectedEquipment.value = item;
  selectedItems.value = [];
  showEquipmentPanel.value = false;
}

function scanEquipment() {
  uni.scanCode({
    success: result => {
      equipmentKeyword.value = result.result || '';
      loadEquipmentList();
    },
    fail: () => uni.showToast({ title: '扫码识别失败', icon: 'none' }),
  });
}

function openOptionPanel(type) {
  optionType.value = type;
  showOptionPanel.value = true;
}

function selectOption(item) {
  if (optionType.value === 'specialty') {
    selectedSpecialty.value = item;
  } else {
    selectedTeam.value = item;
  }
  showOptionPanel.value = false;
}

function openExecutorPanel() {
  pendingExecutors.value = selectedExecutors.value.slice();
  showExecutorPanel.value = true;
}

function isExecutorChecked(item) {
  return pendingExecutors.value.some(row => row.id === item.id);
}

function toggleExecutor(item) {
  if (isExecutorChecked(item)) {
    pendingExecutors.value = pendingExecutors.value.filter(row => row.id !== item.id);
  } else {
    pendingExecutors.value = [...pendingExecutors.value, item];
  }
}

function resetExecutors() {
  pendingExecutors.value = [];
}

function confirmExecutors() {
  selectedExecutors.value = pendingExecutors.value.slice();
  if (selectedExecutors.value.length) {
    selectedTeam.value = null;
  }
  showExecutorPanel.value = false;
}

function openItemSelector() {
  if (!selectedEquipment.value) {
    uni.showToast({ title: '请先选择设备', icon: 'none' });
    return;
  }
  uni.setStorageSync(ITEM_DRAFT_KEY, {
    equipment: selectedEquipment.value,
    selectedItems: selectedItems.value,
    time: Date.now(),
  });
  uni.navigateTo({
    url: '/pages/maintenance/maintenance-item-selector',
  });
}

function consumeSelectedItems() {
  const payload = uni.getStorageSync(ITEM_SELECTION_KEY);
  if (!payload || payload.time === consumedSelectionTime.value) return;
  consumedSelectionTime.value = payload.time;
  selectedItems.value = (payload.items || []).map(normalizeMaintItem);
}

function normalizeMaintItem(item) {
  const type = item.type || item.itemType || item.maintenanceType || 'LUBRICATE';
  const typeLabel = item.typeLabel || getTypeLabel(type);
  return {
    ...item,
    localKey: item.localKey || item.id || `${type}-${item.part || item.position}-${Date.now()}-${Math.random()}`,
    type,
    typeLabel,
    part: item.part || item.position || '',
    method: item.method || item.maintenanceMethod || '',
    pointCount: item.pointCount || item.maintenancePointCount || 0,
    description: item.description || item.desc || '',
    materialLabel: item.materialLabel || getMaterialLabel(typeLabel),
  };
}

function getTypeLabel(type) {
  const map = {
    CLEAN: '清洗',
    REPLACE: '更换',
    LUBRICATE: '润滑',
    清洗: '清洗',
    更换: '更换',
    润滑: '润滑',
  };
  return map[type] || type || '润滑';
}

function getMaterialLabel(typeLabel) {
  if (typeLabel === '更换') return '备件';
  if (typeLabel === '清洗') return '保养用料+备件';
  return '保养用料';
}

function buildItemDescription(item) {
  const equipment = selectedEquipment.value || {};
  return `${equipment.code || ''}${equipment.name || ''}${item.part || ''}${item.typeLabel || ''}`;
}

function removeItem(localKey) {
  selectedItems.value = selectedItems.value.filter(item => item.localKey !== localKey);
}

function validateForm() {
  if (!selectedEquipment.value) return '请选择设备';
  if (!selectedSpecialty.value) return '请选择专业';
  if (!planDate.value || !planTime.value) return '请选择任务计划时间';
  if (!selectedItems.value.length) return '请至少选择一条保养项目';
  return '';
}

function buildSubmitPayload() {
  const scheduleStartDate = new Date(`${planDate.value} ${planTime.value}:00`).getTime();
  const itemDescriptions = selectedItems.value.map(buildItemDescription).filter(Boolean);
  const autoRemark = itemDescriptions.join('；');
  return {
    id: taskId.value || undefined,
    taskType: 'BAOYANG',
    equipment: selectedEquipment.value,
    specialty: selectedSpecialty.value,
    team: selectedTeam.value,
    planExecutors: selectedExecutors.value,
    scheduleStartDate,
    remark: form.remark ? `${form.remark}\n${autoRemark}` : autoRemark,
    maintenanceItems: selectedItems.value,
  };
}

async function handleDispatch() {
  const message = validateForm();
  if (message) {
    uni.showToast({ title: message, icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    await API.maintenance.dispatchMaintTask(buildSubmitPayload());
    uni.showToast({ title: '派工成功', icon: 'success' });
    setTimeout(() => {
      uni.navigateBack();
    }, 500);
  } catch (error) {
    console.error('[保养派工] 派工失败:', error);
    uni.showToast({ title: '派工失败，请稍后重试', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function goBack() {
  uni.navigateBack();
}
</script>

<style lang="scss" scoped>
.dispatch-page {
  min-height: 100vh;
  background: #f4f7fb;
  display: flex;
  flex-direction: column;
}

.page-scroll {
  flex: 1;
  min-height: 0;
}

.form-panel,
.item-panel {
  margin: 20rpx 24rpx 0;
  background: #ffffff;
  border-radius: 8rpx;
  border: 1rpx solid #e8eef7;
}

.form-row {
  min-height: 96rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #eef2f7;
}

.form-row:last-child {
  border-bottom: 0;
}

.form-label {
  width: 190rpx;
  color: #253044;
  font-size: 28rpx;
  flex-shrink: 0;
}

.required::after {
  content: '*';
  color: #e5483f;
  margin-left: 4rpx;
}

.form-value-wrap {
  min-width: 0;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10rpx;
}

.form-value {
  min-width: 0;
  max-width: 440rpx;
  color: #1f2a3d;
  font-size: 27rpx;
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.multi-value {
  white-space: normal;
  line-height: 1.4;
}

.placeholder {
  color: #a6b0c0;
}

.date-row {
  align-items: center;
}

.date-controls {
  display: flex;
  gap: 12rpx;
}

.date-control {
  min-width: 150rpx;
  height: 58rpx;
  padding: 0 18rpx;
  border-radius: 6rpx;
  background: #f3f6fb;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #253044;
  font-size: 26rpx;
}

.desc-section {
  padding: 24rpx;
}

.desc-title,
.panel-title {
  color: #253044;
  font-size: 30rpx;
  font-weight: 600;
}

.desc-input-wrap {
  position: relative;
  margin-top: 18rpx;
  background: #f6f8fb;
  border-radius: 8rpx;
  padding: 18rpx;
}

.desc-textarea {
  width: 100%;
  height: 160rpx;
  color: #253044;
  font-size: 27rpx;
  line-height: 1.5;
}

.desc-placeholder,
.word-count {
  color: #a6b0c0;
}

.word-count {
  position: absolute;
  right: 18rpx;
  bottom: 14rpx;
  font-size: 22rpx;
}

.panel-header {
  padding: 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1rpx solid #eef2f7;
}

.add-item-btn {
  display: flex;
  align-items: center;
  gap: 6rpx;
  color: #1778fd;
  font-size: 26rpx;
}

.empty-items {
  padding: 46rpx 24rpx;
  text-align: center;
  color: #a6b0c0;
  font-size: 26rpx;
}

.item-list {
  padding: 8rpx 24rpx 20rpx;
}

.maint-item {
  padding: 18rpx 0;
  border-bottom: 1rpx solid #eef2f7;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.maint-item:last-child {
  border-bottom: 0;
}

.maint-item__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.maint-item__title {
  color: #1f2a3d;
  font-size: 28rpx;
  font-weight: 600;
}

.maint-item__desc,
.maint-item__meta {
  color: #647084;
  font-size: 24rpx;
  line-height: 1.35;
}

.safe-bottom {
  height: 150rpx;
}

.bottom-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 18rpx 24rpx calc(18rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
  box-shadow: 0 -8rpx 24rpx rgba(31, 42, 61, 0.06);
}

.action-btn {
  height: 82rpx;
  border-radius: 8rpx;
  font-size: 30rpx;
  border: 0;
}

.cancel-btn {
  color: #354052;
  background: #f1f4f8;
}

.confirm-btn {
  color: #ffffff;
  background: #1778fd;
}

.disabled {
  opacity: 0.6;
}

.popup-panel {
  height: 76vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
}

.popup-panel.short {
  height: 52vh;
}

.popup-header {
  height: 92rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #eef2f7;
}

.popup-title {
  color: #1f2a3d;
  font-size: 30rpx;
  font-weight: 600;
}

.popup-cancel,
.popup-action {
  min-width: 90rpx;
  color: #1778fd;
  font-size: 27rpx;
}

.popup-action {
  text-align: right;
}

.popup-search {
  margin: 18rpx 24rpx;
  height: 68rpx;
  padding: 0 18rpx;
  border-radius: 8rpx;
  background: #f4f7fb;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.popup-search-input {
  flex: 1;
  min-width: 0;
  color: #1f2a3d;
  font-size: 26rpx;
}

.popup-list {
  flex: 1;
  min-height: 0;
}

.popup-empty {
  padding: 100rpx 0;
  text-align: center;
  color: #98a2b3;
  font-size: 26rpx;
}

.popup-row {
  min-height: 96rpx;
  padding: 16rpx 28rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
  border-bottom: 1rpx solid #eef2f7;
}

.popup-row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.popup-row-title {
  color: #253044;
  font-size: 28rpx;
}

.popup-row-sub {
  color: #7b8798;
  font-size: 24rpx;
}
</style>
