<template>
  <view class="hda-page hda-page--footer">
    <custom-nav-bar :title="$t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.828883')" :show-back="true"
      bg-color="#ffffff" :blur="false" />

    <scroll-view class="hda-scroll" scroll-y :show-scrollbar="false">
      <view class="hda-content">
        <view class="hda-section">
          <view class="hda-section-head" hover-class="hda-section-head--hover" :hover-stay-time="100"
            @click="isSectionExpanded = !isSectionExpanded">
            <view class="hda-section-title-wrap">
              <view class="hda-section-bar" />
              <text class="hda-section-title">{{ $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.3f6453')
                }}</text>
            </view>
            <u-icon :name="isSectionExpanded ? 'arrow-up' : 'arrow-down'" size="28rpx" color="#cccccc" />
          </view>

          <view v-if="isSectionExpanded" class="hda-section-body">
            <view class="hda-field hda-field--equipment">
              <view class="hda-field-label-row">
                <text class="hda-required">*</text>
                <text class="hda-field-label">{{ $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.5aa465')
                  }}</text>
              </view>
              <view class="hda-field-value-wrap">
                <view class="hda-field-select" hover-class="hda-field--hover" :hover-stay-time="100"
                  @click="onSelectEquipment">
                  <text class="hda-field-placeholder" :class="{ 'hda-field-value--filled': form.equipmentLabel }">
                    {{ form.equipmentLabel || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.9dde64') }}
                  </text>
                </view>
                <view class="hda-scan-btn" hover-class="hda-scan-btn--hover" :hover-stay-time="100"
                  @click.stop="onScanEquipment">
                  <image class="hda-scan-icon" src="/static/image/hidden-danger-manage/scan-code.png"
                    mode="aspectFit" />
                </view>
              </view>
            </view>

            <view class="hda-fields-after-equipment"
              :class="{ 'hda-fields-after-equipment--locked': !hasEquipmentSelected }">
              <view class="hda-field">
                <view class="hda-field-label-row">
                  <text class="hda-field-label">{{ $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.03f823')
                    }}</text>
                </view>
                <input v-model="form.faultPosition" class="hda-input" type="text"
                  :placeholder="$t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.9be657')"
                  placeholder-class="hda-input-ph" :disabled="!hasEquipmentSelected" />
              </view>

              <view class="hda-field hda-field--select" :hover-class="hasEquipmentSelected ? 'hda-field--hover' : ''"
                :hover-stay-time="100" @click="openDatetimePicker('findDate')">
                <view class="hda-field-label-row">
                  <text class="hda-field-label">{{ $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.a483c6')
                    }}</text>
                </view>
                <text class="hda-field-placeholder" :class="{ 'hda-field-value--filled': form.findDate }">
                  {{ form.findDate || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.3001a9') }}
                </text>
              </view>

              <view class="hda-field">
                <view class="hda-field-label-row">
                  <text class="hda-field-label">{{ $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.0351d9')
                    }}</text>
                </view>

                <input v-model="form.findAreaName" class="hda-input" type="text"
                  :placeholder="$t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.9be657')"
                  placeholder-class="hda-input-ph" :disabled="!hasEquipmentSelected" />
              </view>

              <view class="hda-field hda-field--select" :hover-class="hasEquipmentSelected ? 'hda-field--hover' : ''"
                :hover-stay-time="100" @click="openSpecialtyPicker">
                <view class="hda-field-label-row">
                  <text class="hda-field-label">{{ $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.e22fae')
                    }}</text>
                </view>
                <text class="hda-field-placeholder" :class="{ 'hda-field-value--filled': form.specialty }">
                  {{ form.specialty || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.d2ad4f') }}
                </text>
              </view>

              <view class="hda-field hda-field--select" :hover-class="hasEquipmentSelected ? 'hda-field--hover' : ''"
                :hover-stay-time="100" @click="openDatetimePicker('expectDate')">
                <view class="hda-field-label-row">
                  <text class="hda-field-label">{{ $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.44e6a8')
                    }}</text>
                </view>
                <text class="hda-field-placeholder" :class="{ 'hda-field-value--filled': form.expectDate }">
                  {{ form.expectDate || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.d2ad4f') }}
                </text>
              </view>

              <view class="hda-field hda-field--block">
                <view class="hda-field-label-row">
                  <text class="hda-field-label hda-field-label--block">{{
                    $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.09b591') }}</text>
                  <text v-if="isRecording" class="hda-recording-tip">{{
                    $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.30133c') }}</text>
                </view>
                <view class="hda-symptom-block">
                  <view class="hda-symptom-input">
                    <textarea v-model="form.description" class="hda-textarea"
                      :placeholder="hasEquipmentSelected ? $t('ehs.hiddenDanger.descPlaceholderWithMedia') : $t('ehs.hiddenDanger.selectEquipmentFirst')"
                      placeholder-class="hda-textarea-ph" maxlength="500" :show-confirm-bar="false" :auto-height="false"
                      :disabled="!hasEquipmentSelected" />
                    <view v-if="form.images.length" class="hda-images">
                      <view v-for="(img, imgIdx) in form.images" :key="imgIdx" class="hda-image-wrap">
                        <image class="hda-image" :src="resolveBugReportImageUrl(img)" mode="aspectFill"
                          @click="onPreviewImage(imgIdx)" />
                        <view class="hda-image-del" @click.stop="onRemoveImage(imgIdx)">
                          <u-icon name="close" size="20rpx" color="#ffffff" />
                        </view>
                      </view>
                    </view>
                    <view v-if="form.audioPath" class="hda-audio" @click="onAudioTap">
                      <view class="hda-audio-wave">
                        <view v-for="n in 5" :key="n" class="hda-audio-bar"
                          :style="{ height: audioBarHeights[n - 1] }" />
                      </view>
                      <text class="hda-audio-duration">{{ form.audioDuration }}</text>
                      <view class="hda-audio-play">
                        <u-icon :name="isAudioPlaying ? 'pause' : 'play-right-fill'" size="28rpx" color="#ffffff" />
                      </view>
                      <view class="hda-audio-del" @click.stop="onDeleteAudio">
                        <u-icon name="close" size="20rpx" color="#ffffff" />
                      </view>
                    </view>
                  </view>

                  <view class="hda-media-actions">
                    <view class="hda-media-btn" :hover-class="hasEquipmentSelected ? 'hda-media-btn--hover' : ''"
                      :hover-stay-time="100" @click="onChooseImage">
                      <u-icon name="camera-fill" size="32rpx" color="#006fff" />
                      <text class="hda-media-btn-txt">{{ $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.30c707')
                        }}</text>
                    </view>
                    <view v-if="!form.audioPath" class="hda-media-btn"
                      :hover-class="hasEquipmentSelected ? 'hda-media-btn--hover' : ''" :hover-stay-time="100"
                      @touchstart.stop.prevent="onVoiceTouchStart" @touchend.stop.prevent="onVoiceTouchEnd"
                      @touchcancel.stop.prevent="onVoiceTouchCancel">
                      <u-icon name="mic" size="32rpx" color="#006fff" />
                      <text class="hda-media-btn-txt">{{ $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.d1c793')
                        }}</text>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>

        <view class="hda-scroll-bottom" />
      </view>
    </scroll-view>

    <view class="hda-footer">
      <view v-if="showSaveBtn" class="hda-footer-btn hda-footer-btn--primary hda-footer-btn--full"
        :class="{ 'hda-footer-btn--disabled': !hasEquipmentSelected || isSubmitting }"
        :hover-class="hasEquipmentSelected && !isSubmitting ? 'hda-footer-btn--active' : ''" :hover-stay-time="100"
        @click="onSave">
        <text class="hda-footer-btn-txt">{{ $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.7cc0da') }}</text>
      </view>
      <template v-else-if="showSubmitDelete">
        <view class="hda-footer-btn hda-footer-btn--ghost" hover-class="hda-footer-btn--active" :hover-stay-time="100"
          @click="onDelete">
          <text class="hda-footer-btn-txt hda-footer-btn-txt--ghost">{{
            $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.9a39d0') }}</text>
        </view>
        <view class="hda-footer-btn hda-footer-btn--primary" :class="{ 'hda-footer-btn--disabled': isSubmitting }"
          :hover-class="!isSubmitting ? 'hda-footer-btn--active' : ''" :hover-stay-time="100" @click="onSubmitReport">
          <text class="hda-footer-btn-txt">{{ submitWorkflowButton?.operateName ||
            $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.c00948') }}</text>
        </view>
      </template>
    </view>

    <u-datetime-picker :show="datetimePickerShow" v-model="datetimePickerValue" mode="datetime"
      @confirm="onDatetimeConfirm" @cancel="datetimePickerShow = false" @close="datetimePickerShow = false" />

    <u-picker :show="specialtyPickerShow" :columns="specialtyPickerColumns" key-name="label"
      @confirm="onSpecialtyConfirm" @cancel="specialtyPickerShow = false" @close="specialtyPickerShow = false" />
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { reactive, ref, computed } from 'vue';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import {
  buildAttachmentPackage,
  collectChooseImagePaths,
  createLocalImageItem,
  parseBugReportAttachments,
  resolveBugReportImageUrl,
  uploadBugReportMedia,
} from './utils/bug-report-attachment.js';
import { createBugReportAudioRecorder } from './utils/bug-report-audio.js';
import {
  actWorkflowButton,
  fetchBugReportWorkflow,
  getCurrentAccountId,
  getSubmitReportWorkflowButton,
  shouldShowBugReportSave,
  shouldShowBugReportSubmit,
} from './utils/bug-report-workflow.js';
const { t } = useI18n();

const EQUIPMENT_SELECTION_KEY = 'hiddenDangerEquipmentSelection';

const userStore = userInfoStore();
const userInfo = userStore.userInfo;

const orgId = computed(() => userInfo?.currentOrgId || userInfo?.orgUnit?.id || '');

const isSectionExpanded = ref(true);
const maxImageCount = 9;
const isSubmitting = ref(false);
const isRecording = ref(false);
const isAudioPlaying = ref(false);
const audioBarHeights = ['16rpx', '28rpx', '20rpx', '32rpx', '18rpx'];
const audioItem = ref(null);

// 保存成功后持有记录 ID 与状态；工作流定义驱动底部按钮
const recordId = ref('');
const recordStatus = ref('');
const workFlowDef = ref(null);
const attachmentPackageId = ref(null);

const selectedEquipment = ref(null);

// 与旧版 addrecord mounted 一致：发现时间默认当前时刻，展示 yyyy-MM-dd HH:mm:ss
const formatDatetime = (timestamp) => {
  const d = new Date(timestamp);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const getNowDatetimeText = () => formatDatetime(Date.now());

// 与旧版 addrecord mounted 一致：在发现时间基础上日期 +1 天（时刻不变）
const getDefaultExpectDatetimeText = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return formatDatetime(d.getTime());
};

const form = reactive({
  equipmentLabel: '',
  equipment: { id: '', name: '' },

  faultPosition: '',
  findDate: getNowDatetimeText(), // 发现时间，默认当前时间，可点击修改
  findAreaName: '',
  specialty: '', // 展示用中文
  major: null, // 提交接口 MajorEnum，不限为 null
  expectDate: getDefaultExpectDatetimeText(), // 期望处理时间，默认当前时间+1天，可点击修改
  description: '', // 症状
  audioPath: '',
  audioDuration: '',
  images: [],
});

const syncFormAudio = (item) => {
  audioItem.value = item;
  form.audioPath = item?.url || item?.filePath || '';
  form.audioDuration = item?.duration || '';
};

const clearFormAudio = () => {
  audioItem.value = null;
  form.audioPath = '';
  form.audioDuration = '';
};

const getFormAudioAttachment = () => audioItem.value?.attachment || null;

// 已选设备后才允许填写下方字段与提交
const hasEquipmentSelected = computed(() => !!(selectedEquipment.value?.id || form.equipment.id));

const ensureEquipmentSelected = () => {
  if (!hasEquipmentSelected.value) {
    uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.584773'), icon: 'none' });
    return false;
  }
  return true;
};

// u-picker columns 为「列」的二维数组；对象项用 key-name 指定展示字段
const SPECIALTY_OPTIONS = [
  { value: '', label: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.e76fa1') },
  { value: 'JIXIE', label: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.241801') },
  { value: 'GONGYI', label: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.e780c5') },
  { value: 'DIANQI', label: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.279ccf') },
  { value: 'OTHER', label: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.b41ebf') },
];
const specialtyPickerColumns = [SPECIALTY_OPTIONS];

const normalizeStatusCode = (status) => (status ? String(status).toUpperCase() : '');

const formatEquipmentLabel = (eq) => {
  const code = eq?.code || '';
  const name = eq?.name || '';
  if (code && name) {
    return `【${code}】${name}`;
  }
  return code || name || '';
};

const resolveMajorCode = (major) => {
  if (major == null || major === '') {
    return '';
  }
  if (typeof major === 'object') {
    return major.code || major.value || '';
  }
  return String(major);
};

const resolveMajorDisplay = (major) => {
  const code = resolveMajorCode(major).toUpperCase();
  if (!code) {
    return { major: null, specialty: '' };
  }
  const opt = SPECIALTY_OPTIONS.find((o) => o.value === code);
  return { major: code, specialty: opt?.label || code };
};

/** 将详情接口数据回填到登记表单（列表 XINJIAN 点击进入） */
const detailItem = ref({})
const applyDetailToForm = (raw) => {
  detailItem.value = raw;

  const eq = raw?.equipment || {};
  recordId.value = raw?.id || '';
  recordStatus.value = normalizeStatusCode(raw?.status);
  attachmentPackageId.value = raw?.attachmentPackage?.id ?? null;

  selectedEquipment.value = eq?.id ? eq : null;
  form.equipmentLabel = formatEquipmentLabel(eq);
  form.equipment.id = eq.id || '';
  form.equipment.name = eq.name || '';
  form.faultPosition = raw.faultPosition || '';
  form.findDate = raw.findDate ? formatDatetime(raw.findDate) : getNowDatetimeText();
  form.findAreaName = raw.findAreaName || '';
  const { major, specialty } = resolveMajorDisplay(raw.major);
  form.major = major;
  form.specialty = specialty;

  form.expectDate = raw.expectDate ? formatDatetime(raw.expectDate) : getDefaultExpectDatetimeText();
  form.description = raw.description || '';
  const { images, audioUrl, audioDuration, audioAttachment } = parseBugReportAttachments(raw.attachmentPackage);
  form.images = images;
  if (audioUrl) {
    syncFormAudio({
      url: audioUrl,
      duration: audioDuration,
      attachment: audioAttachment,
    });
  } else {
    clearFormAudio();
  }
};

const loadRecordDetail = async (id) => {
  if (!id) {
    return;
  }
  uni.showLoading({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.469f76'), mask: true });
  try {
    const res = await API.hiddenDanger.getReportsInfo(id);
    if (res?.status !== 'success' || !res?.data) {
      uni.showToast({ title: res?.message || t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.a2294a'), icon: 'none' });
      return;
    }
    applyDetailToForm(res.data);
    await loadWorkflow();
  } catch (err) {
    console.error('[add-hidden-danger] load detail failed', err);
    uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.33a097'), icon: 'none' });
  } finally {
    uni.hideLoading();
  }
};

/** 工作流入参：已保存单用详情，新建用当前用户占位 creator/finderAccount */
const buildWorkflowReport = () => {
  if (detailItem.value?.id || recordId.value) {
    return {
      ...detailItem.value,
      id: recordId.value || detailItem.value.id,
    };
  }
  const accountId = getCurrentAccountId(userInfo);
  return {
    wfInstanceId: null,
    taskId: null,
    creator: accountId ? { id: accountId } : null,
    finderAccount: accountId ? { id: accountId } : null,
  };
};

/** 拉取当前节点可操作按钮，驱动保存/提交上报展示 */
const loadWorkflow = async () => {
  if (!orgId.value) {
    workFlowDef.value = null;
    return;
  }

  workFlowDef.value = await fetchBugReportWorkflow({
    report: buildWorkflowReport(),
    orgId: orgId.value,
  });
};

onLoad((options) => {
  if (options?.id) {
    loadRecordDetail(options.id);
    loadWorkflow();
  }
});

// 底部按钮由工作流 operateInfoList 决定，与旧版登记页 workflowmix 一致
const submitWorkflowButton = computed(() =>
  getSubmitReportWorkflowButton(workFlowDef.value)
);

const showSaveBtn = computed(() => shouldShowBugReportSave(workFlowDef.value));

const showSubmitDelete = computed(() =>
  shouldShowBugReportSubmit(workFlowDef.value, recordId.value)
);

// getChildEquipmentsOfTreeNode
const datetimePickerShow = ref(false);
const datetimePickerValue = ref(Date.now());
const datetimePickerField = ref('');
const specialtyPickerShow = ref(false);

const onSelectEquipment = () => {
  const selectedId = selectedEquipment.value?.id || '';
  uni.navigateTo({
    url: `/pages/hidden-danger-manage/select-equitment?orgId=${orgId.value}&selectedId=${selectedId}`,
    fail: () => {
      uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.95e6e4'), icon: 'none' });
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
  // console.log('刚刚航航刚好取到了', selectedEquipment.value);
  form.equipmentLabel = label;
  form.equipment.id = item.id;
  form.equipment.name = item.name;

  fetchProcessSectionById(item.id);
};

const fetchProcessSectionById = async (id) => {
  const res = await API.hiddenDanger.getProcessSectionById({ id: id });
  if (res.status === 'success') {
    // console.log(res.data);
    form.findAreaName = res.data.name;

    // return res.data;
  }
  // return null;
};

onShow(() => {
  consumeEquipmentSelection();
});

const onScanEquipment = () => {
  // uni.navigateTo({
  //   url: '/pages/mine/scan/code',
  //   fail: () => {
  //     uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.e41a72'), icon: 'none' });
  //   },
  // });

  uni.scanCode({
    scanType: ['qrCode'],
    success: async (res) => {
      console.log(res.result);

      const data = await API.shiftHandover.getChildEquipmentsOfTreeNode(buildEquipmentParams(res.result));
      const rows = Array.isArray(data?.data) ? data.data : [];
      if (rows.length > 0) {

        selectedEquipment.value = rows[0];
        form.equipmentLabel = rows[0].name;
        form.equipment.id = rows[0].id;
        form.equipment.name = rows[0].name;
      }
    },
    fail: (error) => {
      uni.showToast({ title: error.errMsg, icon: 'none' });
    },
  });

};



// 提交接口要求毫秒时间戳，与旧版 addrecord 的 findDate/expectDate 一致
const parseDatetimeToTimestamp = (value) => {
  if (value == null || value === '') {
    return null;
  }
  if (typeof value === 'number') {
    return value;
  }
  const normalized = String(value).trim().replace(' ', 'T');
  const ts = new Date(normalized).getTime();
  return Number.isNaN(ts) ? null : ts;
};

const openDatetimePicker = (field) => {
  if (!ensureEquipmentSelected()) {
    return;
  }
  datetimePickerField.value = field;
  const raw = field === 'findDate' ? form.findDate : form.expectDate;
  const parsed = parseDatetimeToTimestamp(raw);
  datetimePickerValue.value = parsed != null ? parsed : Date.now();
  datetimePickerShow.value = true;
};

const onDatetimeConfirm = (e) => {
  const ts = e?.value ?? datetimePickerValue.value;
  const text = formatDatetime(ts);
  if (datetimePickerField.value === 'findDate') {
    form.findDate = text;
  } else if (datetimePickerField.value === 'expectDate') {
    form.expectDate = text;
  }
  datetimePickerShow.value = false;
};

const openSpecialtyPicker = () => {
  if (!ensureEquipmentSelected()) {
    return;
  }
  specialtyPickerShow.value = true;
};

const onSpecialtyConfirm = (e) => {
  const item = e?.value?.[0];
  if (item && typeof item === 'object') {
    form.specialty = item.label;
    // 与旧版 addrecord 一致：选「不限」时 major 传 null
    form.major = item.value ? item.value : null;
  }
  specialtyPickerShow.value = false;
};

const audioRecorder = createBugReportAudioRecorder({
  onStarted: () => {
    isRecording.value = true;
  },
  onStopped: (res) => {
    isRecording.value = false;
    const tempFilePath = res?.tempFilePath || '';
    if (!tempFilePath) {
      return;
    }
    const durationSec = Math.ceil((Number(res?.duration) || 0) / 1000);
    if (durationSec < 1) {
      uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.14176f'), icon: 'none' });
      return;
    }
    syncFormAudio(audioRecorder.buildLocalAudioItem(res));
  },
  onError: () => {
    isRecording.value = false;
  },
  onPlayStateChange: (playing) => {
    isAudioPlaying.value = playing;
  },
});

const onVoiceTouchStart = () => {
  if (!ensureEquipmentSelected()) {
    return;
  }
  if (form.audioPath) {
    uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.1173de'), icon: 'none' });
    return;
  }
  audioRecorder.stopPlayback();
  isAudioPlaying.value = false;
  audioRecorder.onPressStart();
};

const onVoiceTouchEnd = () => {
  audioRecorder.onPressEnd();
};

const onVoiceTouchCancel = () => {
  isRecording.value = false;
  audioRecorder.onPressCancel();
};

const onAudioTap = () => {
  if (!form.audioPath) {
    return;
  }
  audioRecorder.play(form.audioPath);
};

const onDeleteAudio = () => {
  uni.showModal({
    title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.456d65'),
    content: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.7cd0d3'),
    confirmColor: '#006fff',
    success: (res) => {
      if (!res.confirm) {
        return;
      }
      audioRecorder.stopPlayback();
      isAudioPlaying.value = false;
      clearFormAudio();
    },
  });
};

onUnload(() => {
  audioRecorder.destroy();
});

const onChooseImage = () => {
  if (!ensureEquipmentSelected()) {
    return;
  }
  const remain = maxImageCount - form.images.length;
  if (remain <= 0) {
    uni.showToast({ title: `最多上传 ${maxImageCount} 张`, icon: 'none' });
    return;
  }
  uni.chooseImage({
    count: remain,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const tempFiles = Array.isArray(res.tempFiles) ? res.tempFiles : [];
      const paths = collectChooseImagePaths(res, remain);
      const newItems = paths.map((path, index) => {
        const file = tempFiles[index];
        return createLocalImageItem(path, file?.name);
      });
      form.images = form.images.concat(newItems).slice(0, maxImageCount);
    },
  });
};

const onRemoveImage = (index) => {
  form.images.splice(index, 1);
};

const onPreviewImage = (index) => {
  const urls = form.images.map(item => resolveBugReportImageUrl(item)).filter(Boolean);
  uni.previewImage({ urls, current: urls[index] || urls[0] });
};

const uploadFormAttachments = async () => {
  await uploadBugReportMedia(API.hiddenDanger.uploadBugReportAttachments, {
    images: form.images,
    audio: audioItem.value,
  });
  if (audioItem.value?.url) {
    syncFormAudio(audioItem.value);
  }
};

const buildFormAttachmentPackage = () =>
  buildAttachmentPackage({
    packageId: attachmentPackageId.value ?? detailItem.value?.attachmentPackage?.id ?? null,
    orgId: orgId.value,
    images: form.images,
    audioAttachment: getFormAudioAttachment(),
  });

const resetForm = () => {
  recordId.value = '';
  recordStatus.value = '';
  workFlowDef.value = null;
  detailItem.value = {};
  attachmentPackageId.value = null;
  selectedEquipment.value = null;
  form.equipmentLabel = '';
  form.equipment.id = '';
  form.equipment.name = '';
  form.faultPosition = '';
  form.findDate = getNowDatetimeText();
  form.findAreaName = ''; // 发现地点
  form.specialty = '';
  form.major = null;
  form.expectDate = getDefaultExpectDatetimeText();
  form.description = ''; // 症状
  clearFormAudio();
  form.images = [];
};

const onDelete = () => {
  uni.showModal({
    title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.456d65'),
    content: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.b5163c'),
    confirmColor: '#006fff',
    success: async (res) => {
      if (!res.confirm) {
        return;
      }
      if (recordId.value) {
        uni.showLoading({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.1c6630'), mask: true });
        try {
          // const withdrawRes = await API.hiddenDanger.goWithdraw({ id: recordId.value });
          console.log('recordId.value++++是的是的是的是的___+++++', recordId.value);

          //  return
          const deleteRes = await API.hiddenDanger.deleteReport({ id: recordId.value });
          if (deleteRes?.status !== 'success') {
            uni.showToast({ title: deleteRes?.message || t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.4acd9f'), icon: 'none' });
            return;
          }
          uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.6de645'), icon: 'success' });
          resetForm();
          // 回列表后由列表页 onShow 读取并刷新
          uni.setStorageSync('hiddenDangerListNeedRefresh', true);
          uni.navigateBack({
            fail: () => {
              uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.286275'), icon: 'none' });
            },
          });
        } catch (err) {
          console.error('[add-hidden-danger] delete failed', err);
          uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.4acd9f'), icon: 'none' });
        } finally {
          uni.hideLoading();
        }
        return;
      }
      resetForm();
      uni.navigateBack({
        fail: () => {
          uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.64de26'), icon: 'none' });
        },
      });
    },
  });
};

const validateForm = () => {
  if (!ensureEquipmentSelected()) {
    return false;
  }
  if (form.expectDate && form.findDate) {
    const expectTs = parseDatetimeToTimestamp(form.expectDate);
    const findTs = parseDatetimeToTimestamp(form.findDate);
    if (expectTs != null && findTs != null && expectTs <= findTs) {
      uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.f6117e'), icon: 'none' });
      return false;
    }
  }
  if (!String(form.description || '').trim()) {
    uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.50124a'), icon: 'none' });
    return false;
  }
  return true;
};

const buildFormParams = (status) => ({
  orgId: orgId.value,
  equipment: selectedEquipment.value,
  description: form.description,
  expectDate: parseDatetimeToTimestamp(form.expectDate),
  findDate: parseDatetimeToTimestamp(form.findDate),
  findAreaName: form.findAreaName,
  faultPosition: form.faultPosition,
  major: form.major,
  status,
  isAuditorCheck: false,
  attachmentPackage: buildFormAttachmentPackage(),
  finderAccount: {
    id: userInfo.accountId,
    name: userInfo.personName,
  },
  bugRepairType: null,
  bugType: null,
  processMode: null,
  comment: '',
});

const applySaveSuccess = async (data) => {
  const prevAudioItem = audioItem.value
    ? {
      url: audioItem.value.url || form.audioPath,
      filePath: audioItem.value.filePath,
      duration: audioItem.value.duration || form.audioDuration,
      durationSec: audioItem.value.durationSec,
      attachment: audioItem.value.attachment ? { ...audioItem.value.attachment } : null,
    }
    : null;
  recordId.value = data?.id || '';
  if (data) {
    detailItem.value = { ...detailItem.value, ...data };
    recordStatus.value = normalizeStatusCode(data?.status);
    attachmentPackageId.value = data?.attachmentPackage?.id ?? attachmentPackageId.value;
    if (data?.attachmentPackage) {
      const parsed = parseBugReportAttachments(data.attachmentPackage);
      form.images = parsed.images;
      if (parsed.audioUrl) {
        syncFormAudio({
          url: parsed.audioUrl,
          duration: parsed.audioDuration,
          attachment: parsed.audioAttachment,
        });
      }
    }
  }
  if (recordId.value) {
    await loadRecordDetail(recordId.value);
    if (!form.audioPath && prevAudioItem?.attachment?.no) {
      syncFormAudio(prevAudioItem);
    }
  } else {
    await loadWorkflow();
  }
};

const onSave = async () => {
  if (isSubmitting.value) {
    return;
  }
  if (!validateForm()) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.d57dc5'), mask: true });
  try {
    await uploadFormAttachments();
    const params = buildFormParams('XINJIAN');
    const res = recordId.value
      ? await API.hiddenDanger.updateReport({ ...detailItem.value, ...params, id: recordId.value })
      : await API.hiddenDanger.createBugReport(params);
    if (res.status === 'success') {
      await applySaveSuccess(res.data);
      uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.65d6ad'), icon: 'success' });
    } else {
      uni.showToast({ title: res?.message || t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.9a5b62'), icon: 'none' });
    }
  } catch (err) {
    console.error('[add-hidden-danger] save failed', err);
    uni.showToast({ title: err?.message || t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.9a5b62'), icon: 'none' });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

const onSubmitReport = async () => {
  if (isSubmitting.value) {
    return;
  }
  const button = submitWorkflowButton.value;
  if (!button) {
    uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.cc3b32'), icon: 'none' });
    return;
  }
  if (!recordId.value) {
    uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.663e93'), icon: 'none' });
    return;
  }
  if (!validateForm()) {
    return;
  }
  if (!workFlowDef.value) {
    uni.showToast({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.169203'), icon: 'none' });
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.61d2c2'), mask: true });
  try {
    await uploadFormAttachments();
    const params = {
      ...detailItem.value,
      equipment: selectedEquipment.value || detailItem.value?.equipment,
      description: form.description,
      expectDate: parseDatetimeToTimestamp(form.expectDate),
      findDate: parseDatetimeToTimestamp(form.findDate),
      findAreaName: form.findAreaName,
      faultPosition: form.faultPosition,
      major: form.major,
      attachmentPackage: buildFormAttachmentPackage(),
    };

    const res = await API.hiddenDanger.updateReport(params);
    if (res?.status !== 'success') {
      uni.showToast({ title: res?.message || t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.154f8b'), icon: 'none' });
      return;
    }

    const updated = res.data || params;
    detailItem.value = { ...detailItem.value, ...updated };

    const wfRes = await actWorkflowButton({
      button,
      workFlowDef: workFlowDef.value,
      report: detailItem.value,
    });
    if (wfRes?.status === 'success') {
      uni.showToast({ title: button.operateName || t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.bff13f'), icon: 'success' });
      uni.setStorageSync('hiddenDangerListNeedRefresh', true);
      uni.navigateBack({
        fail: () => {
          resetForm();
        },
      });
    } else {
      uni.showToast({ title: wfRes?.message || t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.7e19df'), icon: 'none' });
    }
  } catch (err) {
    console.error('[add-hidden-danger] submit failed', err);
    uni.showToast({ title: err?.message || t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.154f8b'), icon: 'none' });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};
</script>

<style lang="scss" scoped>
.hda-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: $appBgColor;
  box-sizing: border-box;
}

.hda-page--footer {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.hda-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.hda-content {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
}

.hda-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
}

.hda-section-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  box-sizing: border-box;
}

.hda-section-head--hover {
  opacity: 0.92;
}

.hda-section-title-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.hda-section-bar {
  width: 6rpx;
  height: 28rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  flex-shrink: 0;
}

.hda-section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.hda-section-body {
  padding: 0 24rpx 24rpx;
  box-sizing: border-box;
}

.hda-fields-after-equipment--locked {
  opacity: 0.55;
}

.hda-field {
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

.hda-field--hover {
  opacity: 0.92;
}

.hda-field--equipment {
  align-items: center;
}

.hda-field--block {
  flex-direction: column;
  align-items: stretch;
  gap: 16rpx;
}

.hda-field-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
}

.hda-required {
  font-size: 28rpx;
  color: $errorColor;
  line-height: 40rpx;
  margin-right: 4rpx;
}

.hda-field-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.hda-field-label--block {
  color: $textColor;
}

.hda-recording-tip {
  margin-left: 16rpx;
  font-size: 24rpx;
  color: $mainColor;
  line-height: 40rpx;
}

.hda-field-value-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 16rpx;
}

.hda-field-select {
  flex: 1;
  min-width: 0;
  display: flex;
  justify-content: flex-end;
}

.hda-field-placeholder {
  font-size: 28rpx;
  color: $textLighterColor;
  line-height: 40rpx;
  text-align: right;
}

.hda-field-value--filled {
  color: $textColor;
}

.hda-scan-btn {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hda-scan-btn--hover {
  opacity: 0.85;
}

.hda-scan-icon {
  width: 40rpx;
  height: 40rpx;
}

.hda-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
}

.hda-input-ph,
.hda-textarea-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.hda-symptom-block {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  width: 100%;
}

.hda-symptom-input {
  width: 100%;
  min-height: 200rpx;
  padding: 20rpx;
  border-radius: 12rpx;
  background-color: #f6f8fb;
  box-sizing: border-box;
}

.hda-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 44rpx;
  box-sizing: border-box;
}

.hda-media-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
}

.hda-media-btn {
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

.hda-media-btn--hover {
  opacity: 0.9;
}

.hda-media-btn-txt {
  font-size: 26rpx;
  color: $mainColor;
  line-height: 36rpx;
}

.hda-audio {
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  height: 72rpx;
  margin-top: 16rpx;
  padding: 0 20rpx 0 24rpx;
  border-radius: 36rpx;
  background: linear-gradient(90deg, #e8f3ff 0%, #f0f7ff 100%);
  box-sizing: border-box;
}

.hda-audio-wave {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  gap: 6rpx;
  flex: 1;
  min-width: 0;
  height: 36rpx;
}

.hda-audio-bar {
  width: 6rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  opacity: 0.85;
}

.hda-audio-duration {
  font-size: 26rpx;
  color: $mainColor;
  margin: 0 16rpx;
  flex-shrink: 0;
}

.hda-audio-play {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: $mainColor;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hda-audio-del {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-left: 12rpx;
}

.hda-images {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 16rpx;
}

.hda-image-wrap {
  position: relative;
  width: 160rpx;
  height: 160rpx;
}

.hda-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background-color: #f0f0f0;
}

.hda-image-del {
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

.hda-scroll-bottom {
  height: 32rpx;
}

.hda-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24rpx;
  padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.hda-footer-btn {
  height: 88rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.hda-footer-btn--ghost {
  flex: 0 0 200rpx;
  background-color: #ffffff;
  border: 2rpx solid #e0e0e0;
}

.hda-footer-btn--primary {
  flex: 1;
  background-color: $mainColor;
}

.hda-footer-btn--disabled {
  opacity: 0.45;
  pointer-events: none;
}

.hda-footer-btn--active {
  opacity: 0.92;
}

.hda-footer-btn-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
  line-height: 44rpx;
}

.hda-footer-btn-txt--ghost {
  color: $selectColor;
  font-weight: 500;
}
</style>
