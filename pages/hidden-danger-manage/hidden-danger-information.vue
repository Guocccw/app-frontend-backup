<template>
  <view
    class="hdi-page"
    :class="{
      'hdi-page--footer': showFooter,
      'hdi-page--audit': pageStatus === 'audit',
    }"
  >
    <custom-nav-bar
      :title="$t('device.hazardManage.infoTitle')"
      :show-back="true"
      bg-color="#ffffff"
      :blur="false"
    />

    <view class="hdi-tabs">
      <view
        v-for="tab in pageTabs"
        :key="tab.key"
        class="hdi-tab"
        :class="{ 'hdi-tab--active': activeTabKey === tab.key }"
        hover-class="hdi-tab--hover"
        :hover-stay-time="100"
        @click="activeTabKey = tab.key"
      >
        <text class="hdi-tab-txt">{{ tab.label }}</text>
      </view>
    </view>

    <scroll-view
      v-if="activeTabKey === 'detail'"
      class="hdi-scroll"
      scroll-y
      :show-scrollbar="false"
    >
      <view class="hdi-content">
        <view
          v-for="section in detailSections"
          :key="section.key"
          class="hdi-section"
        >
          <view
            class="hdi-section-head"
            hover-class="hdi-section-head--hover"
            :hover-stay-time="100"
            @click="toggleSection(section.key)"
          >
            <view class="hdi-section-title-wrap">
              <view class="hdi-section-bar" />
              <text class="hdi-section-title">{{ section.title }} </text>
            </view>
            <u-icon
              :name="section.expanded ? 'arrow-up' : 'arrow-down'"
              size="28rpx"
              color="#cccccc"
            />
          </view>

          <view v-if="section.expanded" class="hdi-section-body">
            <view
              v-if="section.key === 'info'"
              class="hdi-stamp"
              :class="`hdi-stamp--${pageStatus}`"
            >
              <text class="hdi-stamp-txt">{{ statusStampText }}</text>
            </view>

            <view
              v-for="(field, fIdx) in section.fields"
              :key="`${section.key}-${fIdx}`"
              class="hdi-field"
              :class="{ 'hdi-field--block': field.block }"
            >
              <view class="hdi-field-label-row">
                <text v-if="field.required" class="hdi-required">*</text>
                <text class="hdi-field-label">{{ field.label }}</text>
                <view
                  v-if="field.tip"
                  class="hdi-tip-icon"
                  hover-class="hdi-tip-icon--hover"
                  :hover-stay-time="100"
                  @click.stop="onFieldTip(field)"
                >
                  <u-icon name="question-circle" size="28rpx" color="#cccccc" />
                </view>
              </view>

              <view v-if="field.block" class="hdi-field-block-value">
                <text
                  v-if="field.value"
                  class="hdi-field-value hdi-field-value--multiline"
                  >{{ field.value }}</text
                >
                <text v-else class="hdi-field-value hdi-field-value--empty"
                  >—</text
                >

                <view v-if="field.audio" class="hdi-audio" @click="onAudioTap">
                  <view class="hdi-audio-wave">
                    <view
                      v-for="n in 5"
                      :key="n"
                      class="hdi-audio-bar"
                      :style="{ height: audioBarHeights[n - 1] }"
                    />
                  </view>
                  <text class="hdi-audio-duration">{{
                    field.audio.duration
                  }}</text>
                  <view class="hdi-audio-play">
                    <u-icon
                      :name="isAudioPlaying ? 'pause' : 'play-right-fill'"
                      size="28rpx"
                      color="#ffffff"
                    />
                  </view>
                </view>

                <view
                  v-if="field.images && field.images.length"
                  class="hdi-images"
                >
                  <image
                    v-for="(img, imgIdx) in field.images"
                    :key="imgIdx"
                    class="hdi-image"
                    :src="img"
                    mode="aspectFill"
                    @click="onPreviewImage(field.images, imgIdx)"
                  />
                </view>
              </view>
              <text
                v-else
                class="hdi-field-value"
                :class="{ 'hdi-field-value--empty': !field.value }"
              >
                {{ field.value || '—' }}
              </text>
            </view>
          </view>
        </view>

        <view class="hdi-scroll-bottom" />
      </view>
    </scroll-view>

    <scroll-view v-else class="hdi-scroll" scroll-y :show-scrollbar="false">
      <hidden-danger-progress :record-id="recordId" />
    </scroll-view>

    <view v-if="showFooter" class="hdi-footer">
      <view
        v-if="showWithdrawBtn"
        class="hdi-footer-btn hdi-footer-btn--primary"
        hover-class="hdi-footer-btn--active"
        :hover-stay-time="100"
        @click="onWithdraw"
      >
        <text class="hdi-footer-btn-txt">{{
          $t('device.hazardManage.withdraw')
        }}</text>
      </view>
      <view
        v-if="showGoBackBtn"
        class="hdi-footer-btn hdi-footer-btn--ghost"
        hover-class="hdi-footer-btn--active"
        :hover-stay-time="100"
        @click="onGoBack"
      >
        <text class="hdi-footer-btn-txt hdi-footer-btn-txt--ghost">{{
          $t('device.hazardManage.goBack')
        }}</text>
      </view>
      <view
        v-for="btn in workflowButtons"
        :key="btn.id || btn.operateVal"
        class="hdi-footer-btn"
        :class="
          isPrimaryWorkflowButton(btn)
            ? 'hdi-footer-btn--primary'
            : 'hdi-footer-btn--ghost'
        "
        hover-class="hdi-footer-btn--active"
        :hover-stay-time="100"
        @click="onWorkflowAction(btn)"
      >
        <text
          class="hdi-footer-btn-txt"
          :class="{
            'hdi-footer-btn-txt--ghost': !isPrimaryWorkflowButton(btn),
          }"
        >
          {{ btn.operateName }}
        </text>
      </view>
    </view>

    <!-- 工作流退回/撤回：填写处理意见 -->
    <u-popup
      :show="rejectPopupShow"
      mode="center"
      round="16"
      :close-on-click-overlay="false"
      @close="onCloseRejectPopup"
    >
      <view class="hdi-reject-popup">
        <text class="hdi-reject-title">{{ rejectPopupTitle }}</text>
        <textarea
          v-model="rejectComment"
          class="hdi-reject-input"
          :placeholder="rejectPopupPlaceholder"
          placeholder-class="hdi-reject-ph"
          maxlength="500"
          :show-confirm-bar="false"
        />
        <view class="hdi-reject-actions">
          <view
            class="hdi-reject-btn hdi-reject-btn--ghost"
            hover-class="hdi-reject-btn--active"
            :hover-stay-time="100"
            @click="onCloseRejectPopup"
          >
            <text class="hdi-reject-btn-txt hdi-reject-btn-txt--ghost">{{
              $t('common.cancel')
            }}</text>
          </view>
          <view
            class="hdi-reject-btn hdi-reject-btn--primary"
            hover-class="hdi-reject-btn--active"
            :hover-stay-time="100"
            @click="onConfirmReject"
          >
            <text class="hdi-reject-btn-txt">{{ $t('common.confirm') }}</text>
          </view>
        </view>
      </view>
    </u-popup>

    <org-account-picker-popup
      :show="transferPickerShow"
      :title="$t('device.hazardManage.transferHandler')"
      :default-user="transferDefaultUser"
      @close="transferPickerShow = false"
      @confirm="onTransferConfirm"
    />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { API } from '@/api/index.js';
