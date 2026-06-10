<template>
  <view class="ar-page" :class="{ 'ar-page--footer': showFooter }">
    <custom-nav-bar
      :title="$t('device.repairTaskAddTitle')"
      :show-back="true"
      bg-color="#ffffff"
      :blur="false"
    />

    <view v-if="pageLoading" class="ri-loading">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <scroll-view v-else class="ar-scroll" scroll-y :show-scrollbar="false">
      <view class="ar-content">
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
                $t('device.repairTaskHazardSection')
              }}</text>
            </view>
            <u-icon
              :name="hazardSectionExpanded ? 'arrow-up' : 'arrow-down'"
              size="28rpx"
              color="#cccccc"
            />
          </view>

          <view v-if="hazardSectionExpanded" class="ar-section-body">
            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="onSelectBugReport"
            >
              <text class="ar-field-label">{{
                $t('device.repairTaskBugNo')
              }}</text>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{
                    'ar-field-value--filled': form.bugReportLabel,
                    'ar-field-value--link': form.bugReportLabel,
                  }"
                >
                  {{
                    form.bugReportLabel || $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>

            <view class="ar-field ar-field--equipment">
              <view class="ar-field-label-row">
                <text class="ar-required">*</text>
                <text class="ar-field-label">{{
                  $t('device.repairTaskEquipment')
                }}</text>
              </view>
              <view class="ar-field-value-wrap">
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
                      $t('device.repairTaskEquipmentPlaceholder')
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
                    $t('device.repairTaskMaintDesc')
                  }}</text>
                </view>
                <repair-risk-control-entry @click="onRiskControl" />
              </view>
              <textarea
                v-model="form.maintDesc"
                class="ar-textarea"
                :placeholder="$t('device.repairTaskMaintDescPh')"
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
                $t('device.repairTaskRepairSection')
              }}</text>
            </view>
            <u-icon
              :name="repairSectionExpanded ? 'arrow-up' : 'arrow-down'"
              size="28rpx"
              color="#cccccc"
            />
          </view>

          <view v-if="repairSectionExpanded" class="ar-section-body">
            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="openInOutPicker"
            >
              <view class="ar-field-label-row">
                <text class="ar-required">*</text>
                <text class="ar-field-label">{{
                  $t('device.repairTaskInOut')
                }}</text>
              </view>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.inOutLabel }"
                >
                  {{ form.inOutLabel || $t('device.repairTaskPleaseSelect') }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>

            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="onSelectDepartment"
            >
              <text class="ar-field-label">{{
                $t('device.repairTaskServiceDept')
              }}</text>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.serviceDeptLabel }"
                >
                  {{
                    form.serviceDeptLabel || $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>

            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="openSpecialtyPicker"
            >
              <text class="ar-field-label">{{
                $t('device.repairTaskSpecialty')
              }}</text>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.specialtyLabel }"
                >
                  {{
                    form.specialtyLabel || $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>

            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="onSelectMaintainer"
            >
              <view class="ar-field-label-row">
                <text class="ar-required">*</text>
                <text class="ar-field-label">{{
                  $t('device.repairTaskMaintainer')
                }}</text>
              </view>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.maintainerLabel }"
                >
                  {{
                    form.maintainerLabel || $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>

            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="onSelectSafetyLeader"
            >
              <text class="ar-field-label">{{
                $t('device.repairTaskSafetyLeader')
              }}</text>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.safetyLeaderLabel }"
                >
                  {{
                    form.safetyLeaderLabel ||
                    $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>

            <view class="ar-field">
              <text class="ar-field-label">{{
                $t('device.repairTaskCooperateStaff')
              }}</text>
              <input
                v-model="form.cooperateStaff"
                class="ar-input"
                type="text"
                maxlength="20"
                :placeholder="$t('device.repairTaskCooperateStaffPh')"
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
                $t('device.repairTaskPlanStart')
              }}</text>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.planStartTime }"
                >
                  {{
                    form.planStartTime || $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>

            <view
              class="ar-field ar-field--select"
              hover-class="ar-field--hover"
              :hover-stay-time="100"
              @click="openDatetimePicker('planEndTime')"
            >
              <text class="ar-field-label">{{
                $t('device.repairTaskPlanEnd')
              }}</text>
              <view class="ar-field-right">
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.planEndTime }"
                >
                  {{ form.planEndTime || $t('device.repairTaskPleaseSelect') }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>
          </view>
        </view>

        <!-- 保养项目列表 -->
        <view class="ar-maint-section">
          <view class="ar-maint-bar">
            <view class="ar-maint-bar-left">
              <text class="ar-maint-bar-title">{{
                $t('device.repairTaskMaintItemList')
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
                $t('device.repairTaskSelectMaintItems')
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
                  {{ $t('device.repairTaskMaintItemWorkerCount') }}
                  {{ item.workerCount || '1' }} ·
                  {{ $t('device.repairTaskMaintItemWorkHour') }}
                  {{ item.workHour || '—' }}
                  <template
                    v-if="item.taskMaterialList && item.taskMaterialList.length"
                  >
                    · {{ item.taskMaterialList.length
                    }}{{ $t('device.repairTaskMaintItemMaterialUnit') }}
                  </template>
                </text>
              </view>
              <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
            </view>
          </view>
        </view>

        <view class="ar-scroll-bottom" />
      </view>
    </scroll-view>

    <repair-workflow-footer
      v-if="!pageLoading && showWorkflowFooter"
      :workflow-buttons="workflowButtons"
      @workflow-click="onWorkflowApprove"
      @reject-confirm="onWorkflowRejectConfirm"
      @transfer-confirm="onWorkflowTransferConfirm"
    />
    <view v-else-if="!pageLoading && showLegacySave" class="ar-footer">
      <view
        class="ar-footer-btn"
        hover-class="ar-footer-btn--active"
        :hover-stay-time="100"
        @click="onSave"
      >
        <text class="ar-footer-btn-txt">{{ $t('device.repairTaskSave') }}</text>
      </view>
    </view>

    <u-datetime-picker
      :show="datetimePickerShow"
      v-model="datetimePickerValue"
      mode="datetime"
      @confirm="onDatetimeConfirm"
      @cancel="datetimePickerShow = false"
      @close="datetimePickerShow = false"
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
      :title="$t('device.repairTaskMaintainer')"
      multiple
      :default-user="maintainerDefaultUsers"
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
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import RepairTaskItemPopup from './components/repair-task-item-popup.vue';
import OrgAccountPickerPopup from './components/org-account-picker-popup.vue';
import ServiceDeptPickerPopup from './components/service-dept-picker-popup.vue';
import RepairRiskControlEntry from './components/repair-risk-control-entry.vue';
import RepairWorkflowFooter from './components/repair-workflow-footer.vue';
import {
  consumeRiskControlSelection,
  mapRiskListFromDetail,
  openRiskControlByStatus,
} from './utils/risk-control-nav.js';
import {
  actRepairWorkflowButton,
  getWorkflowActionKind,
  getWorkflowButtons,
  isDispatchWorkflowButton,
  loadRepairTaskWorkflowDef,
  shouldShowRepairWorkflowFooter,
  shouldUseLegacySaveMode,
} from './utils/repair-workflow.js';

const { t: $t } = useI18n();

const EQUIPMENT_SELECTION_KEY = 'hiddenDangerEquipmentSelection';
const BUG_REPORT_SELECTION_KEY = 'repairTaskBugReportSelection';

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

const userStore = userInfoStore();
const userInfo = userStore.userInfo;
const orgId = computed(
  () => userInfo?.currentOrgId || userInfo?.orgUnit?.id || ''
);

const taskId = ref('');
const listTabKey = ref('');
const needWfFromRoute = ref(false);
const workFlowDef = ref(null);
/** 详情原始数据，保存时与表单合并回传后端 */
const taskDetail = ref(null);
const pageLoading = ref(true);

const REPAIR_LIST_REFRESH_KEY = 'repairListNeedRefresh';

const workflowButtons = computed(() => getWorkflowButtons(workFlowDef.value));

const showLegacySave = computed(() =>
  shouldUseLegacySaveMode({
    task: taskDetail.value,
    workFlowDef: workFlowDef.value,
  })
);

const showWorkflowFooter = computed(() =>
  shouldShowRepairWorkflowFooter(workFlowDef.value)
);

const showFooter = computed(
  () => showWorkflowFooter.value || showLegacySave.value
);

const hazardSectionExpanded = ref(true);
const repairSectionExpanded = ref(true);
const isSubmitting = ref(false);
const maintItems = ref([]);
const maintItemPopupShow = ref(false);
const editingMaintItem = ref(null);
/** 从选择物料页返回时递增，供维修项目弹框消费缓存 */
const materialSelectTick = ref(0);
const selectedEquipment = ref(null);
/** 维修人多选列表，与后端 accountList 对齐 */
const maintainerList = ref([]);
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
  return $t('device.repairTaskMaintItemAdded', {
    count: maintItems.value.length,
  });
});

const datetimePickerShow = ref(false);
const datetimePickerValue = ref(Date.now());
const datetimePickerField = ref('');
const inOutPickerShow = ref(false);
const specialtyPickerShow = ref(false);
const safetyLeaderPickerShow = ref(false);
const maintainerPickerShow = ref(false);
const serviceDeptPickerShow = ref(false);

const serviceDeptPickerMode = computed(() =>
  form.inOutValue === 'WAIBU' ? 'supplier' : 'dept'
);

const IN_OUT_OPTIONS = [
  { value: 'NEIBU', label: $t('device.repairInOutInternal') },
  { value: 'WAIBU', label: $t('device.repairInOutExternal') },
];
const inOutPickerColumns = [IN_OUT_OPTIONS];

const SPECIALTY_OPTIONS = [
  { value: '', label: $t('device.repairTaskSpecialtyAny') },
  { value: 'JIXIE', label: $t('device.hazardStatMechanical') },
  { value: 'GONGYI', label: $t('device.hazardStatProcess') },
  { value: 'DIANQI', label: $t('device.repairTaskSpecialtyElectrical') },
  { value: 'OTHER', label: $t('device.hazardStatOther') },
];
const specialtyPickerColumns = [SPECIALTY_OPTIONS];

/** 安全负责人弹框回显：有 id 时传对象供选择器勾选 */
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

/** 将展示时间转回时间戳，供保存接口使用 */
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

/** 将详情接口数据灌入表单（待派工场景字段与旧版 eqtrepairdetail 对齐） */
const applyDetailToForm = data => {
  if (!data) {
    return;
  }
  taskDetail.value = data;

  form.bugReportId = data.bugReport?.id || '';
  form.bugReportLabel =
    data.bugReport?.code || data.bugReport?.exceptionFaultCode || '';

  const equipment = data.equipment || null;
  selectedEquipment.value = equipment;
  form.equipmentId = equipment?.id || '';
  form.equipmentLabel = formatEquipmentLabel(equipment);

  form.maintDesc = data.maintDesc || '';
  riskList.value = mapRiskListFromDetail(data);

  form.inOutValue = data.entrustType || '';
  form.inOutLabel = getInOutLabel(data.entrustType);

  if (data.department?.name) {
    form.serviceDeptLabel = data.department.name;
    form.serviceDeptId = data.department.id || '';
  } else if (data.supplier?.name) {
    form.serviceDeptLabel = data.supplier.name;
    form.serviceDeptId = data.supplier.id || '';
  }

  form.specialtyValue = data.major || null;
  form.specialtyLabel = getMajorLabel(data.major);

  maintainerList.value = (data.accountList || [])
    .filter(row => row && row.id)
    .map(row => ({
      id: row.id,
      personName: row.personName || row.name || '',
      name: row.personName || row.name || '',
    }));
  syncMaintainerLabel();

  form.safetyLeaderLabel = data.headOfSecurityAccount?.personName || '';
  form.safetyLeaderId = data.headOfSecurityAccount?.id || '';

  form.cooperateStaff = data.accountNames || '';
  form.planStartTime = formatDisplayDatetime(data.scheduleStartDate);
  form.planEndTime = formatDisplayDatetime(data.scheduleEndDate);

  maintItems.value = (data.taskItemList || []).map((row, index) => ({
    ...row,
    localKey: row.id || `detail-${index}`,
    itemName: row.itemName || row.name || '',
    qaStandard: row.qaStandard || '',
    workerCount: row.workerCount ?? null,
    workHour: row.workHour ?? null,
    taskMaterialList: (row.taskMaterialList || []).map((mat, matIndex) => ({
      ...mat,
      localKey: mat.id || mat.localKey || `detail-mat-${index}-${matIndex}`,
      materialId: mat.materialId || mat.material?.id || '',
      materialCode: mat.materialCode || mat.material?.code || mat.code || '',
      materialName: mat.materialName || mat.material?.name || mat.name || '',
      realUsage:
        mat.realUsage != null && mat.realUsage !== ''
          ? String(mat.realUsage)
          : mat.quantity != null && mat.quantity !== ''
            ? String(mat.quantity)
            : '0',
    })),
  }));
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
    console.error('[维修任务详情] 加载失败:', error);
    uni.showToast({
      title: $t('device.repairTaskLoadDetailFail'),
      icon: 'none',
    });
    setTimeout(() => uni.navigateBack(), 1500);
  } finally {
    pageLoading.value = false;
  }
};

function initRepairInfoPage(options) {
  taskId.value = options?.id || '';
  listTabKey.value = options?.tab ? decodeURIComponent(options.tab) : '';
  needWfFromRoute.value = options?.needWf === '1';
  fetchDetail();
}

const onSelectBugReport = () => {
  if (!orgId.value) {
    uni.showToast({ title: $t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  const selectedId = form.bugReportId || '';
  uni.navigateTo({
    url: `/pages/repair/select-bug-repair?orgId=${orgId.value}&selectedId=${selectedId}`,
    fail: () => {
      uni.showToast({
        title: $t('device.repairTaskOpenBugNoFail'),
        icon: 'none',
      });
    },
  });
};

const onSelectEquipment = () => {
  const selectedId = selectedEquipment.value?.id || form.equipmentId || '';
  uni.navigateTo({
    url: `/pages/hidden-danger-manage/select-equitment?orgId=${orgId.value}&selectedId=${selectedId}`,
    fail: () => {
      uni.showToast({
        title: $t('device.repairTaskOpenEquipmentFail'),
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

function refreshRepairInfoPage() {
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

const buildEquipmentParams = keyword => {
  const children = [
    {
      property: 'orgId',
      value: [orgId.value],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'isDelete',
      value: [false],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
  ];
  const kw = keyword.trim();
  if (kw) {
    children.push({
      property: null,
      value: null,
      operator: 'LIKE',
      connect: 'SINGLE',
      children: [
        {
          property: 'name',
          value: kw,
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'code',
          value: kw,
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
      ],
    });
  }
  return {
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
      children,
    },
    addition: {
      id: orgId.value,
      type: 'ORG',
    },
  };
};

const onScanEquipment = () => {
  uni.scanCode({
    scanType: ['qrCode'],
    success: async res => {
      console.log(res.result);

      // if (res.result)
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
      uni.showToast({ title: error.errMsg, icon: 'none' });
    },
  });
};

const onRiskControl = () => {
  const status = taskDetail.value?.status || 'XINJIAN';
  openRiskControlByStatus(status, riskList.value, {
    failToast: $t('device.repairTaskRiskOpenFail'),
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
    }
  }
  inOutPickerShow.value = false;
};

const onSelectDepartment = () => {
  if (!orgId.value) {
    uni.showToast({ title: $t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  if (!form.inOutValue) {
    uni.showToast({
      title: $t('device.repairTaskSelectInOutFirst'),
      icon: 'none',
    });
    return;
  }
  serviceDeptPickerShow.value = true;
};

const onServiceDeptConfirm = dept => {
  if (dept) {
    form.serviceDeptId = dept.id || '';
    form.serviceDeptLabel = dept.name || '';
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
    uni.showToast({ title: $t('device.repairTaskOrgMissing'), icon: 'none' });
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
  const currentText =
    field === 'planStartTime' ? form.planStartTime : form.planEndTime;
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
  }
  datetimePickerShow.value = false;
};

const onAddMaintItems = () => {
  editingMaintItem.value = null;
  maintItemPopupShow.value = true;
};

const onEditMaintItem = item => {
  editingMaintItem.value = item;
  maintItemPopupShow.value = true;
};

const onCloseMaintItemPopup = () => {
  maintItemPopupShow.value = false;
  editingMaintItem.value = null;
};

const onSaveMaintItem = item => {
  const idx = maintItems.value.findIndex(row => row.localKey === item.localKey);
  if (idx >= 0) {
    maintItems.value.splice(idx, 1, item);
  } else {
    maintItems.value.push(item);
  }
  onCloseMaintItemPopup();
};

const onDeleteMaintItem = ({ localKey }) => {
  maintItems.value = maintItems.value.filter(row => row.localKey !== localKey);
  onCloseMaintItemPopup();
};

const validateForm = () => {
  if (!form.equipmentId && !form.equipmentLabel) {
    uni.showToast({
      title: $t('device.repairTaskValidateEquipment'),
      icon: 'none',
    });
    return false;
  }
  if (!String(form.maintDesc || '').trim()) {
    uni.showToast({
      title: $t('device.repairTaskValidateMaintDesc'),
      icon: 'none',
    });
    return false;
  }
  if (!form.inOutValue) {
    uni.showToast({
      title: $t('device.repairTaskValidateInOut'),
      icon: 'none',
    });
    return false;
  }
  if (!maintainerList.value.length) {
    uni.showToast({
      title: $t('device.repairTaskValidateMaintainer'),
      icon: 'none',
    });
    return false;
  }
  return true;
};

/** 合并表单修改到详情实体后提交 update */
const buildSavePayload = () => {
  const base = taskDetail.value
    ? { ...taskDetail.value }
    : { id: taskId.value };
  base.maintDesc = String(form.maintDesc || '').trim();
  base.entrustType = form.inOutValue;
  base.major = form.specialtyValue || null;
  base.accountNames = form.cooperateStaff;
  base.taskItemList = maintItems.value;
  base.riskList = riskList.value;

  const scheduleStart = parseDisplayDatetime(form.planStartTime);
  const scheduleEnd = parseDisplayDatetime(form.planEndTime);
  if (scheduleStart) {
    base.scheduleStartDate = scheduleStart;
  }
  if (scheduleEnd) {
    base.scheduleEndDate = scheduleEnd;
  }

  if (selectedEquipment.value) {
    base.equipment = selectedEquipment.value;
  } else if (form.equipmentId) {
    base.equipment = { ...(base.equipment || {}), id: form.equipmentId };
  }

  if (form.bugReportId) {
    base.bugReport = {
      ...(base.bugReport || {}),
      id: form.bugReportId,
      code: form.bugReportLabel,
    };
  }

  base.headOfSecurityAccount = form.safetyLeaderId
    ? {
        ...(base.headOfSecurityAccount || {}),
        id: form.safetyLeaderId,
        personName: form.safetyLeaderLabel,
      }
    : base.headOfSecurityAccount;

  base.accountList = maintainerList.value.map(row => ({
    id: row.id,
    personName: row.personName || row.name || '',
  }));

  if (form.inOutValue === 'NEIBU' && form.serviceDeptId) {
    base.department = { id: form.serviceDeptId, name: form.serviceDeptLabel };
    base.supplier = null;
  } else if (form.inOutValue === 'WAIBU' && form.serviceDeptId) {
    base.supplier = { id: form.serviceDeptId, name: form.serviceDeptLabel };
    base.department = null;
  }

  return base;
};

const finishWorkflowSuccess = message => {
  uni.setStorageSync(REPAIR_LIST_REFRESH_KEY, true);
  uni.showToast({
    title: message || $t('device.repairTaskSaveSuccess'),
    icon: 'success',
  });
  setTimeout(() => uni.navigateBack(), 800);
};

const persistTask = async () => {
  const payload = buildSavePayload();
  const res = await API.repair.updateRepairTask(taskId.value, payload);
  if (res?.status !== 'success') {
    throw new Error(res?.message || 'save failed');
  }
  taskDetail.value = { ...taskDetail.value, ...payload };
  return payload;
};

const submitRepairWorkflow = async ({ button, comment, handlers }) => {
  const res = await actRepairWorkflowButton({
    button,
    workFlowDef: workFlowDef.value,
    task: buildSavePayload(),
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
  if (!validateForm()) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: $t('device.repairTaskSaving'), mask: true });
  try {
    if (
      isDispatchWorkflowButton(button) ||
      taskDetail.value?.status !== 'XINJIAN'
    ) {
      await persistTask();
    }
    await submitRepairWorkflow({ button });
    finishWorkflowSuccess(
      button.operateName || $t('device.repairTaskSaveSuccess')
    );
  } catch (error) {
    console.error('[维修任务详情] 工作流提交失败:', error);
    uni.showToast({
      title: error?.message || error?.msg || $t('device.repairTaskSavePending'),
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
    uni.showToast({
      title: error?.message || $t('device.repairTransferFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

const onSave = async () => {
  if (isSubmitting.value || !taskId.value) {
    return;
  }
  if (!validateForm()) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: $t('device.repairTaskSaving'), mask: true });
  try {
    await persistTask();
    finishWorkflowSuccess($t('device.repairTaskSaveSuccess'));
  } catch (error) {
    console.error('[维修任务详情] 保存失败:', error);
    uni.showToast({
      title: error?.message || error?.msg || $t('device.repairTaskSavePending'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

repairInfoPageApi.initRepairInfoPage = initRepairInfoPage;
repairInfoPageApi.refreshRepairInfoPage = refreshRepairInfoPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const repairInfoPageApi = {};

export default {
  onLoad(options) {
    repairInfoPageApi.initRepairInfoPage?.(options);
  },
  onShow() {
    repairInfoPageApi.refreshRepairInfoPage?.();
  },
};
</script>

<style lang="scss" scoped>
.ar-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: $appBgColor;
  box-sizing: border-box;
}

.ar-page--footer {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.ri-loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.ar-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.ar-content {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
}

.ar-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
}

.ar-section--gap {
  margin-top: 24rpx;
}

.ar-section-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  box-sizing: border-box;
}

.ar-section-head--hover {
  opacity: 0.92;
}

.ar-section-title-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.ar-section-bar {
  width: 6rpx;
  height: 28rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  flex-shrink: 0;
}

.ar-section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.ar-section-body {
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.ar-field {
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

.ar-field--hover {
  opacity: 0.92;
}

.ar-field--equipment {
  align-items: center;
}

.ar-field--select {
  min-height: 96rpx;
}

.ar-field--block {
  flex-direction: column;
  align-items: stretch;
  gap: 16rpx;
  padding-bottom: 28rpx;
}

.ar-field-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
}

.ar-required {
  font-size: 28rpx;
  color: $errorColor;
  line-height: 40rpx;
  margin-right: 4rpx;
}

.ar-field-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
  flex-shrink: 0;
}

.ar-field-right {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}

.ar-field-value-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 16rpx;
}

.ar-field-select {
  flex: 1;
  min-width: 0;
  display: flex;
  justify-content: flex-end;
}

.ar-field-placeholder {
  font-size: 28rpx;
  color: $textLighterColor;
  line-height: 40rpx;
  text-align: right;
}

.ar-field-value--filled {
  color: $textColor;
}

.ar-field-value--link {
  color: $mainColor;
}

.ar-scan-btn {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ar-scan-btn--hover {
  opacity: 0.85;
}

.ar-scan-icon {
  width: 40rpx;
  height: 40rpx;
}

.ar-field-block-head {
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.ar-risk-tag {
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
  background-color: #fff7e8;
  flex-shrink: 0;
}

.ar-risk-tag--hover {
  opacity: 0.9;
}

.ar-risk-tag-txt {
  font-size: 24rpx;
  color: #ff8f1f;
  line-height: 34rpx;
}

.ar-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 44rpx;
  box-sizing: border-box;
}

.ar-textarea-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.ar-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
}

.ar-input-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.ar-maint-section {
  margin-top: 24rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
}

.ar-maint-bar {
  padding: 28rpx 24rpx;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  box-sizing: border-box;
}

.ar-maint-bar-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 12rpx;
}

.ar-maint-bar-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.ar-maint-bar-count {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.ar-maint-add-btn {
  flex-shrink: 0;
  padding: 12rpx 20rpx;
  border-radius: 8rpx;
  background-color: $mainColor;
}

.ar-maint-add-btn--hover {
  opacity: 0.92;
}

.ar-maint-add-btn-txt {
  font-size: 24rpx;
  color: #ffffff;
  line-height: 34rpx;
  white-space: nowrap;
}

.ar-maint-list {
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.ar-maint-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  min-height: 96rpx;
  padding: 20rpx 0;
  border-top: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.ar-maint-item--hover {
  opacity: 0.92;
}

.ar-maint-item-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.ar-maint-item-name {
  font-size: 28rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 40rpx;
}

.ar-maint-item-sub,
.ar-maint-item-meta {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.ar-scroll-bottom {
  height: 32rpx;
}

.ar-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.ar-footer-btn {
  height: 88rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: $mainColor;
  box-sizing: border-box;
}

.ar-footer-btn--active {
  opacity: 0.92;
}

.ar-footer-btn-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
  line-height: 44rpx;
}
</style>
