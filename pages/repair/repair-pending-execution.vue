<template>
  <view class="rpe-page" :class="{ 'rpe-page--footer': showWorkflowFooter }">
    <custom-nav-bar
      :title="$t('device.repairTaskAddTitle')"
      :show-back="true"
      bg-color="#ffffff"
      :blur="false"
    />

    <view class="rpe-tabs">
      <view
        v-for="tab in pageTabs"
        :key="tab.key"
        class="rpe-tab"
        :class="{ 'rpe-tab--active': activeTabKey === tab.key }"
        hover-class="rpe-tab--hover"
        :hover-stay-time="100"
        @click="onTabChange(tab.key)"
      >
        <text class="rpe-tab-txt">{{ tab.label }}</text>
      </view>
    </view>

    <view v-if="pageLoading" class="rpe-loading">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <scroll-view
      v-else-if="activeTabKey === 'audit'"
      class="rpe-scroll"
      scroll-y
      :show-scrollbar="false"
    >
      <view class="rpe-content">
        <!-- 设备摘要：设备名称、维修说明、风险控制 -->
        <view class="rpe-summary">
          <view class="rpe-field rpe-field--summary">
            <view class="rpe-field-label-row">
              <text class="rpe-required">*</text>
              <text class="rpe-field-label">{{
                $t('device.repairTaskEquipment')
              }}</text>
            </view>
            <text class="rpe-field-value">{{
              form.equipmentLabel || '—'
            }}</text>
          </view>
          <view class="rpe-field rpe-field--summary rpe-field--block">
            <view class="rpe-field-block-head">
              <text class="rpe-field-label">{{
                $t('device.repairTaskMaintDesc')
              }}</text>
              <repair-risk-control-entry @click="onRiskControl" />
            </view>
            <text class="rpe-field-value rpe-field-value--multiline">{{
              form.maintDesc || '—'
            }}</text>
          </view>
        </view>

        <!-- 维修信息（只读 + 待执行可改项） -->
        <view class="rpe-section rpe-section--gap">
          <view
            class="rpe-section-head"
            hover-class="rpe-section-head--hover"
            :hover-stay-time="100"
            @click="repairSectionExpanded = !repairSectionExpanded"
          >
            <view class="rpe-section-title-wrap">
              <view class="rpe-section-bar" />
              <text class="rpe-section-title">{{
                $t('device.repairTaskRepairSection')
              }}</text>
            </view>
            <u-icon
              :name="repairSectionExpanded ? 'arrow-up' : 'arrow-down'"
              size="28rpx"
              color="#cccccc"
            />
          </view>

          <view v-if="repairSectionExpanded" class="rpe-section-body">
            <view class="rpe-field">
              <text class="rpe-field-label">{{
                $t('device.repairTaskInOut')
              }}</text>
              <text class="rpe-field-value">{{ form.inOutLabel || '—' }}</text>
            </view>
            <view class="rpe-field">
              <text class="rpe-field-label">{{
                $t('device.repairTaskServiceDept')
              }}</text>
              <text class="rpe-field-value">{{
                form.serviceDeptLabel || '—'
              }}</text>
            </view>
            <view class="rpe-field">
              <text class="rpe-field-label">{{
                $t('device.repairTaskSpecialty')
              }}</text>
              <text class="rpe-field-value">{{
                form.specialtyLabel || '—'
              }}</text>
            </view>
            <view class="rpe-field">
              <text class="rpe-field-label">{{
                $t('device.repairPendingExecMaintLeader')
              }}</text>
              <text class="rpe-field-value">{{
                form.maintLeaderLabel || '—'
              }}</text>
            </view>
            <view class="rpe-field">
              <text class="rpe-field-label">{{
                $t('device.repairTaskMaintainer')
              }}</text>
              <text class="rpe-field-value">{{
                form.maintainerLabel || '—'
              }}</text>
            </view>
            <view
              class="rpe-field rpe-field--select"
              hover-class="rpe-field--hover"
              :hover-stay-time="100"
              @click="onSelectSafetyLeader"
            >
              <text class="rpe-field-label">{{
                $t('device.repairTaskSafetyLeader')
              }}</text>
              <view class="rpe-field-right">
                <text
                  class="rpe-field-placeholder"
                  :class="{ 'rpe-field-value--filled': form.safetyLeaderLabel }"
                >
                  {{
                    form.safetyLeaderLabel ||
                    $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>
            <view class="rpe-field">
              <text class="rpe-field-label">{{
                $t('device.repairTaskCooperateStaff')
              }}</text>
              <input
                v-model="form.cooperateStaff"
                class="rpe-input"
                type="text"
                maxlength="20"
                :placeholder="$t('device.repairTaskCooperateStaffPh')"
                placeholder-class="rpe-input-ph"
              />
            </view>
            <view class="rpe-field">
              <text class="rpe-field-label">{{
                $t('device.repairPendingExecDelayDesc')
              }}</text>
              <text
                class="rpe-field-value"
                :class="{ 'rpe-field-value--empty': !form.delayDescription }"
              >
                {{ form.delayDescription || '—' }}
              </text>
            </view>
            <view
              class="rpe-field rpe-field--select"
              hover-class="rpe-field--hover"
              :hover-stay-time="100"
              @click="openDatetimePicker('planStartTime')"
            >
              <text class="rpe-field-label">{{
                $t('device.repairTaskPlanStart')
              }}</text>
              <view class="rpe-field-right">
                <text
                  class="rpe-field-placeholder"
                  :class="{ 'rpe-field-value--filled': form.planStartTime }"
                >
                  {{
                    form.planStartTime || $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>
            <view
              class="rpe-field rpe-field--select"
              hover-class="rpe-field--hover"
              :hover-stay-time="100"
              @click="openDatetimePicker('planEndTime')"
            >
              <text class="rpe-field-label">{{
                $t('device.repairTaskPlanEnd')
              }}</text>
              <view class="rpe-field-right">
                <text
                  class="rpe-field-placeholder"
                  :class="{ 'rpe-field-value--filled': form.planEndTime }"
                >
                  {{ form.planEndTime || $t('device.repairTaskPleaseSelect') }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>
          </view>
        </view>

        <!-- 完工信息 -->
        <view class="rpe-section rpe-section--gap">
          <view
            class="rpe-section-head"
            hover-class="rpe-section-head--hover"
            :hover-stay-time="100"
            @click="completionSectionExpanded = !completionSectionExpanded"
          >
            <view class="rpe-section-title-wrap">
              <view class="rpe-section-bar" />
              <text class="rpe-section-title">{{
                $t('device.repairPendingExecCompletionSection')
              }}</text>
            </view>
            <u-icon
              :name="completionSectionExpanded ? 'arrow-up' : 'arrow-down'"
              size="28rpx"
              color="#cccccc"
            />
          </view>

          <view
            v-if="completionSectionExpanded"
            class="rpe-section-body rpe-section-body--completion"
          >
            <view class="rpe-completion-input">
              <textarea
                v-model="form.completeDesc"
                class="rpe-textarea"
                :placeholder="$t('device.repairPendingExecCompletionDescPh')"
                placeholder-class="rpe-textarea-ph"
                maxlength="200"
                :show-confirm-bar="false"
                :auto-height="false"
              />
              <view v-if="form.images.length" class="rpe-images">
                <view
                  v-for="(img, imgIdx) in form.images"
                  :key="imgIdx"
                  class="rpe-image-wrap"
                >
                  <image
                    class="rpe-image"
                    :src="img"
                    mode="aspectFill"
                    @click="onPreviewImage(imgIdx)"
                  />
                  <view
                    class="rpe-image-del"
                    @click.stop="onRemoveImage(imgIdx)"
                  >
                    <u-icon name="close" size="20rpx" color="#ffffff" />
                  </view>
                </view>
              </view>
            </view>

            <view class="rpe-media-actions">
              <view
                class="rpe-media-btn"
                hover-class="rpe-media-btn--hover"
                :hover-stay-time="100"
                @click="onChooseImage"
              >
                <u-icon name="camera-fill" size="32rpx" color="#006fff" />
                <text class="rpe-media-btn-txt">{{
                  $t('device.repairPendingExecUploadPhoto')
                }}</text>
              </view>
              <view
                class="rpe-media-btn"
                hover-class="rpe-media-btn--hover"
                :hover-stay-time="100"
                @click="onRecordVoice"
              >
                <u-icon name="mic" size="32rpx" color="#006fff" />
                <text class="rpe-media-btn-txt">{{
                  $t('device.repairPendingExecVoiceInput')
                }}</text>
              </view>
            </view>

            <view
              class="rpe-field rpe-field--select"
              style="margin-top: 20rpx"
              hover-class="rpe-field--hover"
              :hover-stay-time="100"
              @click="openDatetimePicker('actualStartTime')"
            >
              <view class="rpe-field-label-row">
                <text class="rpe-required">*</text>
                <text class="rpe-field-label">{{
                  $t('device.repairBatchActualStart')
                }}</text>
              </view>
              <view class="rpe-field-right">
                <text
                  class="rpe-field-placeholder"
                  :class="{ 'rpe-field-value--filled': form.actualStartTime }"
                >
                  {{
                    form.actualStartTime || $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>

            <view
              class="rpe-field rpe-field--select"
              hover-class="rpe-field--hover"
              :hover-stay-time="100"
              @click="openDatetimePicker('actualEndTime')"
            >
              <view class="rpe-field-label-row">
                <text class="rpe-required">*</text>
                <text class="rpe-field-label">{{
                  $t('device.repairBatchActualEnd')
                }}</text>
              </view>
              <view class="rpe-field-right">
                <text
                  class="rpe-field-placeholder"
                  :class="{ 'rpe-field-value--filled': form.actualEndTime }"
                >
                  {{
                    form.actualEndTime || $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>
          </view>
        </view>

        <!-- 维修项目（页内编辑） -->
        <view class="rpe-maint-section">
          <view class="rpe-maint-bar">
            <view class="rpe-maint-bar-left">
              <text class="rpe-maint-bar-title">{{
                $t('device.repairPendingExecMaintItemSection')
              }}</text>
              <text class="rpe-maint-bar-count">{{ maintItemCountText }}</text>
            </view>
            <view
              class="rpe-maint-add-btn"
              hover-class="rpe-maint-add-btn--hover"
              :hover-stay-time="100"
              @click="onAddMaintItem"
            >
              <text class="rpe-maint-add-btn-txt">{{
                $t('device.repairTaskSelectMaintItems')
              }}</text>
            </view>
          </view>

          <view v-if="maintItems.length" class="rpe-maint-list">
            <view
              v-for="(item, itemIdx) in maintItems"
              :key="item.localKey"
              class="rpe-maint-card"
            >
              <view class="rpe-maint-card-field">
                <view class="rpe-maint-card-label-row">
                  <text class="rpe-required">*</text>
                  <text class="rpe-maint-card-label">{{
                    $t('device.repairTaskMaintItemName')
                  }}</text>
                </view>
                <view class="rpe-maint-card-input-row">
                  <input
                    v-model="item.itemName"
                    class="rpe-maint-card-input"
                    type="text"
                    maxlength="100"
                    :placeholder="$t('device.repairTaskPleaseEnter')"
                    placeholder-class="rpe-input-ph"
                  />
                  <view
                    class="rpe-maint-card-trash"
                    hover-class="rpe-maint-card-trash--hover"
                    :hover-stay-time="100"
                    @click="onRemoveMaintItem(itemIdx)"
                  >
                    <u-icon name="trash" size="40rpx" color="#e5483f" />
                  </view>
                </view>
              </view>
              <view class="rpe-maint-card-field">
                <text class="rpe-maint-card-label">{{
                  $t('device.repairTaskMaintItemQaStandard')
                }}</text>
                <input
                  v-model="item.qaStandard"
                  class="rpe-maint-card-input"
                  type="text"
                  maxlength="200"
                  :placeholder="$t('device.repairTaskPleaseEnter')"
                  placeholder-class="rpe-input-ph"
                />
              </view>
              <view class="rpe-maint-card-field">
                <text class="rpe-maint-card-label">{{
                  $t('device.repairTaskMaintItemWorkerCount')
                }}</text>
                <input
                  v-model="item.workerCount"
                  class="rpe-maint-card-input"
                  type="digit"
                  maxlength="10"
                  :placeholder="$t('device.repairTaskPleaseEnter')"
                  placeholder-class="rpe-input-ph"
                />
              </view>
              <view class="rpe-maint-card-field">
                <text class="rpe-maint-card-label">{{
                  $t('device.repairTaskMaintItemWorkHour')
                }}</text>
                <input
                  v-model="item.workHour"
                  class="rpe-maint-card-input"
                  type="digit"
                  maxlength="10"
                  :placeholder="$t('device.repairTaskPleaseEnter')"
                  placeholder-class="rpe-input-ph"
                />
              </view>
              <view
                v-for="(mat, matIdx) in item.taskMaterialList"
                :key="mat.localKey"
                class="rpe-material-row"
              >
                <view
                  class="rpe-material-del"
                  hover-class="rpe-material-del--hover"
                  :hover-stay-time="100"
                  @click="onRemoveMaterial(itemIdx, matIdx)"
                >
                  <u-icon name="close-circle" size="36rpx" color="#e5483f" />
                </view>
                <input
                  v-model="mat.materialName"
                  class="rpe-material-input"
                  type="text"
                  maxlength="100"
                  :placeholder="$t('device.repairTaskPleaseEnter')"
                  placeholder-class="rpe-input-ph"
                />
                <input
                  v-model="mat.realUsage"
                  class="rpe-material-qty"
                  type="text"
                  maxlength="30"
                  :placeholder="$t('device.repairTaskPleaseEnter')"
                  placeholder-class="rpe-input-ph"
                />
              </view>
              <text
                class="rpe-add-material"
                hover-class="rpe-add-material--hover"
                :hover-stay-time="100"
                @click="onAddMaterial(itemIdx)"
              >
                + {{ $t('device.repairTaskMaintItemAddMaterial') }}
              </text>
            </view>
          </view>
        </view>

        <!-- 工时填报 -->
        <view v-if="manHourList.length" class="rpe-manhour-section">
          <view class="rpe-manhour-bar">
            <text class="rpe-manhour-bar-title">{{
              $t('device.repairPendingExecManHourSection')
            }}</text>
          </view>
          <view class="rpe-manhour-body">
            <view
              v-for="(row, rowIdx) in manHourList"
              :key="row.localKey"
              class="rpe-field"
            >
              <text class="rpe-field-label">{{
                getRepairerLabel(rowIdx)
              }}</text>
              <input
                v-model="row.manHour"
                class="rpe-input"
                type="digit"
                maxlength="10"
                :placeholder="$t('device.repairTaskPleaseEnter')"
                placeholder-class="rpe-input-ph"
              />
            </view>
          </view>
        </view>

        <view class="rpe-scroll-bottom" />
      </view>
    </scroll-view>

    <repair-pending-exec-flow-panel v-else :task-id="taskId" />

    <repair-workflow-footer
      v-if="!pageLoading"
      :workflow-buttons="workflowButtons"
      :show-transfer="canShowTransfer"
      :transfer-label="$t('device.repairPendingExecTransfer')"
      @transfer="onTransfer"
      @workflow-click="onWorkflowApprove"
      @reject-confirm="onWorkflowRejectConfirm"
      @transfer-confirm="onWorkflowTransferConfirm"
    />

    <u-datetime-picker
      :show="datetimePickerShow"
      v-model="datetimePickerValue"
      mode="datetime"
      @confirm="onDatetimeConfirm"
      @cancel="datetimePickerShow = false"
      @close="datetimePickerShow = false"
    />

    <org-account-picker-popup
      :show="safetyLeaderPickerShow"
      :title="$t('device.repairTaskSafetyLeader')"
      :default-user="safetyLeaderDefaultUser"
      @close="safetyLeaderPickerShow = false"
      @confirm="onSafetyLeaderConfirm"
    />

    <org-account-picker-popup
      :show="transferPickerShow"
      :title="$t('device.repairPendingExecTransferMaintainer')"
      multiple
      :default-user="transferDefaultUsers"
      @close="transferPickerShow = false"
      @confirm="onTransferConfirm"
    />
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import OrgAccountPickerPopup from './components/org-account-picker-popup.vue';
import RepairRiskControlEntry from './components/repair-risk-control-entry.vue';
import RepairWorkflowFooter from './components/repair-workflow-footer.vue';
import RepairPendingExecFlowPanel from './components/repair-pending-exec-flow-panel.vue';
import {
  mapRiskListFromDetail,
  openRiskControlShow,
} from './utils/risk-control-nav.js';
import {
  canTransferRepairTask,
  hasRepairAccountListChanged,
  mapAccountListToPickerUsers,
} from './utils/repair-task-transfer.js';
import {
  actRepairWorkflowButton,
  getWorkflowActionKind,
  getWorkflowButtons,
  loadRepairTaskWorkflowDef,
  shouldShowRepairWorkflowFooter,
} from './utils/repair-workflow.js';

const { t: $t } = useI18n();

const REPAIR_LIST_REFRESH_KEY = 'repairListNeedRefresh';

const userStore = userInfoStore();
const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

const ENTRUST_TYPE_LABEL = {
  NEIBU: $t('device.repairInOutInternal'),
  WAIBU: $t('device.repairInOutExternal'),
};

const MAJOR_LABEL = {
  JIXIE: $t('device.hazardStatMechanical'),
  GONGYI: $t('device.hazardStatProcess'),
  DIANQI: $t('device.repairTaskSpecialtyElectrical'),
  OTHER: $t('device.hazardStatOther'),
};

const pageTabs = computed(() => [
  { key: 'audit', label: $t('device.repairPendingExecTabAudit') },
  { key: 'flow', label: $t('device.repairPendingExecTabFlow') },
]);

const activeTabKey = ref('audit');
const taskId = ref('');
const listTabKey = ref('');
const needWfFromRoute = ref(false);
const workFlowDef = ref(null);
/** 详情原始数据，提交时与表单合并回传 */
const taskDetail = ref(null);
const pageLoading = ref(true);
const isSubmitting = ref(false);
const maxImageCount = 9;

const repairSectionExpanded = ref(true);
const completionSectionExpanded = ref(true);
const maintItems = ref([]);
const manHourList = ref([]);
/** 风险控制列表，字段与后端 riskList / dangerWorkRiskList 对齐 */
const riskList = ref([]);

const form = reactive({
  equipmentLabel: '',
  maintDesc: '',
  inOutLabel: '',
  serviceDeptLabel: '',
  specialtyLabel: '',
  maintLeaderLabel: '',
  maintainerLabel: '',
  safetyLeaderLabel: '',
  safetyLeaderId: '',
  cooperateStaff: '',
  delayDescription: '',
  planStartTime: '',
  planEndTime: '',
  completeDesc: '',
  actualStartTime: '',
  actualEndTime: '',
  images: [],
});

const datetimePickerShow = ref(false);
const datetimePickerValue = ref(Date.now());
const datetimePickerField = ref('');
const safetyLeaderPickerShow = ref(false);
const transferPickerShow = ref(false);
const isTransferring = ref(false);

const userInfo = computed(() => userStore.userInfo || {});

const canShowTransfer = computed(() =>
  canTransferRepairTask(taskDetail.value, userInfo.value)
);

/** 工作流返回的可操作按钮（完工/退回等由服务端节点决定） */
const workflowButtons = computed(() => getWorkflowButtons(workFlowDef.value));

const showWorkflowFooter = computed(
  () =>
    canShowTransfer.value || shouldShowRepairWorkflowFooter(workFlowDef.value)
);

const transferDefaultUsers = computed(() =>
  mapAccountListToPickerUsers(taskDetail.value?.accountList)
);

const safetyLeaderDefaultUser = computed(() => {
  if (!form.safetyLeaderId) {
    return null;
  }
  return {
    id: form.safetyLeaderId,
    personName: form.safetyLeaderLabel,
    name: form.safetyLeaderLabel,
  };
});

const maintItemCountText = computed(() => {
  return $t('device.repairTaskMaintItemAdded', {
    count: maintItems.value.length,
  });
});

const formatEquipmentLabel = equipment => {
  if (!equipment) {
    return '';
  }
  const code = equipment.code || '';
  const name = equipment.name || '';
  if (code && name) {
    return `【${code}】${name}`;
  }
  return code || name || '';
};

/** 展示格式与设计稿一致：YYYY/MM/DD HH:mm */
const formatDisplayDatetime = value => {
  if (!value) {
    return '';
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return '';
  }
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const parseDisplayDatetime = text => {
  if (!text) {
    return null;
  }
  const normalized = String(text).replace(/\//g, '-').replace(' ', 'T');
  const ts = new Date(normalized).getTime();
  return Number.isNaN(ts) ? null : ts;
};

const getInOutLabel = value => ENTRUST_TYPE_LABEL[value] || '';

const getMajorLabel = value => {
  if (!value) {
    return $t('device.repairTaskSpecialtyAny');
  }
  return MAJOR_LABEL[value] || value;
};

function createMaterialRow() {
  return {
    localKey: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    materialName: '',
    realUsage: '',
  };
}

/** 将详情接口数据灌入表单（待执行场景，字段与旧版 eqtrepairdetail 对齐） */
const applyDetailToForm = data => {
  if (!data) {
    return;
  }
  taskDetail.value = data;

  const equipment = data.equipment || null;
  form.equipmentLabel = formatEquipmentLabel(equipment);
  form.maintDesc = data.maintDesc || '';

  riskList.value = mapRiskListFromDetail(data);

  form.inOutLabel = getInOutLabel(data.entrustType);
  if (data.department?.name) {
    form.serviceDeptLabel = data.department.name;
  } else if (data.supplier?.name) {
    form.serviceDeptLabel = data.supplier.name;
  }
  form.specialtyLabel = getMajorLabel(data.major);

  form.maintLeaderLabel = data.leadingAccount?.personName || '';
  const accountNames = (data.accountList || [])
    .map(row => row.personName)
    .filter(Boolean);
  form.maintainerLabel = accountNames.join(',');

  form.safetyLeaderLabel = data.headOfSecurityAccount?.personName || '';
  form.safetyLeaderId = data.headOfSecurityAccount?.id || '';
  form.cooperateStaff = data.cooperateWithStaff || data.accountNames || '';
  form.delayDescription = data.delayDescription || '';
  form.planStartTime = formatDisplayDatetime(data.scheduleStartDate);
  form.planEndTime = formatDisplayDatetime(data.scheduleEndDate);
  form.completeDesc = data.completeDesc || '';

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultStart = data.maintTaskStartDate || today.getTime();
  const defaultEnd = data.maintTaskEndDate || tomorrow.getTime();
  form.actualStartTime = formatDisplayDatetime(defaultStart);
  form.actualEndTime = formatDisplayDatetime(defaultEnd);

  maintItems.value = (data.taskItemList || []).map((row, index) => ({
    ...row,
    localKey: row.id || `detail-${index}`,
    itemName: row.itemName || row.name || '',
    qaStandard: row.qaStandard || '',
    workerCount:
      row.workerCount != null && row.workerCount !== ''
        ? String(row.workerCount)
        : '1',
    workHour:
      row.workHour != null && row.workHour !== '' ? String(row.workHour) : '',
    taskMaterialList: (row.taskMaterialList || []).map((mat, matIndex) => ({
      localKey: mat.id || `mat-${index}-${matIndex}`,
      materialName: mat.materialName || mat.name || '',
      realUsage:
        mat.realUsage != null && mat.realUsage !== ''
          ? String(mat.realUsage)
          : '',
    })),
  }));

  // 工时列表：优先接口 manHourList，否则按维修人 accountList 生成
  const rawManHours = data.manHourList || [];
  if (rawManHours.length) {
    manHourList.value = rawManHours.map((row, index) => ({
      localKey: row.id || `mh-${index}`,
      manHour:
        row.manHour != null && row.manHour !== '' ? String(row.manHour) : '',
      personName: row.repair?.personName || row.personName || '',
    }));
  } else {
    manHourList.value = (data.accountList || []).map((account, index) => ({
      localKey: account.id || `mh-${index}`,
      manHour: '',
      personName: account.personName || '',
    }));
  }
};

const fetchDetail = async () => {
  if (!taskId.value) {
    uni.showToast({ title: $t('device.repairTaskIdMissing'), icon: 'none' });
    setTimeout(() => uni.navigateBack(), 1500);
    return;
  }
  pageLoading.value = true;
  try {
    const res = await API.repair.getRepairTaskDetail(taskId.value);
    const data = res?.data ?? res;
    if (!data || !data.id) {
      throw new Error('empty detail');
    }
    applyDetailToForm(data);
    if (orgId.value) {
      workFlowDef.value = await loadRepairTaskWorkflowDef({
        task: data,
        orgId: orgId.value,
        listTabKey: listTabKey.value,
        needWfFromRoute: needWfFromRoute.value,
      });
    } else {
      workFlowDef.value = null;
    }
  } catch (error) {
    console.error('[维修任务待执行] 加载失败:', error);
    uni.showToast({
      title: $t('device.repairTaskLoadDetailFail'),
      icon: 'none',
    });
    setTimeout(() => uni.navigateBack(), 1500);
  } finally {
    pageLoading.value = false;
  }
};

function initRepairPendingExecutionPage(options) {
  taskId.value = options?.id || '';
  listTabKey.value = options?.tab ? decodeURIComponent(options.tab) : '';
  needWfFromRoute.value = options?.needWf === '1';
  fetchDetail();
}

const onTabChange = key => {
  activeTabKey.value = key;
};

/** 待完工（DAIZHIXING）：与旧版 eqtrepairdetail 非 XINJIAN 一致，只读查看 riskControlShow */
const onRiskControl = () => {
  openRiskControlShow(riskList.value, {
    failToast: $t('device.repairTaskRiskOpenFail'),
  });
};

const onSelectSafetyLeader = () => {
  if (!orgId.value) {
    uni.showToast({ title: $t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  safetyLeaderPickerShow.value = true;
};

const onSafetyLeaderConfirm = users => {
  const user = users && users[0];
  if (user) {
    form.safetyLeaderId = user.id || '';
    form.safetyLeaderLabel = user.personName || user.name || '';
  }
  safetyLeaderPickerShow.value = false;
};

const openDatetimePicker = field => {
  datetimePickerField.value = field;
  let currentText = '';
  if (field === 'planStartTime') {
    currentText = form.planStartTime;
  } else if (field === 'planEndTime') {
    currentText = form.planEndTime;
  } else if (field === 'actualStartTime') {
    currentText = form.actualStartTime;
  } else if (field === 'actualEndTime') {
    currentText = form.actualEndTime;
  }
  const parsed = parseDisplayDatetime(currentText);
  datetimePickerValue.value = parsed || Date.now();
  datetimePickerShow.value = true;
};

const onDatetimeConfirm = e => {
  const ts = e?.value ?? datetimePickerValue.value;
  const text = formatDisplayDatetime(ts);
  if (datetimePickerField.value === 'planStartTime') {
    form.planStartTime = text;
  } else if (datetimePickerField.value === 'planEndTime') {
    form.planEndTime = text;
  } else if (datetimePickerField.value === 'actualStartTime') {
    form.actualStartTime = text;
  } else if (datetimePickerField.value === 'actualEndTime') {
    form.actualEndTime = text;
  }
  datetimePickerShow.value = false;
};

const onAddMaintItem = () => {
  uni.showToast({
    title: $t('device.repairPendingExecSelectItemsPending'),
    icon: 'none',
  });
};

const onRemoveMaintItem = index => {
  maintItems.value.splice(index, 1);
};

const onAddMaterial = itemIndex => {
  const item = maintItems.value[itemIndex];
  if (!item) {
    return;
  }
  if (!item.taskMaterialList) {
    item.taskMaterialList = [];
  }
  item.taskMaterialList.push(createMaterialRow());
};

const onRemoveMaterial = (itemIndex, matIndex) => {
  const item = maintItems.value[itemIndex];
  if (!item?.taskMaterialList) {
    return;
  }
  item.taskMaterialList.splice(matIndex, 1);
};

const getRepairerLabel = index => {
  const row = manHourList.value[index];
  if (row?.personName) {
    return row.personName;
  }
  return $t('device.repairPendingExecRepairerLabel', { index: index + 1 });
};

const onChooseImage = () => {
  const remain = maxImageCount - form.images.length;
  if (remain <= 0) {
    uni.showToast({
      title: $t('device.repairUploadMaxCount', { count: maxImageCount }),
      icon: 'none',
    });
    return;
  }
  uni.chooseImage({
    count: remain,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: res => {
      const paths = res.tempFilePaths || [];
      form.images = form.images.concat(paths).slice(0, maxImageCount);
    },
    fail: () => {
      uni.showToast({
        title: $t('device.repairPendingExecUploadPending'),
        icon: 'none',
      });
    },
  });
};

const onRecordVoice = () => {
  uni.showToast({
    title: $t('device.repairPendingExecVoicePending'),
    icon: 'none',
  });
};

const onRemoveImage = index => {
  form.images.splice(index, 1);
};

const onPreviewImage = index => {
  if (!form.images.length) {
    return;
  }
  uni.previewImage({ urls: form.images, current: index });
};

/** 提交审核前校验：完工说明、实际时间与项目名称必填 */
const validateBeforeSubmit = () => {
  if (!String(form.completeDesc || '').trim()) {
    uni.showToast({
      title: $t('device.repairPendingExecValidateCompleteDesc'),
      icon: 'none',
    });
    return false;
  }
  if (!form.actualStartTime) {
    uni.showToast({
      title: $t('device.repairBatchValidateActualStart'),
      icon: 'none',
    });
    return false;
  }
  if (!form.actualEndTime) {
    uni.showToast({
      title: $t('device.repairBatchValidateActualEnd'),
      icon: 'none',
    });
    return false;
  }
  const startTs = parseDisplayDatetime(form.actualStartTime);
  const endTs = parseDisplayDatetime(form.actualEndTime);
  if (startTs && endTs && startTs >= endTs) {
    uni.showToast({
      title: $t('device.repairBatchValidateTimeOrder'),
      icon: 'none',
    });
    return false;
  }
  for (let i = 0; i < maintItems.value.length; i += 1) {
    const item = maintItems.value[i];
    if (!String(item.itemName || '').trim()) {
      uni.showToast({
        title: `${$t('device.repairTaskMaintItemName')}: ${$t('device.repairTaskMaintItemValidateName')}`,
        icon: 'none',
      });
      return false;
    }
  }
  return true;
};

/** 合并待执行表单到详情实体，提交完工（status=YIZHIXING） */
const buildSubmitPayload = () => {
  const base = taskDetail.value
    ? { ...taskDetail.value }
    : { id: taskId.value };
  base.status = 'YIZHIXING';
  base.completeDesc = String(form.completeDesc || '').trim();
  base.cooperateWithStaff = form.cooperateStaff;
  base.headOfSecurityAccount = form.safetyLeaderId
    ? {
        ...(base.headOfSecurityAccount || {}),
        id: form.safetyLeaderId,
        personName: form.safetyLeaderLabel,
      }
    : base.headOfSecurityAccount;
  base.taskItemList = maintItems.value;
  base.riskList = riskList.value;
  base.manHourList = manHourList.value.map(row => ({
    ...row,
    manHour: row.manHour === '' ? null : Number(row.manHour),
  }));

  const scheduleStart = parseDisplayDatetime(form.planStartTime);
  const scheduleEnd = parseDisplayDatetime(form.planEndTime);
  if (scheduleStart) {
    base.scheduleStartDate = scheduleStart;
  }
  if (scheduleEnd) {
    base.scheduleEndDate = scheduleEnd;
  }
  const maintTaskStartDate = parseDisplayDatetime(form.actualStartTime);
  const maintTaskEndDate = parseDisplayDatetime(form.actualEndTime);
  if (maintTaskStartDate) {
    base.maintTaskStartDate = maintTaskStartDate;
  }
  if (maintTaskEndDate) {
    base.maintTaskEndDate = maintTaskEndDate;
  }
  return base;
};

/** 转交：打开维修人多选，与旧版 eqtrepairdetail clickChange 一致 */
const onTransfer = () => {
  if (!canShowTransfer.value) {
    return;
  }
  if (!orgId.value) {
    uni.showToast({ title: $t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  transferPickerShow.value = true;
};

const onTransferConfirm = async users => {
  transferPickerShow.value = false;
  if (!taskId.value || isTransferring.value) {
    return;
  }
  const selectedUsers = (users || []).filter(item => item?.id);
  if (!selectedUsers.length) {
    uni.showToast({
      title: $t('device.repairTaskValidateMaintainer'),
      icon: 'none',
    });
    return;
  }
  const currentList = taskDetail.value?.accountList || [];
  if (!hasRepairAccountListChanged(currentList, selectedUsers)) {
    return;
  }
  isTransferring.value = true;
  uni.showLoading({ title: $t('device.repairTaskSaving'), mask: true });
  try {
    const res = await API.repair.changeRepairTaskPersons({
      id: taskId.value,
      employeeIds: selectedUsers.map(item => item.id),
    });
    if (res?.status === 'success') {
      uni.setStorageSync(REPAIR_LIST_REFRESH_KEY, true);
      uni.showToast({
        title: $t('device.repairTransferSuccess'),
        icon: 'success',
      });
      await fetchDetail();
      return;
    }
    throw new Error(res?.message || 'transfer failed');
  } catch (error) {
    console.error('[维修任务待执行] 转交失败:', error);
    uni.showToast({
      title: error?.message || error?.msg || $t('device.repairTransferFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isTransferring.value = false;
  }
};

const finishWorkflowSuccess = message => {
  uni.setStorageSync(REPAIR_LIST_REFRESH_KEY, true);
  uni.showToast({
    title: message || $t('device.repairTaskSaveSuccess'),
    icon: 'success',
  });
  setTimeout(() => uni.navigateBack(), 800);
};

/** 同意/发起：先保存业务数据再 actButtonByBtnID */
const persistTaskBeforeWorkflow = async () => {
  const payload = buildSubmitPayload();
  const res = await API.repair.updateRepairTask(taskId.value, payload);
  if (res?.status !== 'success') {
    throw new Error(res?.message || 'save failed');
  }
  taskDetail.value = { ...taskDetail.value, ...payload };
  return payload;
};

const submitRepairWorkflow = async ({ button, comment, handlers }) => {
  const task = buildSubmitPayload();
  const res = await actRepairWorkflowButton({
    button,
    workFlowDef: workFlowDef.value,
    task,
    comment,
    handlers,
  });
  if (res?.status !== 'success') {
    throw new Error(res?.message || 'workflow failed');
  }
  return res;
};

const onWorkflowApprove = async button => {
  if (isSubmitting.value || !button || !workFlowDef.value) {
    return;
  }
  if (getWorkflowActionKind(button.operateVal) !== 'approve') {
    return;
  }
  if (!validateBeforeSubmit()) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: $t('device.repairTaskSaving'), mask: true });
  try {
    await persistTaskBeforeWorkflow();
    await submitRepairWorkflow({ button });
    finishWorkflowSuccess(
      button.operateName || $t('device.repairTaskSaveSuccess')
    );
  } catch (error) {
    console.error('[维修任务待执行] 工作流提交失败:', error);
    uni.showToast({
      title:
        error?.message ||
        error?.msg ||
        $t('device.repairPendingExecSubmitPending'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

const onWorkflowRejectConfirm = async ({ button, comment }) => {
  if (isSubmitting.value || !button) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: $t('device.repairTaskSaving'), mask: true });
  try {
    await submitRepairWorkflow({ button, comment });
    finishWorkflowSuccess(
      button.operateName || $t('device.repairTaskSaveSuccess')
    );
  } catch (error) {
    console.error('[维修任务待执行] 退回失败:', error);
    uni.showToast({
      title: error?.message || $t('device.repairSubmitFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

const onWorkflowTransferConfirm = async ({ button, user }) => {
  if (isSubmitting.value || !button || !user?.id) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: $t('device.repairTaskSaving'), mask: true });
  try {
    await submitRepairWorkflow({
      button,
      handlers: [{ userIds: [user.id] }],
    });
    finishWorkflowSuccess(
      button.operateName || $t('device.repairTransferSuccess')
    );
  } catch (error) {
    console.error('[维修任务待执行] 转交失败:', error);
    uni.showToast({
      title: error?.message || $t('device.repairTransferFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

repairPendingExecutionPageApi.initRepairPendingExecutionPage =
  initRepairPendingExecutionPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const repairPendingExecutionPageApi = {};

export default {
  onLoad(options) {
    repairPendingExecutionPageApi.initRepairPendingExecutionPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
.rpe-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: $appBgColor;
  box-sizing: border-box;
}

.rpe-page--footer {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.rpe-loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.rpe-tabs {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  background-color: #ffffff;
  border-bottom: 1rpx solid $borderLightColor;
}

.rpe-tab {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.rpe-tab-txt {
  font-size: 30rpx;
  color: $selectColor;
  line-height: 42rpx;
}

.rpe-tab--active .rpe-tab-txt {
  color: $mainColor;
  font-weight: 600;
}

.rpe-tab--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 80rpx;
  height: 6rpx;
  background-color: $mainColor;
  border-radius: 6rpx 6rpx 0 0;
}

.rpe-tab--hover {
  opacity: 0.88;
}

.rpe-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.rpe-content {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
}

.rpe-summary {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.rpe-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
}

.rpe-section--gap {
  margin-top: 24rpx;
}

.rpe-section-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  box-sizing: border-box;
}

.rpe-section-head--hover {
  opacity: 0.92;
}

.rpe-section-title-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.rpe-section-bar {
  width: 6rpx;
  height: 28rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  flex-shrink: 0;
}

.rpe-section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.rpe-section-body {
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.rpe-section-body--completion {
  padding-bottom: 24rpx;
}

.rpe-field {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  min-height: 96rpx;
  padding: 24rpx 0;
  border-top: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.rpe-field--summary:first-child {
  border-top: none;
}

.rpe-field--hover {
  opacity: 0.92;
}

.rpe-field--select {
  min-height: 96rpx;
}

.rpe-field--block {
  flex-direction: column;
  align-items: stretch;
  gap: 16rpx;
}

.rpe-field-block-head {
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.rpe-field-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
}

.rpe-required {
  font-size: 28rpx;
  color: $errorColor;
  line-height: 40rpx;
  margin-right: 4rpx;
}

.rpe-field-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
  flex-shrink: 0;
}

.rpe-field-right {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}

.rpe-field-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
  word-break: break-all;
}

.rpe-field-value--multiline {
  text-align: left;
  line-height: 44rpx;
  width: 100%;
}

.rpe-field-value--empty {
  color: $textLighterColor;
}

.rpe-field-placeholder {
  font-size: 28rpx;
  color: $textLighterColor;
  line-height: 40rpx;
  text-align: right;
  word-break: break-all;
}

.rpe-field-value--filled {
  color: $textColor;
}

.rpe-risk-tag {
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
  background-color: #fff7e8;
  flex-shrink: 0;
}

.rpe-risk-tag--hover {
  opacity: 0.9;
}

.rpe-risk-tag-txt {
  font-size: 24rpx;
  color: #ff8f1f;
  line-height: 34rpx;
}

.rpe-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
}

.rpe-input-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.rpe-completion-input {
  width: 100%;
  min-height: 200rpx;
  padding: 20rpx;
  border-radius: 12rpx;
  background-color: #f6f8fb;
  box-sizing: border-box;
}

.rpe-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 44rpx;
  box-sizing: border-box;
}

.rpe-textarea-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.rpe-media-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
  margin-top: 20rpx;
}

.rpe-media-btn {
  flex: 1;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  height: 72rpx;
  border-radius: 36rpx;
  background: linear-gradient(90deg, #e8f3ff 0%, #f0f7ff 100%);
}

.rpe-media-btn--hover {
  opacity: 0.9;
}

.rpe-media-btn-txt {
  font-size: 26rpx;
  color: $mainColor;
  line-height: 36rpx;
}

.rpe-images {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 16rpx;
}

.rpe-image-wrap {
  position: relative;
  width: 160rpx;
  height: 160rpx;
}

.rpe-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background-color: #f0f0f0;
}

.rpe-image-del {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.rpe-maint-section {
  margin-top: 24rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
}

.rpe-maint-bar {
  padding: 28rpx 24rpx;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  box-sizing: border-box;
}

.rpe-maint-bar-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 12rpx;
}

.rpe-maint-bar-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.rpe-maint-bar-count {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.rpe-maint-add-btn {
  flex-shrink: 0;
  padding: 12rpx 20rpx;
  border-radius: 8rpx;
  background-color: $mainColor;
}

.rpe-maint-add-btn--hover {
  opacity: 0.92;
}

.rpe-maint-add-btn-txt {
  font-size: 24rpx;
  color: #ffffff;
  line-height: 34rpx;
  white-space: nowrap;
}

.rpe-maint-list {
  padding: 0 24rpx 16rpx;
  box-sizing: border-box;
}

.rpe-maint-card {
  padding: 20rpx 0;
  border-top: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.rpe-maint-card-field {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  min-height: 88rpx;
  box-sizing: border-box;
}

.rpe-maint-card-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
}

.rpe-maint-card-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
  flex-shrink: 0;
}

.rpe-maint-card-input-row {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.rpe-maint-card-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
}

.rpe-maint-card-trash {
  flex-shrink: 0;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rpe-maint-card-trash--hover {
  opacity: 0.85;
}

.rpe-material-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  padding: 12rpx 0;
  box-sizing: border-box;
}

.rpe-material-del {
  flex-shrink: 0;
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rpe-material-del--hover {
  opacity: 0.85;
}

.rpe-material-input {
  flex: 1;
  min-width: 0;
  height: 72rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  color: $textColor;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.rpe-material-qty {
  width: 180rpx;
  flex-shrink: 0;
  height: 72rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  color: $textColor;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.rpe-add-material {
  display: block;
  margin-top: 8rpx;
  font-size: 28rpx;
  color: $mainColor;
  line-height: 40rpx;
}

.rpe-add-material--hover {
  opacity: 0.9;
}

.rpe-manhour-section {
  margin-top: 24rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
}

.rpe-manhour-bar {
  padding: 28rpx 24rpx;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.rpe-manhour-bar-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.rpe-manhour-body {
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.rpe-scroll-bottom {
  height: 32rpx;
}

.rpe-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 24rpx calc(16rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.rpe-footer-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.rpe-footer-btn--ghost {
  background-color: #ffffff;
  border: 2rpx solid $mainColor;
}

.rpe-footer-btn--primary {
  background-color: $mainColor;
  border: 2rpx solid $mainColor;
}

.rpe-footer-btn--active {
  opacity: 0.92;
}

.rpe-footer-btn-txt {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  line-height: 42rpx;
}

.rpe-footer-btn-txt--ghost {
  color: $mainColor;
  font-weight: 500;
}
</style>