import { buildBugReportOssDownloadUrl } from './utils/bug-report-attachment.js';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { userInfoStore } from '@/stores/user';
import { $t } from '@/locale';
import {
  enumLabel,
  getBugRepairTypeLabelMap,
  getMajorLabelMap,
  getProcessModeLabelMap,
} from './utils/bug-report-enum.js';
import OrgAccountPickerPopup from '../repair/components/org-account-picker-popup.vue';
import HiddenDangerProgress from './components/hidden-danger-progress.vue';
import {
  actWorkflowButton,
  buildGoBackParams,
  canCreatorWithdrawBugReport,
  canNonCreatorGoBackBugReport,
  fetchBugReportWorkflow,
  getWorkflowActionKind,
  getWorkflowButtons,
  isPrimaryWorkflowButton,
  isWithdrawWorkflowButton,
} from './utils/bug-report-workflow.js';

const userStore = userInfoStore();
const userInfo = userStore.userInfo;
const orgId = computed(
  () => userInfo?.currentOrgId || userInfo?.orgUnit?.id || ''
);

const pageTabs = [
  { key: 'detail', label: $t('device.hazardManage.tabDetail') },
  { key: 'progress', label: $t('device.hazardManage.tabProgress') },
];

/** 页面状态：决定水印样式、展示区块与底部操作 */
const pageStatus = ref('accepted');

