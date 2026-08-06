<template>
  <view class="ar-page ar-page--footer">
    <custom-nav-bar
      :title="pageTitle"
      :show-back="true"
      :bg-color="REPAIR_THEME.navBg"
      :tint-color="REPAIR_THEME.navTint"
      :blur="false"
    />

    <scroll-view class="ar-scroll" scroll-y :show-scrollbar="false">
      <view class="ar-content ar-content--value-left">
        <!-- 隐患信息 -->
        <view class="ar-section">
          <view
            class="ar-section-head"
            hover-class="ar-section-head--hover"
            :hover-stay-time="100"
            @click="hazardSectionExpanded = !hazardSectionExpanded"
          >
            <view class="ar-section-title-wrap">
              <view class="ar-section-bar" />
              <text class="ar-section-title">{{
                $t('repair.repairTaskHazardSection')
              }}</text>
            </view>
            <u-icon
              :name="hazardSectionExpanded ? 'arrow-up' : 'arrow-down'"
              size="32rpx"
              color="#000000"
            />
          </view>

          <view v-if="hazardSectionExpanded" class="ar-section-body">
            <view
              class="ar-field"
              :class="{
                'ar-field--select': !createdTaskId,
                'ar-field--link': createdTaskId && form.bugReportId,
              }"
              :hover-class="
                !createdTaskId || form.bugReportId ? 'ar-field--hover' : ''
              "
              :hover-stay-time="100"
              @click="onSelectBugReport"
            >
              <text class="ar-field-label">{{
                $t('repair.repairTaskBugNo')
              }}</text>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{
                    'ar-field-value--filled': form.bugReportLabel,
                    'ar-field-value--link': createdTaskId && form.bugReportId,
                  }"
                >
                  {{ form.bugReportLabel || '' }}
                </text>
                <u-icon
                  v-if="!createdTaskId"
                  name="arrow-right"
                  size="28rpx"
                  :color="REPAIR_THEME.iconMuted"
                />
              </view>
            </view>

            <view class="ar-field ar-field--equipment">
              <view class="ar-field-label-row">
                <text class="ar-required">*</text>
                <text class="ar-field-label">{{
                  $t('repair.repairTaskEquipment')
                }}</text>
              </view>
              <view v-if="createdTaskId" class="ar-field-value-wrap">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.equipmentLabel }"
                >
                  {{
                    form.equipmentLabel ||
                    $t('repair.repairTaskEquipmentPlaceholder')
                  }}
                </text>
              </view>
              <view v-else class="ar-field-value-wrap">
                <view
                  class="ar-field-select"
                  hover-class="ar-field--hover"
                  :hover-stay-time="100"
                  @click="onSelectEquipment"
                >
                  <text
                    class="ar-field-placeholder"
                    :class="{ 'ar-field-value--filled': form.equipmentLabel }"
                  >
                    {{
                      form.equipmentLabel ||
                      $t('repair.repairTaskEquipmentPlaceholder')
                    }}
                  </text>
                </view>
                <view
                  class="ar-scan-btn"
                  hover-class="ar-scan-btn--hover"
                  :hover-stay-time="100"
                  @click.stop="onScanEquipment"
                >
                  <image
                    class="ar-scan-icon"
                    src="/static/image/hidden-danger-manage/scan-code.png"
                    mode="aspectFit"
                  />
                </view>
              </view>
            </view>

            <view class="ar-field ar-field--block">
              <view class="ar-field-block-head">
                <view class="ar-field-label-row">
                  <text class="ar-required">*</text>
                  <text class="ar-field-label">{{
                    $t('repair.repairTaskMaintDesc')
                  }}</text>
                </view>
                <repair-risk-control-entry
                  :added="riskList.length > 0"
                  @click="onRiskControl"
                />
              </view>
              <textarea
                v-model="form.maintDesc"
                class="ar-textarea"
                :placeholder="$t('common.maxLength200')"
                placeholder-class="ar-textarea-ph"
                maxlength="200"
                :show-confirm-bar="false"
                :auto-height="false"
              />
            </view>
          </view>
        </view>

        <!-- 维修信息 -->
        <view class="ar-section ar-section--gap">
          <view
            class="ar-section-head"
            hover-class="ar-section-head--hover"
            :hover-stay-time="100"
            @click="repairSectionExpanded = !repairSectionExpanded"
          >
            <view class="ar-section-title-wrap">
              <view class="ar-section-bar" />
              <text class="ar-section-title">{{
                $t('repair.repairTaskRepairSection')
              }}</text>
            </view>
            <u-icon
              :name="repairSectionExpanded ? 'arrow-up' : 'arrow-down'"
              size="32rpx"
              color="#000000"
            />
          </view>

          <view v-if="repairSectionExpanded" class="ar-section-body">
            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="openInOutPicker"
            >
              <text class="ar-field-label">{{
                $t('repair.repairTaskInOut')
              }}</text>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.inOutLabel }"
                >
                  {{ form.inOutLabel || $t('common.pleaseSelect') }}
                </text>
                <u-icon
                  name="arrow-right"
                  size="28rpx"
                  :color="REPAIR_THEME.iconMuted"
                />
              </view>
            </view>

            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="onSelectDepartment"
            >
              <view class="ar-field-label-row">
              <text
                v-if="isRepairExternalEntrust(form.inOutValue)"
                class="ar-required"
                >*</text
              >
                <text class="ar-field-label">{{
                  $t('repair.repairTaskServiceDept')
                }}</text>
              </view>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.serviceDeptLabel }"
                >
                  {{ form.serviceDeptLabel || $t('common.pleaseSelect') }}
                </text>
                <u-icon
                  name="arrow-right"
                  size="28rpx"
                  :color="REPAIR_THEME.iconMuted"
                />
              </view>
            </view>

            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="openSpecialtyPicker"
            >
              <text class="ar-field-label">{{
                $t('repair.repairTaskSpecialty')
              }}</text>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.specialtyLabel }"
                >
                  {{ form.specialtyLabel || $t('common.pleaseSelect') }}
                </text>
                <u-icon
                  name="arrow-right"
                  size="28rpx"
                  :color="REPAIR_THEME.iconMuted"
                />
              </view>
            </view>

            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="onSelectMaintainer"
            >
              <view class="ar-field-label-row">
                <text v-if="form.inOutValue === 'NEIBU'" class="ar-required"
                  >*</text
                >
                <text class="ar-field-label">{{
                  $t('repair.repairTaskMaintainer')
                }}</text>
              </view>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.maintainerLabel }"
                >
                  {{ form.maintainerLabel || $t('common.pleaseSelect') }}
                </text>
                <u-icon
                  name="arrow-right"
                  size="28rpx"
                  :color="REPAIR_THEME.iconMuted"
                />
              </view>
            </view>

            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="onSelectSafetyLeader"
            >
              <text class="ar-field-label">{{
                $t('repair.repairTaskSafetyLeader')
              }}</text>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.safetyLeaderLabel }"
                >
                  {{ form.safetyLeaderLabel || $t('common.pleaseSelect') }}
                </text>
                <u-icon
                  name="arrow-right"
                  size="28rpx"
                  :color="REPAIR_THEME.iconMuted"
                />
              </view>
            </view>

            <view class="ar-field">
              <text class="ar-field-label">{{
                $t('repair.repairTaskCooperateStaff')
              }}</text>
              <input
                v-model="form.cooperateStaff"
                class="ar-input"
                type="text"
                maxlength="20"
                :placeholder="$t('repair.repairTaskCooperateStaffPh')"
                placeholder-class="ar-input-ph"
              />
            </view>

            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="openDatetimePicker('planStartTime')"
            >
              <text class="ar-field-label">{{
                $t('repair.repairTaskPlanStart')
              }}</text>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.planStartTime }"
                >
                  {{ form.planStartTime || $t('common.pleaseSelect') }}
                </text>
                <u-icon
                  name="arrow-right"
                  size="28rpx"
                  :color="REPAIR_THEME.iconMuted"
                />
              </view>
            </view>

            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="openDatetimePicker('planEndTime')"
            >
              <text class="ar-field-label">{{
                $t('repair.repairTaskPlanEnd')
              }}</text>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.planEndTime }"
                >
                  {{ form.planEndTime || $t('common.pleaseSelect') }}
                </text>
                <u-icon
                  name="arrow-right"
                  size="28rpx"
                  :color="REPAIR_THEME.iconMuted"
                />
              </view>
            </view>
          </view>
        </view>

        <!-- 保养项目列表 -->
        <view class="ar-maint-section">
          <view class="ar-maint-bar">
            <view class="ar-maint-bar-left">
              <text class="ar-maint-bar-title">{{
                $t('repair.repairTaskMaintItemList')
              }}</text>
              <text class="ar-maint-bar-count">{{ maintItemCountText }}</text>
            </view>
            <view
              class="ar-maint-add-btn"
              hover-class="ar-maint-add-btn--hover"
              :hover-stay-time="100"
              @click="onAddMaintItems"
            >
              <text class="ar-maint-add-btn-txt">{{
                $t('repair.repairTaskSelectMaintItems')
              }}</text>
            </view>
          </view>

          <view v-if="maintItems.length" class="ar-maint-list">
            <view
              v-for="item in maintItems"
              :key="item.localKey"
              class="ar-maint-item"
              hover-class="ar-maint-item--hover"
              :hover-stay-time="100"
              @click="onEditMaintItem(item)"
            >
              <view class="ar-maint-item-main">
                <text class="ar-maint-item-name">{{ item.itemName }}</text>
                <text v-if="item.qaStandard" class="ar-maint-item-sub">{{
                  item.qaStandard
                }}</text>
                <text class="ar-maint-item-meta">
                  {{ $t('repair.repairTaskMaintItemWorkerCount') }}
                  {{ item.workerCount || '1' }} ·
                  {{ $t('repair.repairTaskMaintItemWorkHour') }}
                  {{ item.workHour || '—' }}
                  <template
                    v-if="item.taskMaterialList && item.taskMaterialList.length"
                  >
                    · {{ item.taskMaterialList.length
                    }}{{ $t('repair.repairTaskMaintItemMaterialUnit') }}
                  </template>
                </text>
              </view>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="REPAIR_THEME.iconMuted"
              />
            </view>
          </view>
        </view>

        <view class="ar-scroll-bottom" />
      </view>
    </scroll-view>

    <repair-workflow-footer
      v-if="showWorkflowFooter"
      :workflow-buttons="workflowButtons"
      @workflow-click="onWorkflowApprove"
      @reject-confirm="onWorkflowRejectConfirm"
      @transfer-confirm="onWorkflowTransferConfirm"
    />
    <view v-else class="ar-footer">
      <view
        class="ar-footer-btn"
        hover-class="ar-footer-btn--active"
        :hover-stay-time="100"
        @click="onSave"
      >
        <text class="ar-footer-btn-txt">{{ $t('common.save') }}</text>
      </view>
    </view>

    <app-date-time-picker
      v-model:show="datetimePickerShow"
      v-model="datetimePickerValue"
      mode="datetime"
      value-type="timestamp"
      @confirm="onDatetimeConfirm"
    />

    <u-picker
      :show="inOutPickerShow"
      :columns="inOutPickerColumns"
      key-name="label"
      @confirm="onInOutConfirm"
      @cancel="inOutPickerShow = false"
      @close="inOutPickerShow = false"
    />

    <u-picker
      :show="specialtyPickerShow"
      :columns="specialtyPickerColumns"
      key-name="label"
      @confirm="onSpecialtyConfirm"
      @cancel="specialtyPickerShow = false"
      @close="specialtyPickerShow = false"
    />

    <repair-task-item-popup
      :show="maintItemPopupShow"
      :edit-item="editingMaintItem"
      :material-select-tick="materialSelectTick"
      @close="onCloseMaintItemPopup"
      @save="onSaveMaintItem"
      @delete="onDeleteMaintItem"
    />

    <org-account-picker-popup
      :show="safetyLeaderPickerShow"
      :default-user="safetyLeaderDefaultUser"
      @close="safetyLeaderPickerShow = false"
      @confirm="onSafetyLeaderConfirm"
    />

    <org-account-picker-popup
      :show="maintainerPickerShow"
      :title="$t('repair.repairTaskMaintainer')"
      multiple
      :default-user="maintainerDefaultUsers"
      :dep-uuid="maintainerFilterDepUuid"
      :dep-id="maintainerFilterDepId"
      @close="maintainerPickerShow = false"
      @confirm="onMaintainerConfirm"
    />

    <service-dept-picker-popup
      :show="serviceDeptPickerShow"
      :mode="serviceDeptPickerMode"
      :selected-id="form.serviceDeptId"
      @close="serviceDeptPickerShow = false"
      @confirm="onServiceDeptConfirm"
    />

    <!-- 派工二次选人：对齐 Imom nextNode operator -->
    <repair-next-handler-popup
      :show="nextHandlerPopupShow"
      :title="nextHandlerTitle"
      :nodes="nextHandlerNodes"
      :need-comment="nextHandlerNeedComment"
      :comment-only="nextHandlerCommentOnly"
      @close="onNextHandlerClose"
      @confirm="onNextHandlerConfirm"
    />
  </view>
  <custom-global-modal />
