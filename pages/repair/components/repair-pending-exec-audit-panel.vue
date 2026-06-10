<template>
  <scroll-view class="rpea-scroll" scroll-y :show-scrollbar="false">
    <view class="rpea-content">
      <!-- 设备摘要：设备名称、维修说明、风险控制 -->
      <view class="rpea-summary">
        <view class="rpea-field rpea-field--summary">
          <view class="rpea-field-label-row">
            <text class="rpea-required">*</text>
            <text class="rpea-field-label">{{
              $t('device.repairTaskEquipment')
            }}</text>
          </view>
          <text class="rpea-field-value">{{ form.equipmentLabel || '—' }}</text>
        </view>
        <view class="rpea-field rpea-field--summary rpea-field--block">
          <view class="rpea-field-block-head">
            <text class="rpea-field-label">{{
              $t('device.repairTaskMaintDesc')
            }}</text>
            <repair-risk-control-entry @click="onRiskControl" />
          </view>
          <text class="rpea-field-value rpea-field-value--multiline">{{
            form.maintDesc || '—'
          }}</text>
        </view>
      </view>

      <!-- 维修信息（只读 + 待执行可改项） -->
      <view class="rpea-section rpea-section--gap">
        <view
          class="rpea-section-head"
          hover-class="rpea-section-head--hover"
          :hover-stay-time="100"
          @click="repairSectionExpanded = !repairSectionExpanded"
        >
          <view class="rpea-section-title-wrap">
            <view class="rpea-section-bar" />
            <text class="rpea-section-title">{{
              $t('device.repairTaskRepairSection')
            }}</text>
          </view>
          <u-icon
            :name="repairSectionExpanded ? 'arrow-up' : 'arrow-down'"
            size="28rpx"
            color="#cccccc"
          />
        </view>

        <view v-if="repairSectionExpanded" class="rpea-section-body">
          <view class="rpea-field">
            <text class="rpea-field-label">{{
              $t('device.repairTaskInOut')
            }}</text>
            <text class="rpea-field-value">{{ form.inOutLabel || '—' }}</text>
          </view>
          <view class="rpea-field">
            <text class="rpea-field-label">{{
              $t('device.repairTaskServiceDept')
            }}</text>
            <text class="rpea-field-value">{{
              form.serviceDeptLabel || '—'
            }}</text>
          </view>
          <view class="rpea-field">
            <text class="rpea-field-label">{{
              $t('device.repairTaskSpecialty')
            }}</text>
            <text class="rpea-field-value">{{
              form.specialtyLabel || '—'
            }}</text>
          </view>
          <view class="rpea-field">
            <text class="rpea-field-label">{{
              $t('device.repairPendingExecMaintLeader')
            }}</text>
            <text class="rpea-field-value">{{
              form.maintLeaderLabel || '—'
            }}</text>
          </view>
          <view class="rpea-field">
            <text class="rpea-field-label">{{
              $t('device.repairTaskMaintainer')
            }}</text>
            <text class="rpea-field-value">{{
              form.maintainerLabel || '—'
            }}</text>
          </view>
          <view
            class="rpea-field rpea-field--select"
            hover-class="rpea-field--hover"
            :hover-stay-time="100"
            @click="onSelectSafetyLeader"
          >
            <text class="rpea-field-label">{{
              $t('device.repairTaskSafetyLeader')
            }}</text>
            <view class="rpea-field-right">
              <text
                class="rpea-field-placeholder"
                :class="{ 'rpea-field-value--filled': form.safetyLeaderLabel }"
              >
                {{
                  form.safetyLeaderLabel || $t('device.repairTaskPleaseSelect')
                }}
              </text>
              <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
            </view>
          </view>
          <view class="rpea-field">
            <text class="rpea-field-label">{{
              $t('device.repairTaskCooperateStaff')
            }}</text>
            <input
              v-model="form.cooperateStaff"
              class="rpea-input"
              type="text"
              maxlength="20"
              :placeholder="$t('device.repairTaskCooperateStaffPh')"
              placeholder-class="rpea-input-ph"
            />
          </view>
          <view class="rpea-field">
            <text class="rpea-field-label">{{
              $t('device.repairPendingExecDelayDesc')
            }}</text>
            <text
              class="rpea-field-value"
              :class="{ 'rpea-field-value--empty': !form.delayDescription }"
            >
              {{ form.delayDescription || '—' }}
            </text>
          </view>
          <view
            class="rpea-field rpea-field--select"
            hover-class="rpea-field--hover"
            :hover-stay-time="100"
            @click="openDatetimePicker('planStartTime')"
          >
            <text class="rpea-field-label">{{
              $t('device.repairTaskPlanStart')
            }}</text>
            <view class="rpea-field-right">
              <text
                class="rpea-field-placeholder"
                :class="{ 'rpea-field-value--filled': form.planStartTime }"
              >
                {{ form.planStartTime || $t('device.repairTaskPleaseSelect') }}
              </text>
              <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
            </view>
          </view>
          <view
            class="rpea-field rpea-field--select"
            hover-class="rpea-field--hover"
            :hover-stay-time="100"
            @click="openDatetimePicker('planEndTime')"
          >
            <text class="rpea-field-label">{{
              $t('device.repairTaskPlanEnd')
            }}</text>
            <view class="rpea-field-right">
              <text
                class="rpea-field-placeholder"
                :class="{ 'rpea-field-value--filled': form.planEndTime }"
              >
                {{ form.planEndTime || $t('device.repairTaskPleaseSelect') }}
              </text>
              <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
            </view>
          </view>
        </view>
      </view>

      <!-- 完工信息 -->
      <view class="rpea-section rpea-section--gap">
        <view
          class="rpea-section-head"
          hover-class="rpea-section-head--hover"
          :hover-stay-time="100"
          @click="completionSectionExpanded = !completionSectionExpanded"
        >
          <view class="rpea-section-title-wrap">
            <view class="rpea-section-bar" />
            <text class="rpea-section-title">{{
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
          class="rpea-section-body rpea-section-body--completion"
        >
          <view class="rpea-completion-input">
            <textarea
              v-model="form.completeDesc"
              class="rpea-textarea"
              :placeholder="$t('device.repairPendingExecCompletionDescPh')"
              placeholder-class="rpea-textarea-ph"
              maxlength="200"
              :show-confirm-bar="false"
              :auto-height="false"
            />
            <view v-if="form.images.length" class="rpea-images">
              <view
                v-for="(img, imgIdx) in form.images"
                :key="imgIdx"
                class="rpea-image-wrap"
              >
                <image
                  class="rpea-image"
                  :src="img"
                  mode="aspectFill"
                  @click="onPreviewImage(imgIdx)"
                />
                <view
                  class="rpea-image-del"
                  @click.stop="onRemoveImage(imgIdx)"
                >
                  <u-icon name="close" size="20rpx" color="#ffffff" />
                </view>
              </view>
            </view>
          </view>
          <view class="rpea-media-actions">
            <view
              class="rpea-media-btn"
              hover-class="rpea-media-btn--hover"
              :hover-stay-time="100"
              @click="onChooseImage"
            >
              <u-icon name="camera-fill" size="32rpx" color="#006fff" />
              <text class="rpea-media-btn-txt">{{
                $t('device.repairPendingExecUploadPhoto')
              }}</text>
            </view>
            <view
              class="rpea-media-btn"
              hover-class="rpea-media-btn--hover"
              :hover-stay-time="100"
              @click="onRecordVoice"
            >
              <u-icon name="mic" size="32rpx" color="#006fff" />
              <text class="rpea-media-btn-txt">{{
                $t('device.repairPendingExecVoiceInput')
              }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 维修项目（页内编辑） -->
      <view class="rpea-maint-section">
        <view class="rpea-maint-bar">
          <view class="rpea-maint-bar-left">
            <text class="rpea-maint-bar-title">{{
              $t('device.repairPendingExecMaintItemSection')
            }}</text>
            <text class="rpea-maint-bar-count">{{ maintItemCountText }}</text>
          </view>
          <view
            class="rpea-maint-add-btn"
            hover-class="rpea-maint-add-btn--hover"
            :hover-stay-time="100"
            @click="onAddMaintItem"
          >
            <text class="rpea-maint-add-btn-txt">{{
              $t('device.repairTaskSelectMaintItems')
            }}</text>
          </view>
        </view>

        <view v-if="maintItems.length" class="rpea-maint-list">
          <view
            v-for="(item, itemIdx) in maintItems"
            :key="item.localKey"
            class="rpea-maint-card"
          >
            <view class="rpea-maint-card-field">
              <view class="rpea-maint-card-label-row">
                <text class="rpea-required">*</text>
                <text class="rpea-maint-card-label">{{
                  $t('device.repairTaskMaintItemName')
                }}</text>
              </view>
              <view class="rpea-maint-card-input-row">
                <input
                  v-model="item.itemName"
                  class="rpea-maint-card-input"
                  type="text"
                  maxlength="100"
                  :placeholder="$t('device.repairTaskPleaseEnter')"
                  placeholder-class="rpea-input-ph"
                />
                <view
                  class="rpea-maint-card-trash"
                  hover-class="rpea-maint-card-trash--hover"
                  :hover-stay-time="100"
                  @click="onRemoveMaintItem(itemIdx)"
                >
                  <u-icon name="trash" size="40rpx" color="#e5483f" />
                </view>
              </view>
            </view>
            <view class="rpea-maint-card-field">
              <text class="rpea-maint-card-label">{{
                $t('device.repairTaskMaintItemQaStandard')
              }}</text>
              <input
                v-model="item.qaStandard"
                class="rpea-maint-card-input"
                type="text"
                maxlength="200"
                :placeholder="$t('device.repairTaskPleaseEnter')"
                placeholder-class="rpea-input-ph"
              />
            </view>
            <view class="rpea-maint-card-field">
              <text class="rpea-maint-card-label">{{
                $t('device.repairTaskMaintItemWorkerCount')
              }}</text>
              <input
                v-model="item.workerCount"
                class="rpea-maint-card-input"
                type="digit"
                maxlength="10"
                :placeholder="$t('device.repairTaskPleaseEnter')"
                placeholder-class="rpea-input-ph"
              />
            </view>
            <view class="rpea-maint-card-field">
              <text class="rpea-maint-card-label">{{
                $t('device.repairTaskMaintItemWorkHour')
              }}</text>
              <input
                v-model="item.workHour"
                class="rpea-maint-card-input"
                type="digit"
                maxlength="10"
                :placeholder="$t('device.repairTaskPleaseEnter')"
                placeholder-class="rpea-input-ph"
              />
            </view>
            <view
              v-for="(mat, matIdx) in item.taskMaterialList"
              :key="mat.localKey"
              class="rpea-material-row"
            >
              <view
                class="rpea-material-del"
                hover-class="rpea-material-del--hover"
                :hover-stay-time="100"
                @click="onRemoveMaterial(itemIdx, matIdx)"
              >
                <u-icon name="close-circle" size="36rpx" color="#e5483f" />
              </view>
              <input
                v-model="mat.materialName"
                class="rpea-material-input"
                type="text"
                maxlength="100"
                :placeholder="$t('device.repairTaskPleaseEnter')"
                placeholder-class="rpea-input-ph"
              />
              <input
                v-model="mat.realUsage"
                class="rpea-material-qty"
                type="text"
                maxlength="30"
                :placeholder="$t('device.repairTaskPleaseEnter')"
                placeholder-class="rpea-input-ph"
              />
            </view>
            <text
              class="rpea-add-material"
              hover-class="rpea-add-material--hover"
              :hover-stay-time="100"
              @click="onAddMaterial(itemIdx)"
            >
              + {{ $t('device.repairTaskMaintItemAddMaterial') }}
            </text>
          </view>
        </view>
      </view>

      <!-- 工时填报 -->
      <view v-if="manHourList.length" class="rpea-manhour-section">
        <view class="rpea-manhour-bar">
          <text class="rpea-manhour-bar-title">{{
            $t('device.repairPendingExecManHourSection')
          }}</text>
        </view>
        <view class="rpea-manhour-body">
          <view
            v-for="(row, rowIdx) in manHourList"
            :key="row.localKey"
            class="rpea-field"
          >
            <text class="rpea-field-label">{{ getRepairerLabel(rowIdx) }}</text>
            <input
              v-model="row.manHour"
              class="rpea-input"
              type="digit"
              maxlength="10"
              :placeholder="$t('device.repairTaskPleaseEnter')"
              placeholder-class="rpea-input-ph"
            />
          </view>
        </view>
      </view>

      <view class="rpea-scroll-bottom" />
    </view>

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
      :default-user="safetyLeaderDefaultUser"
      @close="safetyLeaderPickerShow = false"
      @confirm="onSafetyLeaderConfirm"
    />
  </scroll-view>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import OrgAccountPickerPopup from './org-account-picker-popup.vue';
import RepairRiskControlEntry from './repair-risk-control-entry.vue';
import {
  mapRiskListFromDetail,
  openRiskControlShow,
} from '../utils/risk-control-nav.js';

const props = defineProps({
  /** 详情页传入的维修任务实体，待执行状态下灌入表单 */
  taskDetail: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['submit', 'transfer']);

const { t: $t } = useI18n();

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

const isSubmitting = ref(false);
const maxImageCount = 9;

const repairSectionExpanded = ref(true);
const completionSectionExpanded = ref(true);
const maintItems = ref([]);
const manHourList = ref([]);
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
  images: [],
});

const datetimePickerShow = ref(false);
const datetimePickerValue = ref(Date.now());
const datetimePickerField = ref('');
const safetyLeaderPickerShow = ref(false);

const maintItemCountText = computed(() => {
  return $t('device.repairTaskMaintItemAdded', {
    count: maintItems.value.length,
  });
});

/** 安全负责人弹框回显 */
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

  form.maintLeaderLabel =
    data.leadingAccount?.personName || data.leaderAccount?.personName || '';
  const accountNames = (data.accountList || [])
    .map(row => row.personName)
    .filter(Boolean);
  form.maintainerLabel = accountNames.join(',');

  form.safetyLeaderLabel =
    data.headOfSecurityAccount?.personName ||
    data.headOfSecurityAccount?.name ||
    '';
  form.safetyLeaderId = data.headOfSecurityAccount?.id || '';
  form.cooperateStaff = data.cooperateWithStaff || data.accountNames || '';
  form.delayDescription = data.delayDescription || '';
  form.planStartTime = formatDisplayDatetime(data.scheduleStartDate);
  form.planEndTime = formatDisplayDatetime(data.scheduleEndDate);
  form.completeDesc = data.completeDesc || '';
  form.images = [];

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
      materialName: mat.materialName || mat.name || mat.material?.name || '',
      realUsage:
        mat.realUsage != null && mat.realUsage !== ''
          ? String(mat.realUsage)
          : '',
    })),
  }));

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