/** 接口 status -> 详情页模式（与列表 statusKey 一致） */
const API_STATUS_TO_PAGE = { DAISHENHE: 'audit', YIYANSHOU: 'accepted' };

const STATUS_META = {
  audit: {
    stampText: $t('device.hazardManage.statusPendingAudit'),
    sectionKeys: ['info'],
    showWithdraw: true,
    equipmentRequired: true,
  },
  accepted: {
    stampText: $t('device.hazardManage.statusAccepted'),
    sectionKeys: ['info', 'audit', 'process'],
    showWithdraw: false,
    equipmentRequired: true,
  },
};

const processModeLabelMap = getProcessModeLabelMap();
const bugRepairTypeLabelMap = getBugRepairTypeLabelMap();
const majorLabelMap = getMajorLabelMap();

const activeTabKey = ref('detail');
const recordId = ref('');
const isAudioPlaying = ref(false);
const audioBarHeights = ['16rpx', '28rpx', '20rpx', '32rpx', '18rpx'];
const sectionExpanded = ref({ info: true, audit: true, process: true });
const detailData = ref({});
const workFlowDef = ref(null);
const isSubmitting = ref(false);
const pendingAction = ref(null);
const isGoBackAction = ref(false);
const rejectPopupShow = ref(false);
const rejectComment = ref('');
const transferPickerShow = ref(false);
const transferDefaultUser = ref([]);

const personName = acc => acc?.personName || acc?.userName || '';

const formatDate = value => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

/** 附件包：图片列表 + 首条语音（no 转 OSS 地址） */
const parseAttachments = pkg => {
  const pad = n => String(n).padStart(2, '0');
  const images = [];
  let audioUrl = '';
  let audioDuration = '';
  for (const att of pkg?.attachments || []) {
    const url =
      buildBugReportOssDownloadUrl(att?.no) ||
      buildOssDownloadUrl(att?.no || att?.url);
    if (!url) continue;
    const type = String(att?.type || '').toLowerCase();
    if (type === 'picture') {
      images.push(url);
    } else if (!audioUrl && (type === 'audio' || type === 'video')) {
      audioUrl = url;
      const sec = Number(att?.duration ?? att?.fileDuration);
      if (sec > 0) {
        audioDuration =
          sec >= 60 ? `${Math.floor(sec / 60)}'${pad(sec % 60)}` : `${sec}"`;
      }
    }
  }
  return { images, audioUrl, audioDuration };
};