</template>

<script setup>

import { REPAIR_THEME } from './utils/repair-theme.js';
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { AppDateTimePicker } from '@/components/common/date-picker';
import {
  formatDisplayDatetime,
  parseDisplayDatetime,
} from './utils/repair-list-format.js';
import RepairTaskItemPopup from './components/repair-task-item-popup.vue';
import OrgAccountPickerPopup from './components/org-account-picker-popup.vue';
import ServiceDeptPickerPopup from './components/service-dept-picker-popup.vue';
import RepairRiskControlEntry from './components/repair-risk-control-entry.vue';
import RepairWorkflowFooter from './components/repair-workflow-footer.vue';
import {
  consumeRiskControlSelection,
  openRiskControlEdit,
} from './utils/risk-control-nav.js';
import { REPAIR_LIST_REFRESH_KEY } from './utils/repair-list-constants.js';
import {
  REPAIR_ENTRUST_EXTERNAL,
  isRepairExternalEntrust,
} from './utils/repair-info-constants.js';
import { getCurrentAccountId } from './utils/repair-task-transfer.js';
import {
  actRepairWorkflowButton,
  fetchRepairTaskWorkflow,
  getWorkflowActionKind,
  getWorkflowButtons,
  isDispatchWorkflowButton,
  resolveRepairDispatchNextStep,
} from './utils/repair-workflow.js';
import { resolveRepairApiErrorMessage } from './utils/repair-api-error.js';
import RepairNextHandlerPopup from './components/repair-next-handler-popup.vue';