watch(
  () => props.taskDetail,
  data => {
    applyDetailToForm(data);
  },
  { immediate: true }
);

const onRiskControl = () => {
  openRiskControlShow(riskList.value, {
    failToast: $t('device.repairTaskRiskOpenFail'),
  });
};

const onSelectSafetyLeader = () => {
  safetyLeaderPickerShow.value = true;
};

const onSafetyLeaderConfirm = users => {
  const user = Array.isArray(users) ? users[0] : users;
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

/** 提交审核前校验：完工说明与项目名称必填 */
const validateBeforeSubmit = () => {
  if (!String(form.completeDesc || '').trim()) {
    uni.showToast({
      title: $t('device.repairPendingExecValidateCompleteDesc'),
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

/** 合并待执行表单到详情实体，供后续工作流/更新接口使用 */
const buildSubmitPayload = () => {
  const base = props.taskDetail ? { ...props.taskDetail } : {};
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
  return base;
};

const handleTransfer = () => {
  emit('transfer');
};

const handleSubmitAudit = () => {
  if (isSubmitting.value) {
    return;
  }
  if (!validateBeforeSubmit()) {
    return;
  }
  isSubmitting.value = true;
  const payload = buildSubmitPayload();
  emit('submit', payload);
  isSubmitting.value = false;
};

defineExpose({
  handleTransfer,
  handleSubmitAudit,
});
</script>

<style lang="scss" scoped>
.rpea-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.rpea-content {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
}

.rpea-summary {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.rpea-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
}

.rpea-section--gap {
  margin-top: 24rpx;
}

.rpea-section-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  box-sizing: border-box;
}

.rpea-section-head--hover {
  opacity: 0.92;
}

.rpea-section-title-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.rpea-section-bar {
  width: 6rpx;
  height: 28rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  flex-shrink: 0;
}

.rpea-section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.rpea-section-body {
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.rpea-section-body--completion {
  padding-bottom: 24rpx;
}

.rpea-field {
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

.rpea-field--summary:first-child {
  border-top: none;
}

.rpea-field--hover {
  opacity: 0.92;
}

.rpea-field--select {
  min-height: 96rpx;
}

.rpea-field--block {
  flex-direction: column;
  align-items: stretch;
  gap: 16rpx;
}

.rpea-field-block-head {
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.rpea-field-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
}

.rpea-required {
  font-size: 28rpx;
  color: $errorColor;
  line-height: 40rpx;
  margin-right: 4rpx;
}

.rpea-field-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
  flex-shrink: 0;
}

.rpea-field-right {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}

.rpea-field-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
  word-break: break-all;
}

.rpea-field-value--multiline {
  text-align: left;
  line-height: 44rpx;
  width: 100%;
}

.rpea-field-value--empty {
  color: $textLighterColor;
}

.rpea-field-placeholder {
  font-size: 28rpx;
  color: $textLighterColor;
  line-height: 40rpx;
  text-align: right;
  word-break: break-all;
}

.rpea-field-value--filled {
  color: $textColor;
}

.rpea-risk-tag {
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
  background-color: #fff7e8;
  flex-shrink: 0;
}

.rpea-risk-tag--hover {
  opacity: 0.9;
}

.rpea-risk-tag-txt {
  font-size: 24rpx;
  color: #ff8f1f;
  line-height: 34rpx;
}

.rpea-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
}

.rpea-input-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.rpea-completion-input {
  width: 100%;
  min-height: 200rpx;
  padding: 20rpx;
  border-radius: 12rpx;
  background-color: #f6f8fb;
  box-sizing: border-box;
}

.rpea-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 44rpx;
  box-sizing: border-box;
}

.rpea-textarea-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.rpea-media-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
  margin-top: 20rpx;
}

.rpea-media-btn {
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

.rpea-media-btn--hover {
  opacity: 0.9;
}

.rpea-media-btn-txt {
  font-size: 26rpx;
  color: $mainColor;
  line-height: 36rpx;
}

.rpea-images {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 16rpx;
}

.rpea-image-wrap {
  position: relative;
  width: 160rpx;
  height: 160rpx;
}

.rpea-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background-color: #f0f0f0;
}

.rpea-image-del {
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

.rpea-maint-section {
  margin-top: 24rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
}

.rpea-maint-bar {
  padding: 28rpx 24rpx;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  box-sizing: border-box;
}

.rpea-maint-bar-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 12rpx;
}

.rpea-maint-bar-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.rpea-maint-bar-count {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.rpea-maint-add-btn {
  flex-shrink: 0;
  padding: 12rpx 20rpx;
  border-radius: 8rpx;
  background-color: $mainColor;
}

.rpea-maint-add-btn--hover {
  opacity: 0.92;
}

.rpea-maint-add-btn-txt {
  font-size: 24rpx;
  color: #ffffff;
  line-height: 34rpx;
  white-space: nowrap;
}

.rpea-maint-list {
  padding: 0 24rpx 16rpx;
  box-sizing: border-box;
}

.rpea-maint-card {
  padding: 20rpx 0;
  border-top: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.rpea-maint-card-field {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  min-height: 88rpx;
  box-sizing: border-box;
}

.rpea-maint-card-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
}

.rpea-maint-card-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
  flex-shrink: 0;
}

.rpea-maint-card-input-row {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.rpea-maint-card-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
}

.rpea-maint-card-trash {
  flex-shrink: 0;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rpea-maint-card-trash--hover {
  opacity: 0.85;
}

.rpea-material-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  padding: 12rpx 0;
  box-sizing: border-box;
}

.rpea-material-del {
  flex-shrink: 0;
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rpea-material-del--hover {
  opacity: 0.85;
}

.rpea-material-input {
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

.rpea-material-qty {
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

.rpea-add-material {
  display: block;
  margin-top: 8rpx;
  font-size: 28rpx;
  color: $mainColor;
  line-height: 40rpx;
}

.rpea-add-material--hover {
  opacity: 0.9;
}

.rpea-manhour-section {
  margin-top: 24rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
}

.rpea-manhour-bar {
  padding: 28rpx 24rpx;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.rpea-manhour-bar-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.rpea-manhour-body {
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.rpea-scroll-bottom {
  height: 32rpx;
}
</style>