const mapBugReportToDetail = raw => {
  if (!raw) return {};
  const { images, audioUrl, audioDuration } = parseAttachments(
    raw.attachmentPackage
  );
  const eq = raw.equipment || {};
  const equipment =
    eq.code && eq.name ? `【${eq.code}】${eq.name}` : eq.code || eq.name || '';
  const task = raw.task || {};
  const major = enumLabel(raw.major, majorLabelMap);

  return {
    equipment,
    faultPart: raw.faultPosition || '',
    discoverer: personName(raw.finderAccount) || personName(raw.submitAccount),
    discoverTime: formatDate(raw.findDate),
    discoverPlace: raw.findAreaName || '',
    specialty: major,
    expectedTime: formatDate(raw.expectDate),
    symptom: raw.description || '',
    audioDuration,
    audioUrl,
    images,
    processMethod: enumLabel(raw.processMode, processModeLabelMap),
    repairType: enumLabel(raw.bugRepairType, bugRepairTypeLabelMap),
    auditSpecialty: major,
    faultInfo: raw.faultName || '',
    approver: personName(raw.approveByAccount) || personName(raw.approveBy),
    techAdvice: raw.suggestion || '',
    maintLeader: personName(raw.leadingAccount),
    maintStaff: task.accountNames || personName(task.actualExecutorAccount),
    processTime: formatDate(
      task.maintTaskEndDate || raw.bugProcess?.actualHandleDate
    ),
    processMeasure:
      task.completeDesc || task.maintDesc || raw.bugProcess?.suggestion || '',
  };
};

const pageMeta = computed(
  () => STATUS_META[pageStatus.value] || STATUS_META.accepted
);
const statusStampText = computed(() => pageMeta.value.stampText);
/** 创建人且待审核：展示撤回 */
const showWithdrawBtn = computed(() =>
  canCreatorWithdrawBugReport(info.value, userInfo)
);
/** 非创建人且待审核：展示退回 */
const showGoBackBtn = computed(() =>
  canNonCreatorGoBackBugReport(info.value, userInfo)
);
const rejectPopupTitle = computed(() => {
  if (isGoBackAction.value) {
    return $t('device.hazardManage.goBack');
  }
  return pendingAction.value?.operateName || $t('device.hazardManage.goBack');
});
const rejectPopupPlaceholder = computed(() =>
  isGoBackAction.value
    ? $t('device.hazardManage.goBackReasonPh')
    : $t('device.hazardManage.commentPh')
);

/** 工作流按钮：与底部固定「撤回」去重，避免 repeal 类按钮重复展示 */
const workflowButtons = computed(() => {
  const buttons = getWorkflowButtons(workFlowDef.value);
  if (!showWithdrawBtn.value) {
    return buttons;
  }
  return buttons.filter(btn => !isWithdrawWorkflowButton(btn));
});

const showFooter = computed(
  () =>
    showWithdrawBtn.value ||
    showGoBackBtn.value ||
    workflowButtons.value.length > 0
);

const detailSections = computed(() => {
  const meta = pageMeta.value;
  const d = detailData.value;
  const exp = sectionExpanded.value;
  const defs = {
    info: {
      key: 'info',
      title: $t('device.hazardManage.sectionInfo'),
      expanded: exp.info,
      fields: [
        {
          label: $t('device.repairTaskEquipment'),
          value: d.equipment,
          required: meta.equipmentRequired,
        },
        { label: $t('device.hazardManage.faultPosition'), value: d.faultPart },
        { label: $t('device.hazardDiscoverer'), value: d.discoverer },
        { label: $t('device.hazardDiscoverTime'), value: d.discoverTime },
        { label: $t('device.hazardManage.discoverPlace'), value: d.discoverPlace },
        { label: $t('device.repairTaskSpecialty'), value: d.specialty },
        {
          label: $t('device.hazardManage.expectedHandleTime'),
          value: d.expectedTime,
        },
        {
          label: $t('device.hazardManage.symptom'),
          value: d.symptom,
          block: true,
          audio: d.audioDuration
            ? { duration: d.audioDuration, url: d.audioUrl }
            : null,
          images: d.images || [],
        },
      ],
    },
    audit: {
      key: 'audit',
      title: $t('device.hazardManage.sectionAudit'),
      expanded: exp.audit,
      fields: [
        {
          label: $t('device.hazardManage.processMethod'),
          value: d.processMethod,
          required: true,
          tip: true,
        },
        { label: $t('device.hazardManage.repairType'), value: d.repairType },
        { label: $t('device.repairTaskSpecialty'), value: d.auditSpecialty },
        { label: $t('device.hazardManage.faultInfo'), value: d.faultInfo },
        { label: $t('device.hazardManage.approver'), value: d.approver },
        {
          label: $t('device.hazardManage.techAdvice'),
          value: d.techAdvice,
          block: true,
        },
      ],
    },
    process: {
      key: 'process',
      title: $t('device.hazardManage.sectionProcess'),
      expanded: exp.process,
      fields: [
        {
          label: $t('device.repairPendingExecMaintLeader'),
          value: d.maintLeader,
          required: true,
        },
        { label: $t('device.hazardManage.maintStaff'), value: d.maintStaff },
        { label: $t('device.hazardManage.processTime'), value: d.processTime },
        {
          label: $t('device.hazardManage.processMeasure'),
          value: d.processMeasure,
          block: true,
        },
      ],
    },
  };
  return meta.sectionKeys.map(key => defs[key]);
});

