<template>
  <scroll-view class="rpaa-scroll" scroll-y :show-scrollbar="false">
    <view class="rpaa-content">
      <!-- 设备摘要 -->
      <view class="rpaa-summary">
        <view class="rpaa-field rpaa-field--summary">
          <view class="rpaa-field-label-row">
            <text class="rpaa-required">*</text>
            <text class="rpaa-field-label">{{
              $t('device.repairTaskEquipment')
            }}</text>
          </view>
          <text class="rpaa-field-value">{{ form.equipmentLabel || '—' }}</text>
        </view>
        <view class="rpaa-field rpaa-field--summary rpaa-field--block">
          <view class="rpaa-field-block-head">
            <text class="rpaa-field-label">{{
              $t('device.repairTaskMaintDesc')
            }}</text>
            <repair-risk-control-entry @click="onRiskControl" />
          </view>
          <text class="rpaa-field-value rpaa-field-value--multiline">{{
            form.maintDesc || '—'
          }}</text>
        </view>
      </view>

      <!-- 维修信息（只读） -->
      <view class="rpaa-section rpaa-section--gap">
        <view
          class="rpaa-section-head"
          hover-class="rpaa-section-head--hover"
          :hover-stay-time="100"
          @click="repairSectionExpanded = !repairSectionExpanded"
        >
          <view class="rpaa-section-title-wrap">
            <view class="rpaa-section-bar" />
            <text class="rpaa-section-title">{{
              $t('device.repairTaskRepairSection')
            }}</text>
          </view>
          <u-icon
            :name="repairSectionExpanded ? 'arrow-up' : 'arrow-down'"
            size="28rpx"
            color="#cccccc"
          />
        </view>

        <view v-if="repairSectionExpanded" class="rpaa-section-body">
          <view class="rpaa-field">
            <text class="rpaa-field-label">{{
              $t('device.repairTaskInOut')
            }}</text>
            <text class="rpaa-field-value">{{ form.inOutLabel || '—' }}</text>
          </view>
          <view class="rpaa-field">
            <text class="rpaa-field-label">{{
              $t('device.repairTaskServiceDept')
            }}</text>
            <text class="rpaa-field-value">{{
              form.serviceDeptLabel || '—'
            }}</text>
          </view>
          <view class="rpaa-field">
            <text class="rpaa-field-label">{{
              $t('device.repairTaskSpecialty')
            }}</text>
            <text class="rpaa-field-value">{{
              form.specialtyLabel || '—'
            }}</text>
          </view>
          <view class="rpaa-field">
            <text class="rpaa-field-label">{{
              $t('device.repairPendingExecMaintLeader')
            }}</text>
            <text class="rpaa-field-value">{{
              form.maintLeaderLabel || '—'
            }}</text>
          </view>
          <view class="rpaa-field">
            <text class="rpaa-field-label">{{
              $t('device.repairTaskMaintainer')
            }}</text>
            <text class="rpaa-field-value">{{
              form.maintainerLabel || '—'
            }}</text>
          </view>
          <view class="rpaa-field">
            <text class="rpaa-field-label">{{
              $t('device.repairTaskSafetyLeader')
            }}</text>
            <text class="rpaa-field-value">{{
              form.safetyLeaderLabel || '—'
            }}</text>
          </view>
          <view class="rpaa-field">
            <text class="rpaa-field-label">{{
              $t('device.repairTaskCooperateStaff')
            }}</text>
            <text
              class="rpaa-field-value"
              :class="{ 'rpaa-field-value--empty': !form.cooperateStaff }"
            >
              {{ form.cooperateStaff || '—' }}
            </text>
          </view>
          <view class="rpaa-field">
            <text class="rpaa-field-label">{{
              $t('device.repairPendingExecDelayDesc')
            }}</text>
            <text
              class="rpaa-field-value"
              :class="{ 'rpaa-field-value--empty': !form.delayDescription }"
            >
              {{ form.delayDescription || '—' }}
            </text>
          </view>
          <view class="rpaa-field">
            <text class="rpaa-field-label">{{
              $t('device.repairTaskPlanStart')
            }}</text>
            <text class="rpaa-field-value">{{
              form.planStartTime || '—'
            }}</text>
          </view>
          <view class="rpaa-field">
            <text class="rpaa-field-label">{{
              $t('device.repairTaskPlanEnd')
            }}</text>
            <text class="rpaa-field-value">{{ form.planEndTime || '—' }}</text>
          </view>
        </view>
      </view>

      <!-- 完工信息（只读展示） -->
      <view class="rpaa-section rpaa-section--gap">
        <view
          class="rpaa-section-head"
          hover-class="rpaa-section-head--hover"
          :hover-stay-time="100"
          @click="completionSectionExpanded = !completionSectionExpanded"
        >
          <view class="rpaa-section-title-wrap">
            <view class="rpaa-section-bar" />
            <text class="rpaa-section-title">{{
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
          class="rpaa-section-body rpaa-section-body--completion"
        >
          <text class="rpaa-readonly-desc">{{ form.completeDesc || '—' }}</text>

          <view
            v-if="completionAudioDuration"
            class="rpaa-audio"
            @click="onCompletionAudioTap"
          >
            <view class="rpaa-audio-wave">
              <view
                v-for="n in 5"
                :key="n"
                class="rpaa-audio-bar"
                :style="{ height: audioBarHeights[n - 1] }"
              />
            </view>
            <text class="rpaa-audio-duration">{{
              completionAudioDuration
            }}</text>
            <view class="rpaa-audio-play">
              <u-icon
                :name="isCompletionAudioPlaying ? 'pause' : 'play-right-fill'"
                size="28rpx"
                color="#ffffff"
              />
            </view>
          </view>

          <view v-if="completionImages.length" class="rpaa-images">
            <image
              v-for="(img, imgIdx) in completionImages"
              :key="imgIdx"
              class="rpaa-image"
              :src="img"
              mode="aspectFill"
              @click="onPreviewCompletionImage(imgIdx)"
            />
          </view>

          <!-- 维修项目（只读） -->
          <view v-if="maintItems.length" class="rpaa-maint-block">
            <view class="rpaa-maint-block-head">
              <text class="rpaa-maint-block-title">{{
                $t('device.repairPendingExecMaintItemSection')
              }}</text>
              <text class="rpaa-maint-block-count">{{
                maintItemCountText
              }}</text>
            </view>
            <view
              v-for="item in maintItems"
              :key="item.localKey"
              class="rpaa-maint-card"
            >
              <view class="rpaa-maint-card-row">
                <text class="rpaa-maint-card-label">{{
                  $t('device.repairTaskMaintItemName')
                }}</text>
                <text class="rpaa-maint-card-value">{{
                  item.itemName || '—'
                }}</text>
              </view>
              <view class="rpaa-maint-card-row">
                <text class="rpaa-maint-card-label">{{
                  $t('device.repairTaskMaintItemQaStandard')
                }}</text>
                <text class="rpaa-maint-card-value">{{
                  item.qaStandard || '—'
                }}</text>
              </view>
              <view class="rpaa-maint-card-row">
                <text class="rpaa-maint-card-label">{{
                  $t('device.repairTaskMaintItemWorkerCount')
                }}</text>
                <text class="rpaa-maint-card-value">{{
                  item.workerCount || '—'
                }}</text>
              </view>
              <view class="rpaa-maint-card-row">
                <text class="rpaa-maint-card-label">{{
                  $t('device.repairTaskMaintItemWorkHour')
                }}</text>
                <text class="rpaa-maint-card-value">{{
                  formatWorkHour(item.workHour)
                }}</text>
              </view>
              <view
                v-for="mat in item.taskMaterialList"
                :key="mat.localKey"
                class="rpaa-material-row"
              >
                <text class="rpaa-material-name">{{
                  mat.materialName || '—'
                }}</text>
                <text class="rpaa-material-qty">{{
                  mat.realUsage || '—'
                }}</text>
              </view>
            </view>
          </view>

          <!-- 工时填报（只读） -->
          <view v-if="manHourList.length" class="rpaa-manhour-block">
            <text class="rpaa-manhour-block-title">{{
              $t('device.repairPendingExecManHourSection')
            }}</text>
            <view
              v-for="(row, rowIdx) in manHourList"
              :key="row.localKey"
              class="rpaa-manhour-row"
            >
              <text class="rpaa-manhour-label">{{
                getRepairerLabel(rowIdx)
              }}</text>
              <text class="rpaa-manhour-value">{{
                formatWorkHour(row.manHour)
              }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 验收说明（可编辑） -->
      <view class="rpaa-section rpaa-section--gap">
        <view
          class="rpaa-section-head"
          hover-class="rpaa-section-head--hover"
          :hover-stay-time="100"
          @click="acceptSectionExpanded = !acceptSectionExpanded"
        >
          <view class="rpaa-section-title-wrap">
            <view class="rpaa-section-bar" />
            <text class="rpaa-section-title">{{
              $t('device.repairPendingAcceptSection')
            }}</text>
          </view>
          <u-icon
            :name="acceptSectionExpanded ? 'arrow-up' : 'arrow-down'"
            size="28rpx"
            color="#cccccc"
          />
        </view>

        <view
          v-if="acceptSectionExpanded"
          class="rpaa-section-body rpaa-section-body--completion"
        >
          <view class="rpaa-completion-input">
            <textarea
              v-model="form.acceptDesc"
              class="rpaa-textarea"
              :placeholder="$t('device.repairPendingAcceptDescPh')"
              placeholder-class="rpaa-textarea-ph"
              maxlength="200"
              :show-confirm-bar="false"
              :auto-height="false"
            />
            <view v-if="form.acceptImages.length" class="rpaa-images">
              <view
                v-for="(img, imgIdx) in form.acceptImages"
                :key="imgIdx"
                class="rpaa-image-wrap"
              >
                <image
                  class="rpaa-image"
                  :src="img"
                  mode="aspectFill"
                  @click="onPreviewAcceptImage(imgIdx)"
                />
                <view
                  class="rpaa-image-del"
                  @click.stop="onRemoveAcceptImage(imgIdx)"
                >
                  <u-icon name="close" size="20rpx" color="#ffffff" />
                </view>
              </view>
            </view>
          </view>

          <view class="rpaa-media-actions">
            <view
              class="rpaa-media-btn"
              hover-class="rpaa-media-btn--hover"
              :hover-stay-time="100"
              @click="onChooseAcceptImage"
            >
              <u-icon name="camera-fill" size="32rpx" color="#006fff" />
              <text class="rpaa-media-btn-txt">{{
                $t('device.repairPendingExecUploadPhoto')
              }}</text>
            </view>
            <view
              class="rpaa-media-btn"
              hover-class="rpaa-media-btn--hover"
              :hover-stay-time="100"
              @click="onRecordAcceptVoice"
            >
              <u-icon name="mic" size="32rpx" color="#006fff" />
              <text class="rpaa-media-btn-txt">{{
                $t('device.repairPendingExecVoiceInput')
              }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="rpaa-scroll-bottom" />
    </view>
  </scroll-view>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
import RepairRiskControlEntry from './repair-risk-control-entry.vue';
import {
  mapRiskListFromDetail,
  openRiskControlShow,
} from '../utils/risk-control-nav.js';

const props = defineProps({
  /** 详情页传入的维修任务实体，已执行/待验收状态下灌入表单 */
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

const audioBarHeights = ['16rpx', '28rpx', '20rpx', '32rpx', '18rpx'];
const isSubmitting = ref(false);
const maxImageCount = 9;
const isCompletionAudioPlaying = ref(false);

const repairSectionExpanded = ref(true);
const completionSectionExpanded = ref(true);
const acceptSectionExpanded = ref(true);
const maintItems = ref([]);
const manHourList = ref([]);
const riskList = ref([]);
const completionImages = ref([]);
const completionAudioUrl = ref('');
const completionAudioDuration = ref('');

const form = reactive({
  equipmentLabel: '',
  maintDesc: '',
  inOutLabel: '',
  serviceDeptLabel: '',
  specialtyLabel: '',
  maintLeaderLabel: '',
  maintainerLabel: '',
  safetyLeaderLabel: '',
  cooperateStaff: '',
  delayDescription: '',
  planStartTime: '',
  planEndTime: '',
  completeDesc: '',
  acceptDesc: '',
  acceptImages: [],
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

const getInOutLabel = value => ENTRUST_TYPE_LABEL[value] || '';

const getMajorLabel = value => {
  if (!value) {
    return $t('device.repairTaskSpecialtyAny');
  }
  return MAJOR_LABEL[value] || value;
};

/** 解析完工附件：图片与语音，与隐患详情页逻辑一致 */
const parseAttachments = pkg => {
  const images = [];
  let audioUrl = '';
  let audioDuration = '';
  for (const att of pkg?.attachments || []) {
    const url = buildOssDownloadUrl(att?.no || att?.url);
    if (!url) {
      continue;
    }
    const type = String(att?.type || '').toLowerCase();
    if (type === 'picture' || type === 'image') {
      images.push(url);
    } else if (!audioUrl && (type === 'audio' || type === 'video')) {
      audioUrl = url;
      const sec = Number(att?.duration);
      if (!Number.isNaN(sec) && sec > 0) {
        const pad = n => String(n).padStart(2, '0');
        audioDuration =
          sec >= 60 ? `${Math.floor(sec / 60)}'${pad(sec % 60)}` : `${sec}"`;
      }
    }
  }
  return { images, audioUrl, audioDuration };
};

const formatWorkHour = value => {
  if (value == null || value === '') {
    return '—';
  }
  const text = String(value);
  return text.endsWith('h') ? text : `${text}h`;
};

/** 已执行状态优先展示实际开始/结束时间，无则回退计划时间 */
const resolveTimeDisplay = (
  data,
  startKey,
  endKey,
  scheduleStartKey,
  scheduleEndKey
) => {
  const start = data[startKey] || data[scheduleStartKey];
  const end = data[endKey] || data[scheduleEndKey];
  return {
    start: formatDisplayDatetime(start),
    end: formatDisplayDatetime(end),
  };
};

/** 将详情接口数据灌入表单（已执行/待验收场景，字段与旧版 eqtrepaircheck 对齐） */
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
  form.maintainerLabel = accountNames.join(',') || data.accountNames || '';

  form.safetyLeaderLabel =
    data.headOfSecurityAccount?.personName ||
    data.headOfSecurityAccount?.name ||
    '';
  form.cooperateStaff = data.cooperateWithStaff || '';
  form.delayDescription = data.delayDescription || '';

  const times = resolveTimeDisplay(
    data,
    'maintTaskStartDate',
    'maintTaskEndDate',
    'scheduleStartDate',
    'scheduleEndDate'
  );
  form.planStartTime = times.start;
  form.planEndTime = times.end;

  form.completeDesc = data.completeDesc || '';
  form.acceptDesc = data.checkSuggestion || '';
  form.acceptImages = [];

  const completionAtt = parseAttachments(data.attachmentPackage);
  completionImages.value = completionAtt.images;
  completionAudioUrl.value = completionAtt.audioUrl;
  completionAudioDuration.value = completionAtt.audioDuration;

  maintItems.value = (data.taskItemList || []).map((row, index) => ({
    localKey: row.id || `detail-${index}`,
    itemName: row.itemName || row.name || '',
    qaStandard: row.qaStandard || '',
    workerCount:
      row.workerCount != null && row.workerCount !== ''
        ? String(row.workerCount)
        : '',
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

  manHourList.value = (data.manHourList || []).map((row, index) => ({
    localKey: row.id || `mh-${index}`,
    manHour:
      row.manHour != null && row.manHour !== '' ? String(row.manHour) : '',
    personName: row.repair?.personName || row.personName || '',
  }));
};

watch(
  () => props.taskDetail,
  data => {
    applyDetailToForm(data);
  },
  { immediate: true }
);

const getRepairerLabel = index => {
  const row = manHourList.value[index];
  if (row?.personName) {
    return row.personName;
  }
  return $t('device.repairPendingExecRepairerLabel', { index: index + 1 });
};

/** 待验收（YIZHIXING）：与旧版 eqtrepaircheck 一致，只读查看 riskControlShow */
const onRiskControl = () => {
  openRiskControlShow(riskList.value, {
    failToast: $t('device.repairTaskRiskOpenFail'),
  });
};

const onCompletionAudioTap = () => {
  if (!completionAudioUrl.value) {
    uni.showToast({
      title: $t('device.repairPendingExecVoicePending'),
      icon: 'none',
    });
    return;
  }
  isCompletionAudioPlaying.value = !isCompletionAudioPlaying.value;
  uni.showToast({
    title: $t('device.repairPendingExecVoicePending'),
    icon: 'none',
  });
};

const onPreviewCompletionImage = index => {
  if (!completionImages.value.length) {
    return;
  }
  uni.previewImage({ urls: completionImages.value, current: index });
};

const onChooseAcceptImage = () => {
  const remain = maxImageCount - form.acceptImages.length;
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
      form.acceptImages = form.acceptImages
        .concat(paths)
        .slice(0, maxImageCount);
    },
    fail: () => {
      uni.showToast({
        title: $t('device.repairPendingExecUploadPending'),
        icon: 'none',
      });
    },
  });
};

const onRecordAcceptVoice = () => {
  uni.showToast({
    title: $t('device.repairPendingExecVoicePending'),
    icon: 'none',
  });
};

const onRemoveAcceptImage = index => {
  form.acceptImages.splice(index, 1);
};

const onPreviewAcceptImage = index => {
  if (!form.acceptImages.length) {
    return;
  }
  uni.previewImage({ urls: form.acceptImages, current: index });
};

/** 提交审核前校验：验收说明必填 */
const validateBeforeSubmit = () => {
  if (!String(form.acceptDesc || '').trim()) {
    uni.showToast({
      title: $t('device.repairPendingAcceptValidateDesc'),
      icon: 'none',
    });
    return false;
  }
  return true;
};

/** 合并验收表单到详情实体，供后续工作流/验收接口使用 */
const buildSubmitPayload = () => {
  const base = props.taskDetail ? { ...props.taskDetail } : {};
  base.checkSuggestion = String(form.acceptDesc || '').trim();
  if (!base.acceptanceAttachmentPackage) {
    base.acceptanceAttachmentPackage = {
      id: null,
      orgId: base.orgId || null,
      attachments: [],
    };
  }
  return base;
};

const handleTransfer = () => {
  emit('transfer');
};

/** 校验并返回提交 payload；校验失败返回 false */
const handleSubmitAudit = () => {
  if (!validateBeforeSubmit()) {
    return false;
  }
  return buildSubmitPayload();
};

defineExpose({
  handleTransfer,
  handleSubmitAudit,
});
</script>

<style lang="scss" scoped>
.rpaa-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.rpaa-content {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
}

.rpaa-summary {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.rpaa-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
}

.rpaa-section--gap {
  margin-top: 24rpx;
}

.rpaa-section-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  box-sizing: border-box;
}

.rpaa-section-head--hover {
  opacity: 0.92;
}

.rpaa-section-title-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.rpaa-section-bar {
  width: 6rpx;
  height: 28rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  flex-shrink: 0;
}

.rpaa-section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.rpaa-section-body {
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.rpaa-section-body--completion {
  padding-bottom: 24rpx;
}

.rpaa-field {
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

.rpaa-field--summary:first-child {
  border-top: none;
}

.rpaa-field--block {
  flex-direction: column;
  align-items: stretch;
  gap: 16rpx;
}

.rpaa-field-block-head {
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.rpaa-field-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
}

.rpaa-required {
  font-size: 28rpx;
  color: $errorColor;
  line-height: 40rpx;
  margin-right: 4rpx;
}

.rpaa-field-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
  flex-shrink: 0;
}

.rpaa-field-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
  word-break: break-all;
}

.rpaa-field-value--multiline {
  text-align: left;
  line-height: 44rpx;
  width: 100%;
}

.rpaa-field-value--empty {
  color: $textLighterColor;
}

.rpaa-risk-tag {
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
  background-color: #fff7e8;
  flex-shrink: 0;
}

.rpaa-risk-tag--hover {
  opacity: 0.9;
}

.rpaa-risk-tag-txt {
  font-size: 24rpx;
  color: #ff8f1f;
  line-height: 34rpx;
}

.rpaa-readonly-desc {
  display: block;
  font-size: 28rpx;
  color: $textColor;
  line-height: 44rpx;
  word-break: break-all;
}

.rpaa-audio {
  margin-top: 20rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 24rpx;
  border-radius: 40rpx;
  background: linear-gradient(90deg, #e8f3ff 0%, #f0f7ff 100%);
  box-sizing: border-box;
}

.rpaa-audio-wave {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  gap: 6rpx;
  height: 32rpx;
}

.rpaa-audio-bar {
  width: 6rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
}

.rpaa-audio-duration {
  flex: 1;
  font-size: 26rpx;
  color: $mainColor;
  line-height: 36rpx;
}

.rpaa-audio-play {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: $mainColor;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rpaa-images {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 16rpx;
}

.rpaa-image-wrap {
  position: relative;
  width: 160rpx;
  height: 160rpx;
}

.rpaa-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background-color: #f0f0f0;
}

.rpaa-image-del {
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

.rpaa-maint-block {
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid $borderLightColor;
}

.rpaa-maint-block-head {
  display: flex;
  flex-direction: row;
  align-items: baseline;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.rpaa-maint-block-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.rpaa-maint-block-count {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.rpaa-maint-card {
  padding: 20rpx 0;
  border-top: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.rpaa-maint-card-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
  min-height: 72rpx;
  padding: 8rpx 0;
  box-sizing: border-box;
}

.rpaa-maint-card-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
  flex-shrink: 0;
}

.rpaa-maint-card-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
  word-break: break-all;
}

.rpaa-material-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 12rpx 20rpx;
  margin-top: 8rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.rpaa-material-name {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: $textColor;
  line-height: 36rpx;
  word-break: break-all;
}

.rpaa-material-qty {
  flex-shrink: 0;
  font-size: 26rpx;
  color: $textColor;
  line-height: 36rpx;
}

.rpaa-manhour-block {
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid $borderLightColor;
}

.rpaa-manhour-block-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
  margin-bottom: 8rpx;
}

.rpaa-manhour-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  min-height: 72rpx;
  padding: 8rpx 0;
  box-sizing: border-box;
}

.rpaa-manhour-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.rpaa-manhour-value {
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.rpaa-completion-input {
  width: 100%;
  min-height: 200rpx;
  padding: 20rpx;
  border-radius: 12rpx;
  background-color: #f6f8fb;
  box-sizing: border-box;
}

.rpaa-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 44rpx;
  box-sizing: border-box;
}

.rpaa-textarea-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.rpaa-media-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
  margin-top: 20rpx;
}

.rpaa-media-btn {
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

.rpaa-media-btn--hover {
  opacity: 0.9;
}

.rpaa-media-btn-txt {
  font-size: 26rpx;
  color: $mainColor;
  line-height: 36rpx;
}

.rpaa-scroll-bottom {
  height: 32rpx;
}
</style>