const { t } = useI18n();

// 与 select-equitment 页写入的 key 一致，复用设备选择能力
const EQUIPMENT_SELECTION_KEY = 'hiddenDangerEquipmentSelection';
// 与 select-bug-repair 页写入的 key 一致，回传隐患单号选择结果
const BUG_REPORT_SELECTION_KEY = 'repairTaskBugReportSelection';

const userStore = userInfoStore();
const userInfo = userStore.userInfo;
const orgId = computed(
  () => userInfo?.currentOrgId || userInfo?.orgUnit?.id || ''
);

const hazardSectionExpanded = ref(true);
const repairSectionExpanded = ref(true);
const isSubmitting = ref(false);
/** 保存成功后进入编辑态，底栏切换为工作流按钮（对齐归档 from: add → edit） */
const createdTaskId = ref('');
const taskDetail = ref(null);
const workFlowDef = ref(null);
const pendingDispatchButton = ref(null);
const nextHandlerPopupShow = ref(false);
const nextHandlerNodes = ref([]);
const nextHandlerNeedComment = ref(false);
const nextHandlerCommentOnly = ref(false);
const nextHandlerTitle = ref('');
/** 维修项目列表，与后端 taskItemList 字段对齐 */
const maintItems = ref([]);
const maintItemPopupShow = ref(false);
const editingMaintItem = ref(null);
const materialSelectTick = ref(0);