const toggleSection = key => {
  sectionExpanded.value[key] = !sectionExpanded.value[key];
};

const onFieldTip = field => {
  uni.showToast({
    title: $t('device.hazardManage.fieldTipPending', { label: field.label }),
    icon: 'none',
  });
};

const onAudioTap = () => {
  isAudioPlaying.value = !isAudioPlaying.value;
  uni.showToast({
    title: isAudioPlaying.value
      ? $t('device.hazardManage.voicePlayPending')
      : $t('device.hazardManage.paused'),
    icon: 'none',
  });
};

const onPreviewImage = (urls, index) => {
  uni.previewImage({ urls, current: index });
};

/** 组装撤回入参：与 wx-test bugdetail.dialogOk 一致，整单提交并改流程字段 */
const buildWithdrawParams = () => {
  const params = { ...info.value };
  params.status = 'XINJIAN';
  params.bugProcess = params.bugProcess ? { ...params.bugProcess } : {};
  params.bugProcess.businessOperate = 'CHEHUI';
  params.bugProcess.businessStatus = 'XINJIAN';
  return params;
};

const markListNeedRefresh = () => {
  uni.setStorageSync('hiddenDangerListNeedRefresh', true);
};

const finishWorkflowSuccess = message => {
  uni.showToast({
    title: message || $t('device.hazardManage.submitSuccess'),
    icon: 'success',
  });
  markListNeedRefresh();
  setTimeout(() => {
    uni.navigateBack();
  }, 400);
};

const submitWorkflow = async ({ button, comment, handlers }) => {
  const res = await actWorkflowButton({
    button,
    workFlowDef: workFlowDef.value,
    report: info.value,
    comment,
    handlers,
  });
  if (res?.status !== 'success') {
    throw new Error(res?.message || $t('device.hazardManage.workflowSubmitFail'));
  }
  return res;
};

const onWorkflowAction = async button => {
  if (isSubmitting.value || !button) {
    return;
  }
  const kind = getWorkflowActionKind(button.operateVal);

  if (kind === 'approve' || kind === 'other') {
    isSubmitting.value = true;
    uni.showLoading({ title: $t('device.hazardManage.submitting'), mask: true });
    try {
      await submitWorkflow({ button });
      finishWorkflowSuccess(
        button.operateName || $t('device.hazardManage.submitSuccess')
      );
    } catch (err) {
      uni.showToast({
        title: err?.message || $t('device.hazardManage.submitFail'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
    }
    return;
  }

  if (kind === 'reject') {
    pendingAction.value = button;
    rejectComment.value = '';
    rejectPopupShow.value = true;
    return;
  }

  if (kind === 'transfer') {
    pendingAction.value = button;
    transferDefaultUser.value = [];
    transferPickerShow.value = true;
  }
};

const onCloseRejectPopup = () => {
  rejectPopupShow.value = false;
  pendingAction.value = null;
  isGoBackAction.value = false;
};

const onGoBack = () => {
  if (!info.value?.id) {
    uni.showToast({
      title: $t('device.hazardManage.recordMissing'),
      icon: 'none',
    });
    return;
  }
  isGoBackAction.value = true;
  pendingAction.value = null;
  rejectComment.value = '';
  rejectPopupShow.value = true;
};

const submitGoBack = async () => {
  const comment = rejectComment.value.trim();
  if (!comment) {
    uni.showToast({
      title: $t('device.hazardManage.goBackReasonRequired'),
      icon: 'none',
    });
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: $t('device.hazardManage.submitting'), mask: true });
  try {
    const params = buildGoBackParams(info.value, comment);
    const res = await API.hiddenDanger.goBackReport(params);
    if (res?.status !== 'success') {
      throw new Error(res?.message || $t('device.hazardManage.goBackFail'));
    }
    rejectPopupShow.value = false;
    isGoBackAction.value = false;
    finishWorkflowSuccess($t('device.hazardManage.goBackSuccess'));
  } catch (err) {
    uni.showToast({
      title: err?.message || $t('device.hazardManage.goBackFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

const onConfirmReject = async () => {
  if (isSubmitting.value) {
    return;
  }
  if (isGoBackAction.value) {
    await submitGoBack();
    return;
  }
  if (!pendingAction.value) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: $t('device.hazardManage.submitting'), mask: true });
  try {
    await submitWorkflow({
      button: pendingAction.value,
      comment: rejectComment.value,
    });
    rejectPopupShow.value = false;
    finishWorkflowSuccess(pendingAction.value.operateName);
  } catch (err) {
    uni.showToast({
      title: err?.message || $t('device.hazardManage.goBackFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
    pendingAction.value = null;
  }
};

const onTransferConfirm = async user => {
  transferPickerShow.value = false;
  if (!pendingAction.value || !user?.id) {
    pendingAction.value = null;
    return;
  }
  if (isSubmitting.value) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: $t('device.hazardManage.submitting'), mask: true });
  try {
    await submitWorkflow({
      button: pendingAction.value,
      handlers: [{ userIds: [user.id] }],
    });
    finishWorkflowSuccess(
      pendingAction.value.operateName || $t('device.repairTransferSuccess')
    );
  } catch (err) {
    uni.showToast({
      title: err?.message || $t('device.repairTransferFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
    pendingAction.value = null;
  }
};

const loadWorkflow = async report => {
  if (!orgId.value || !report) {
    workFlowDef.value = null;
    return;
  }
  workFlowDef.value = await fetchBugReportWorkflow({
    report,
    orgId: orgId.value,
  });
};

const onWithdraw = () => {
  if (!info.value?.id) {
    uni.showToast({
      title: $t('device.hazardManage.recordMissing'),
      icon: 'none',
    });
    return;
  }
  uni.showModal({
    title: $t('device.hazardManage.tip'),
    content: $t('device.hazardManage.confirmWithdraw'),
    success: async res => {
      if (!res.confirm) {
        return;
      }
      uni.showLoading({
        title: $t('device.hazardManage.withdrawing'),
        mask: true,
      });
      try {
        const params = buildWithdrawParams();
        const withdrawRes = await API.hiddenDanger.goWithdraw(params);
        if (withdrawRes?.status !== 'success') {
          uni.showToast({
            title:
              withdrawRes?.message || $t('device.hazardManage.withdrawFail'),
            icon: 'none',
          });
          return;
        }
        uni.showToast({
          title: $t('device.hazardManage.withdrawSuccess'),
          icon: 'success',
        });
        markListNeedRefresh();
        setTimeout(() => {
          uni.navigateBack();
        }, 1500);
      } catch (err) {
        console.error('[hidden-danger-information] withdraw failed', err);
        uni.showToast({
          title: $t('device.hazardManage.withdrawFail'),
          icon: 'none',
        });
      } finally {
        uni.hideLoading();
      }
    },
  });
};

function initHiddenDangerInformationPage(options) {
  recordId.value = options?.id || '';
  if (options?.status && STATUS_META[options.status]) {
    pageStatus.value = options.status;
  }
  loadReportsInfo(options?.status);
}

const info = ref({});
const loadReportsInfo = async queryStatus => {
  if (!recordId.value) {
    uni.showToast({
      title: $t('device.hazardManage.recordIdMissing'),
      icon: 'none',
    });
    return;
  }

  uni.showLoading({ title: $t('device.loading'), mask: true });
  try {
    const res = await API.hiddenDanger.getReportsInfo(recordId.value);
    if (res?.status !== 'success' || !res?.data) {
      uni.showToast({
        title: res?.message || $t('device.hazardManage.loadDetailFail'),
        icon: 'none',
      });
      return;
    }
    if (!queryStatus || !STATUS_META[queryStatus]) {
      const mapped =
        API_STATUS_TO_PAGE[String(res.data.status || '').toUpperCase()];
      if (mapped) pageStatus.value = mapped;
    }
    info.value = res.data;
    detailData.value = mapBugReportToDetail(res.data);
    await loadWorkflow(res.data);
    // console.log('res.data++++是的是的是的是的___+++++', res.data);
    // debugger
    // console.log('detailData.value++++是的是的是的是的___+++++', detailData.value);
    // debugger
  } catch (err) {
    console.error('[hidden-danger-information] load detail failed', err);
    uni.showToast({
      title: $t('device.hazardManage.loadDetailFail'),
      icon: 'none',
    });
  } finally {
    // pageLoading.value = false;
    uni.hideLoading();
  }
};

hiddenDangerInformationPageApi.initHiddenDangerInformationPage =
  initHiddenDangerInformationPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const hiddenDangerInformationPageApi = {};

export default {
  onLoad(options) {
    hiddenDangerInformationPageApi.initHiddenDangerInformationPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
.hdi-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.hdi-page--footer {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.hdi-tabs {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  background-color: #ffffff;
  border-bottom: 1rpx solid $borderLightColor;
}

.hdi-tab {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.hdi-tab-txt {
  font-size: 30rpx;
  color: $selectColor;
  line-height: 42rpx;
}

.hdi-tab--active .hdi-tab-txt {
  color: $mainColor;
  font-weight: 600;
}

.hdi-tab--active::after {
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

.hdi-tab--hover {
  opacity: 0.88;
}

.hdi-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.hdi-content {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
}

.hdi-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  margin-bottom: 24rpx;
  overflow: hidden;
}

.hdi-section-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  box-sizing: border-box;
}

.hdi-section-head--hover {
  opacity: 0.92;
}

.hdi-section-title-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.hdi-section-bar {
  width: 6rpx;
  height: 28rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  flex-shrink: 0;
}

.hdi-section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.hdi-section-body {
  position: relative;
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.hdi-stamp {
  position: absolute;
  top: 0;
  right: 8rpx;
  width: 128rpx;
  height: 128rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: rotate(-18deg);
  pointer-events: none;
  z-index: 2;
}

.hdi-stamp--accepted {
  border: 3rpx solid rgba(140, 140, 140, 0.35);

  .hdi-stamp-txt {
    color: rgba(140, 140, 140, 0.55);
  }
}

.hdi-stamp--audit {
  top: 4rpx;
  right: 20rpx;
  width: 140rpx;
  height: 140rpx;
  border: 3rpx solid rgba($mainColor, 0.28);
  background-color: rgba($mainColor, 0.04);
  box-shadow: inset 0 0 0 8rpx rgba($mainColor, 0.06);
  transform: rotate(-24deg);

  .hdi-stamp-txt {
    color: rgba($mainColor, 0.42);
    font-size: 28rpx;
    letter-spacing: 4rpx;
  }
}

.hdi-stamp-txt {
  font-size: 26rpx;
  font-weight: 600;
  letter-spacing: 2rpx;
}

.hdi-field {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
  min-height: 96rpx;
  padding: 28rpx 0;
  border-top: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

/* 待审核：分隔线自标签列右侧起，贴近设计稿 */
.hdi-page--audit .hdi-field {
  position: relative;
  border-top: none;
}

.hdi-page--audit .hdi-field + .hdi-field::before {
  content: '';
  position: absolute;
  top: 0;
  left: 200rpx;
  right: 0;
  height: 1rpx;
  background-color: $borderLightColor;
}

.hdi-field--block {
  flex-direction: column;
  align-items: stretch;
  gap: 16rpx;

  .hdi-field-label-row {
    max-width: none;
  }
}

.hdi-field-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
  max-width: 240rpx;
}

.hdi-required {
  font-size: 28rpx;
  color: $errorColor;
  line-height: 40rpx;
  margin-right: 4rpx;
}

.hdi-field-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.hdi-tip-icon {
  margin-left: 8rpx;
  display: flex;
  align-items: center;
}

.hdi-tip-icon--hover {
  opacity: 0.7;
}

.hdi-field-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
  word-break: break-all;
}

.hdi-field-value--empty {
  color: $textLighterColor;
}

.hdi-field-value--multiline {
  text-align: left;
  line-height: 44rpx;
}

.hdi-field-block-value {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.hdi-audio {
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 72rpx;
  padding: 0 20rpx 0 24rpx;
  border-radius: 36rpx;
  background: linear-gradient(90deg, #e8f3ff 0%, #f0f7ff 100%);
  box-sizing: border-box;
}

.hdi-audio-wave {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  gap: 6rpx;
  flex: 1;
  min-width: 0;
  height: 36rpx;
}

.hdi-audio-bar {
  width: 6rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  opacity: 0.85;
}

.hdi-audio-duration {
  font-size: 26rpx;
  color: $mainColor;
  margin: 0 16rpx;
  flex-shrink: 0;
}

.hdi-audio-play {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: $mainColor;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hdi-images {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16rpx;
}

.hdi-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background-color: #f0f0f0;
}

.hdi-scroll-bottom {
  height: calc(32rpx + env(safe-area-inset-bottom));
}

.hdi-progress {
  min-height: 60vh;
  padding: 24rpx;
  box-sizing: border-box;
}

.hdi-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-shadow: 0 -2rpx 16rpx rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
}

.hdi-page--audit .hdi-footer {
  padding-left: 24rpx;
  padding-right: 24rpx;
}

.hdi-footer-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.hdi-footer-btn--primary {
  background-color: $mainColor;
  border: 2rpx solid $mainColor;
}

.hdi-footer-btn--ghost {
  background-color: #ffffff;
  border: 2rpx solid #e0e0e0;
}

.hdi-page--audit .hdi-footer-btn {
  border-radius: 16rpx;
}

.hdi-page--audit .hdi-section-body {
  padding-top: 8rpx;
  min-height: 120rpx;
}

.hdi-footer-btn--active {
  opacity: 0.92;
}

.hdi-footer-btn-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
  line-height: 44rpx;
}

.hdi-footer-btn-txt--ghost {
  color: $textColor;
  font-weight: 500;
}

.hdi-reject-popup {
  width: 620rpx;
  padding: 32rpx;
  box-sizing: border-box;
  background-color: #ffffff;
}

.hdi-reject-title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  margin-bottom: 24rpx;
}

.hdi-reject-input {
  width: 100%;
  min-height: 200rpx;
  padding: 20rpx;
  border-radius: 12rpx;
  background-color: #f5f5f5;
  font-size: 28rpx;
  color: $textColor;
  box-sizing: border-box;
}

.hdi-reject-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.hdi-reject-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24rpx;
  margin-top: 32rpx;
}

.hdi-reject-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.hdi-reject-btn--ghost {
  background-color: #ffffff;
  border: 2rpx solid #e0e0e0;
}

.hdi-reject-btn--primary {
  background-color: $mainColor;
  border: 2rpx solid $mainColor;
}

.hdi-reject-btn--active {
  opacity: 0.92;
}

.hdi-reject-btn-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
  line-height: 44rpx;
}

.hdi-reject-btn-txt--ghost {
  color: $textColor;
  font-weight: 500;
}
</style>