const selectedEquipment = ref(null);
/** 维修人多选列表，与后端 accountList 对齐 */
const maintainerList = ref([]);
/** 风险控制列表，字段与后端 riskList / dangerWorkRiskList 对齐 */
const riskList = ref([]);

const form = reactive({
  bugReportLabel: '',
  bugReportId: '',
  equipmentLabel: '',
  equipmentId: '',
  maintDesc: '',
  inOutLabel: '',
  inOutValue: '',
  serviceDeptLabel: '',
  serviceDeptId: '',
  serviceDeptUuid: '',
  specialtyLabel: '',
  specialtyValue: null,
  maintainerLabel: '',
  safetyLeaderLabel: '',
  safetyLeaderId: '',
  cooperateStaff: '',
  planStartTime: '',
  planEndTime: '',
});

const maintItemCountText = computed(() => {
  return t('repair.repairTaskMaintItemAdded', {
    count: maintItems.value.length,
  });
});

/** 保存前：新建标题；保存后：待派工标题（对齐归档 disTitle） */
const pageTitle = computed(() =>
  createdTaskId.value
    ? t('repair.repairInfoTitleDispatch')
    : t('repair.repairTaskAddTitle')
);

const workflowButtons = computed(() => getWorkflowButtons(workFlowDef.value));

/** 保存成功且已拉到节点按钮后，底栏切换为派工等工作流按钮 */
const showWorkflowFooter = computed(
  () => !!createdTaskId.value && (workflowButtons.value || []).length > 0
);

const datetimePickerShow = ref(false);
const datetimePickerValue = ref(Date.now());
const datetimePickerField = ref('');
const inOutPickerShow = ref(false);
const specialtyPickerShow = ref(false);
const safetyLeaderPickerShow = ref(false);
const maintainerPickerShow = ref(false);
const serviceDeptPickerShow = ref(false);

const IN_OUT_OPTIONS = [
  { value: 'NEIBU', label: t('repair.repairInOutInternal') },
  { value: REPAIR_ENTRUST_EXTERNAL, label: t('repair.repairInOutExternal') },
];
const inOutPickerColumns = [IN_OUT_OPTIONS];

const SPECIALTY_OPTIONS = [
  { value: '', label: t('repair.repairTaskSpecialtyAny') },
  { value: 'JIXIE', label: t('repair.hazardStatMechanical') },
  { value: 'GONGYI', label: t('repair.hazardStatProcess') },
  { value: 'DIANQI', label: t('repair.repairTaskSpecialtyElectrical') },
  { value: 'OTHER', label: t('repair.hazardStatOther') },
];
const specialtyPickerColumns = [SPECIALTY_OPTIONS];

/** 安全负责人弹框回显：有 id 时传对象供选择器勾选 */
/** 内部走部门树，外部走供应商列表（与旧版 repairinfo 一致） */
const serviceDeptPickerMode = computed(() =>
  isRepairExternalEntrust(form.inOutValue) ? 'supplier' : 'dept'
);

/** 内部且已选部门时，维修人按部门过滤；未选部门则展示全员 */
const maintainerFilterDepUuid = computed(() =>
  form.inOutValue === 'NEIBU' ? form.serviceDeptUuid || '' : ''
);
const maintainerFilterDepId = computed(() =>
  form.inOutValue === 'NEIBU' ? form.serviceDeptId || '' : ''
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

/** 维修人弹框回显：多选传数组 */
const maintainerDefaultUsers = computed(() => maintainerList.value.slice());

const syncMaintainerLabel = () => {
  form.maintainerLabel = maintainerList.value
    .map(row => row.personName || row.name || '')
    .filter(Boolean)
    .join(',');
};

const onSelectBugReport = () => {
  // 保存后已是待派工：不可改绑隐患；有 id 可查看详情
  if (createdTaskId.value) {
    if (form.bugReportId) {
      uni.navigateTo({
        url: `/pages/hidden-danger-manage/hidden-danger-information?id=${form.bugReportId}`,
        fail: () => {
          showNoticeModal({
            title: t('repair.repairTaskOpenBugDetailFail'),
            icon: 'none',
          });
        },
      });
    }
    return;
  }
  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  const selectedId = form.bugReportId || '';
  uni.navigateTo({
    url: `/pages/repair/select-bug-repair?orgId=${orgId.value}&selectedId=${selectedId}`,
    fail: () => {
      showNoticeModal({
        title: t('repair.repairTaskOpenBugNoFail'),
        icon: 'none',
      });
    },
  });
};

const onSelectEquipment = () => {
  // 保存后已是待派工单：设备不可改选
  if (createdTaskId.value) {
    return;
  }
  const selectedId = selectedEquipment.value?.id || '';
  uni.navigateTo({
    url: `/pages/hidden-danger-manage/select-equitment?orgId=${orgId.value}&selectedId=${selectedId}`,
    fail: () => {
      showNoticeModal({
        title: t('repair.repairTaskOpenEquipmentFail'),
        icon: 'none',
      });
    },
  });
};

const consumeEquipmentSelection = () => {
  const selection = uni.getStorageSync(EQUIPMENT_SELECTION_KEY);
  if (!selection) {
    return;
  }
  uni.removeStorageSync(EQUIPMENT_SELECTION_KEY);
  const item = selection.item || selection;
  const label = selection.label || '';
  if (!item && !label) {
    return;
  }
  selectedEquipment.value = item;
  form.equipmentLabel = label || item.name || '';
  form.equipmentId = item.id || '';
};

const formatEquipmentLabelFromBug = equipment => {
  const code = equipment?.code || '';
  const name = equipment?.name || '';
  if (code && name) {
    return `【${code}】${name}`;
  }
  return code || name || '';
};

/** 从隐患选择页回传：填充单号，并尽量带出设备与症状说明 */
const consumeBugReportSelection = () => {
  const selection = uni.getStorageSync(BUG_REPORT_SELECTION_KEY);
  if (!selection) {
    return;
  }
  uni.removeStorageSync(BUG_REPORT_SELECTION_KEY);
  const item = selection.item;
  if (!item) {
    return;
  }
  form.bugReportId = item.id || '';
  form.bugReportLabel =
    selection.label || item.code || item.exceptionFaultCode || '';
  const equipment = item.equipment;
  if (equipment?.id) {
    selectedEquipment.value = equipment;
    form.equipmentId = equipment.id;
    form.equipmentLabel =
      formatEquipmentLabelFromBug(equipment) || form.equipmentLabel;
  }
  const symptom = item.description || item.bugDesc || item.remark || '';
  if (symptom && !form.maintDesc.trim()) {
    form.maintDesc = symptom;
  }
};

function refreshAddRepairPage() {
  consumeBugReportSelection();
  consumeEquipmentSelection();
  const riskSelection = consumeRiskControlSelection();
  if (riskSelection) {
    riskList.value = riskSelection;
  }
  if (uni.getStorageSync('repairTaskMaterialSelection')) {
    materialSelectTick.value += 1;
  }
}

const onScanEquipment = () => {
  if (createdTaskId.value) {
    return;
  }
  // uni.navigateTo({
  //   url: '/pages/mine/scan/code',
  //   fail: () => {
  //     showNoticeModal({ title: t('repair.repairTaskScanPending'), icon: 'none' });
  //   },
  // });

  uni.scanCode({
    scanType: ['qrCode'],
    success: async res => {
      console.log(res.result);
      const data = await API.shiftHandover.getChildEquipmentsOfTreeNode(
        buildEquipmentParams(res.result)
      );
      const rows = Array.isArray(data?.data) ? data.data : [];

      if (rows.length > 0) {
        selectedEquipment.value = rows[0];
        form.equipmentLabel = rows[0].name;
        form.equipmentId = rows[0].id;
      }
    },
    fail: error => {
      showNoticeModal({ title: error.errMsg, icon: 'none' });
    },
  });
};

const onRiskControl = () => {
  openRiskControlEdit(riskList.value, {
    failToast: t('repair.repairTaskRiskOpenFail'),
  });
};

const openInOutPicker = () => {
  inOutPickerShow.value = true;
};

const onInOutConfirm = e => {
  const item = e?.value?.[0];
  if (item && typeof item === 'object') {
    const prevInOut = form.inOutValue;
    form.inOutLabel = item.label;
    form.inOutValue = item.value;
    if (prevInOut !== item.value) {
      form.serviceDeptLabel = '';
      form.serviceDeptId = '';
      form.serviceDeptUuid = '';
      // 对齐归档 setDictionary：切换内外部时清空维修人
      maintainerList.value = [];
      syncMaintainerLabel();
    }
  }
  inOutPickerShow.value = false;
};

const onSelectDepartment = () => {
  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  if (!form.inOutValue) {
    showNoticeModal({
      title: t('repair.repairTaskSelectInOutFirst'),
      icon: 'none',
    });
    return;
  }
  serviceDeptPickerShow.value = true;
};

const onServiceDeptConfirm = dept => {
  if (dept) {
    const nextId = dept.id || '';
    // 对齐归档 selDepartment：换部门后清空已选维修人
    if (String(nextId) !== String(form.serviceDeptId)) {
      maintainerList.value = [];
      syncMaintainerLabel();
    }
    form.serviceDeptId = nextId;
    form.serviceDeptLabel = dept.name || '';
    form.serviceDeptUuid = dept.uuid || '';
  }
  serviceDeptPickerShow.value = false;
};

const openSpecialtyPicker = () => {
  specialtyPickerShow.value = true;
};

const onSpecialtyConfirm = e => {
  const item = e?.value?.[0];
  if (item && typeof item === 'object') {
    form.specialtyLabel = item.label;
    form.specialtyValue = item.value ? item.value : null;
  }
  specialtyPickerShow.value = false;
};

const onSelectMaintainer = () => {
  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  maintainerPickerShow.value = true;
};

const onMaintainerConfirm = users => {
  maintainerList.value = (users || [])
    .filter(user => user && user.id)
    .map(user => ({
      id: user.id,
      personName: user.personName || user.name || '',
      name: user.personName || user.name || '',
    }));
  syncMaintainerLabel();
  maintainerPickerShow.value = false;
};

const onSelectSafetyLeader = () => {
  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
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
  const parsed = parseDisplayDatetime(form[field]);
  datetimePickerValue.value = parsed ?? Date.now();
  datetimePickerShow.value = true;
};

const onDatetimeConfirm = e => {
  const ts = e?.value ?? datetimePickerValue.value;
  const text = formatDisplayDatetime(ts);
  if (datetimePickerField.value === 'planStartTime') {
    form.planStartTime = text;
  } else if (datetimePickerField.value === 'planEndTime') {
    form.planEndTime = text;
  }
  datetimePickerShow.value = false;
};

/** 打开维修项目弹框：新增模式 */
const onAddMaintItems = () => {
  editingMaintItem.value = null;
  maintItemPopupShow.value = true;
};

/** 点击已添加项目进入编辑 */
const onEditMaintItem = item => {
  editingMaintItem.value = item;
  maintItemPopupShow.value = true;
};

const onCloseMaintItemPopup = () => {
  maintItemPopupShow.value = false;
  editingMaintItem.value = null;
};

/** 弹框保存：新增或更新列表项 */
const onSaveMaintItem = item => {
  const idx = maintItems.value.findIndex(row => row.localKey === item.localKey);
  if (idx >= 0) {
    maintItems.value.splice(idx, 1, item);
  } else {
    maintItems.value.push(item);
  }
  onCloseMaintItemPopup();
};

/** 弹框内删除整项维修项目 */
const onDeleteMaintItem = ({ localKey }) => {
  maintItems.value = maintItems.value.filter(row => row.localKey !== localKey);
  onCloseMaintItemPopup();
};

const validateForm = () => {
  if (!form.equipmentId && !form.equipmentLabel) {
    showNoticeModal({
      title: t('repair.repairTaskValidateEquipment'),
      icon: 'none',
    });
    return false;
  }
  if (!String(form.maintDesc || '').trim()) {
    showNoticeModal({
      title: t('repair.repairTaskValidateMaintDesc'),
      icon: 'none',
    });
    return false;
  }
  if (!form.inOutValue) {
    showNoticeModal({
      title: t('repair.repairTaskValidateInOut'),
      icon: 'none',
    });
    return false;
  }
  // 对齐归档：内部校验维修人，外部（委外）不强制；外部须选服务单位
  if (isRepairExternalEntrust(form.inOutValue) && !form.serviceDeptId) {
    showNoticeModal({
      title: t('repair.repairTaskValidateSupplier'),
      icon: 'none',
    });
    return false;
  }
  if (form.inOutValue === 'NEIBU' && !maintainerList.value.length) {
    showNoticeModal({
      title: t('repair.repairTaskValidateMaintainer'),
      icon: 'none',
    });
    return false;
  }
  const scheduleStart = parseDisplayDatetime(form.planStartTime);
  const scheduleEnd = parseDisplayDatetime(form.planEndTime);
  if (
    scheduleStart != null &&
    scheduleEnd != null &&
    scheduleStart >= scheduleEnd
  ) {
    showNoticeModal({
      title: t('common.endTimeAfterStartTime'),
      icon: 'none',
    });
    return false;
  }
  return true;
};

/** 组装新建维修单 payload，与旧版 eqtrepairdetail submitXinjianTask 一致 */
const buildCreatePayload = () => {
  const scheduleStart = parseDisplayDatetime(form.planStartTime);
  const scheduleEnd = parseDisplayDatetime(form.planEndTime);
  const payload = {
    status: 'XINJIAN',
    taskType: 'WEIXIU',
    orgId: orgId.value,
    maintDesc: String(form.maintDesc || '').trim(),
    entrustType: form.inOutValue,
    major: form.specialtyValue || null,
    cooperateWithStaff: form.cooperateStaff || '',
    accountNames: maintainerList.value
      .map(row => row.personName || row.name || '')
      .filter(Boolean)
      .join(','),
    scheduleStartDate: scheduleStart,
    scheduleEndDate: scheduleEnd,
    taskItemList: maintItems.value,
    riskList: riskList.value,
    accountList: maintainerList.value.map(row => ({
      id: row.id,
      personName: row.personName || row.name || '',
    })),
    // 登录态主键为 accountId（与归档 Util.getCurUser().userId 对应），勿只用 userId/id
    leaderAccount: {
      id: getCurrentAccountId(userInfo),
      personName:
        userInfo?.accountName ||
        userInfo?.userName ||
        userInfo?.name ||
        userInfo?.personName ||
        '',
    },
    attachmentPackage: {
      id: null,
      orgId: orgId.value,
      attachments: [],
    },
  };

  if (selectedEquipment.value) {
    payload.equipment = selectedEquipment.value;
  } else if (form.equipmentId) {
    payload.equipment = { id: form.equipmentId };
  }

  if (form.bugReportId) {
    payload.bugReport = { id: form.bugReportId, code: form.bugReportLabel };
  }

  if (form.safetyLeaderId) {
    payload.headOfSecurityAccount = {
      id: form.safetyLeaderId,
      personName: form.safetyLeaderLabel,
    };
  }

  if (form.inOutValue === 'NEIBU' && form.serviceDeptId) {
    payload.department = {
      id: form.serviceDeptId,
      name: form.serviceDeptLabel,
      uuid: form.serviceDeptUuid || null,
    };
  } else if (isRepairExternalEntrust(form.inOutValue) && form.serviceDeptId) {
    payload.supplier = { id: form.serviceDeptId, name: form.serviceDeptLabel };
  }

  return payload;
};

/**
 * 保存成功后：拉取详情与工作流，底栏切换为节点1按钮（通常为派工）
 * 对齐归档 submitXinjian → from=edit → getDetail → getMenuWorkFlow
 * 本用例要求「按钮切换」可见，故不自动 click 派工
 */
const enterEditModeAfterCreate = async created => {
  const id = created?.id;
  if (!id || !orgId.value) {
    return;
  }
  createdTaskId.value = String(id);
  try {
    const detailRes = await API.repair.getRepairTaskDetail(id);
    const task = detailRes?.data ?? detailRes;
    if (!task?.id) {
      return;
    }
    taskDetail.value = task;
    workFlowDef.value = await fetchRepairTaskWorkflow({
      task,
      orgId: orgId.value,
    });
  } catch (error) {
    console.error('[新建维修单] 加载工作流失败:', error);
    workFlowDef.value = null;
    showNoticeModal({
      title: resolveRepairApiErrorMessage(
        error,
        t('repair.repairTaskLoadDetailFail')
      ),
      icon: 'none',
    });
  }
};

const finishAfterWorkflow = message => {
  uni.setStorageSync(REPAIR_LIST_REFRESH_KEY, true);
  showNoticeModal({
    title: message || t('common.saveSuccess'),
    icon: 'success',
  });
  setTimeout(() => uni.navigateBack(), 800);
};

const submitRepairWorkflow = async ({ button, comment, handlers, task }) => {
  const res = await actRepairWorkflowButton({
    button,
    workFlowDef: workFlowDef.value,
    task: task || taskDetail.value || buildCreatePayload(),
    comment,
    handlers,
  });
  if (res?.status !== 'success') {
    throw new Error(res?.message || 'workflow failed');
  }
  return res;
};

/** 派工前把当前表单 update 到已创建单据 */
const persistCreatedTask = async () => {
  const id = createdTaskId.value;
  if (!id) {
    return;
  }
  const payload = Object.assign({}, taskDetail.value || {}, buildCreatePayload(), {
    id,
  });
  const updateRes = await API.repair.updateRepairTask(id, payload);
  if (updateRes?.status !== 'success') {
    throw new Error(updateRes?.message || 'update failed');
  }
  taskDetail.value = updateRes?.data ?? payload;
};

/**
 * 派工：对齐归档 editRepairTask → handleWorkFlowEqt → judgeRequestNextHandler
 * assignNextOperator=1 时 getProcessUser 二次选人，handlers 带 nodeId
 */
const openNextHandlerPopup = ({
  button,
  nodes,
  needComment,
  commentOnly = false,
}) => {
  pendingDispatchButton.value = button;
  nextHandlerNodes.value = nodes || [];
  nextHandlerNeedComment.value = Boolean(needComment);
  nextHandlerCommentOnly.value = Boolean(commentOnly);
  nextHandlerTitle.value =
    button?.operateName || t('repair.repairDispatchSelectMaintainer');
  nextHandlerPopupShow.value = true;
};

const closeNextHandlerPopup = () => {
  nextHandlerPopupShow.value = false;
  pendingDispatchButton.value = null;
  nextHandlerNodes.value = [];
  nextHandlerNeedComment.value = false;
  nextHandlerCommentOnly.value = false;
};

const runDispatchSubmit = async button => {
  if (isSubmitting.value || !button || !workFlowDef.value) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
  try {
    await persistCreatedTask();
    const step = await resolveRepairDispatchNextStep({
      button,
      workFlowDef: workFlowDef.value,
      task: taskDetail.value,
      orgId: orgId.value,
    });

    if (step.type === 'submit') {
      await submitRepairWorkflow({
        button,
        handlers: step.handlers,
        comment: null,
        task: taskDetail.value,
      });
      finishAfterWorkflow(
        button.operateName || t('repair.repairDispatchSuccess')
      );
      return;
    }

    openNextHandlerPopup({
      button,
      nodes: step.nodes || [],
      needComment: step.needComment,
      commentOnly: step.type === 'comment',
    });
  } catch (error) {
    console.error('[新建维修单] 派工失败:', error);
    showNoticeModal({
      title: resolveRepairApiErrorMessage(
        error,
        t('repair.repairDispatchLoadHandlerFail')
      ),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

const onWorkflowApprove = async button => {
  if (isSubmitting.value || !button || !workFlowDef.value) {
    return;
  }
  if (getWorkflowActionKind(button.operateVal) !== 'approve') {
    return;
  }
  if (isDispatchWorkflowButton(button)) {
    if (!validateForm()) {
      return;
    }
    await runDispatchSubmit(button);
    return;
  }
  if (!validateForm()) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
  try {
    await persistCreatedTask();
    await submitRepairWorkflow({ button, task: taskDetail.value });
    finishAfterWorkflow(button.operateName || t('common.saveSuccess'));
  } catch (error) {
    console.error('[新建维修单] 工作流提交失败:', error);
    showNoticeModal({
      title: resolveRepairApiErrorMessage(
        error,
        t('repair.repairTaskSavePending')
      ),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

const onNextHandlerConfirm = async ({ handlers, comment }) => {
  const button = pendingDispatchButton.value;
  if (!button || isSubmitting.value) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
  try {
    await submitRepairWorkflow({
      button,
      handlers,
      comment,
      task: taskDetail.value,
    });
    closeNextHandlerPopup();
    finishAfterWorkflow(
      button.operateName || t('repair.repairDispatchSuccess')
    );
  } catch (error) {
    console.error('[新建维修单] 派工提交失败:', error);
    showNoticeModal({
      title: resolveRepairApiErrorMessage(
        error,
        t('repair.repairTaskSavePending')
      ),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

const onNextHandlerClose = () => {
  if (isSubmitting.value) return;
  closeNextHandlerPopup();
};

const onWorkflowRejectConfirm = async ({ button, comment }) => {
  if (isSubmitting.value || !button) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
  try {
    await submitRepairWorkflow({
      button,
      comment,
      task: taskDetail.value,
    });
    finishAfterWorkflow(button.operateName || t('common.saveSuccess'));
  } catch (error) {
    console.error('[新建维修单] 退回失败:', error);
    showNoticeModal({
      title: error?.message || t('common.submitFail'),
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
  uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
  try {
    await submitRepairWorkflow({
      button,
      handlers: [{ userIds: [user.id] }],
      task: taskDetail.value,
    });
    finishAfterWorkflow(button.operateName || t('common.saveSuccess'));
  } catch (error) {
    console.error('[新建维修单] 转交失败:', error);
    showNoticeModal({
      title: error?.message || t('common.submitFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

const onSave = async () => {
  if (isSubmitting.value || createdTaskId.value) {
    return;
  }
  if (!validateForm()) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
  try {
    const payload = buildCreatePayload();
    const res = await API.repair.createRepairTask(payload);
    if (res?.status !== 'success') {
      throw new Error(res?.message || 'create failed');
    }
    const created = res?.data ?? res;
    await enterEditModeAfterCreate(created);
    uni.setStorageSync(REPAIR_LIST_REFRESH_KEY, true);
    showNoticeModal({
      title: t('common.saveSuccess'),
      icon: 'success',
    });
    // 未拉到节点按钮时无法切换底栏，回列表（避免卡在无按钮页）
    if (!(workflowButtons.value || []).length) {
      setTimeout(() => uni.navigateBack(), 800);
    }
  } catch (error) {
    console.error('[新建维修单] 保存失败:', error);
    showNoticeModal({
      title: error?.message || error?.msg || t('common.saveFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

function initAddRepairPage() {
  const today = new Date();
  form.planStartTime = formatDisplayDatetime(today.getTime());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  form.planEndTime = formatDisplayDatetime(tomorrow.getTime());
  form.inOutLabel = t('repair.repairInOutInternal');
  form.inOutValue = 'NEIBU';
}

addRepairPageApi.initAddRepairPage = initAddRepairPage;
addRepairPageApi.refreshAddRepairPage = refreshAddRepairPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const addRepairPageApi = {};

export default {
  onLoad() {
    addRepairPageApi.initAddRepairPage?.();
  },
  onShow() {
    addRepairPageApi.refreshAddRepairPage?.();
  },
};
</script>

<style lang="scss" scoped>
@import './utils/repair-add-shared.scss';

.ar-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.ar-page--footer {
  padding-bottom: calc(136rpx + env(safe-area-inset-bottom));
}
</style>
