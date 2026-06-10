<template>
  <view
    class="hdr-page"
    :class="{ 'hdr-page--footer': workflowButtons.length }"
  >
    <custom-nav-bar
      :title="$t('device.hazardManage.reviewTitle')"
      :show-back="true"
      bg-color="#ffffff"
      :blur="false"
    />

    <view class="hdr-tabs">
      <view
        v-for="tab in pageTabs"
        :key="tab.key"
        class="hdr-tab"
        :class="{ 'hdr-tab--active': activeTabKey === tab.key }"
        hover-class="hdr-tab--hover"
        :hover-stay-time="100"
        @click="onTabChange(tab.key)"
      >
        <text class="hdr-tab-txt">{{ tab.label }}</text>
      </view>
    </view>

    <scroll-view
      v-if="activeTabKey === 'detail'"
      class="hdr-scroll"
      scroll-y
      :show-scrollbar="false"
    >
      <view class="hdr-content">
        <view class="hdr-section">
          <view
            class="hdr-section-head"
            hover-class="hdr-section-head--hover"
            :hover-stay-time="100"
            @click="sectionExpanded.info = !sectionExpanded.info"
          >
            <view class="hdr-section-title-wrap">
              <view class="hdr-section-bar" />
              <text class="hdr-section-title">{{
                $t('device.hazardManage.sectionInfo')
              }}</text>
            </view>
            <u-icon
              :name="sectionExpanded.info ? 'arrow-up' : 'arrow-down'"
              size="28rpx"
              color="#cccccc"
            />
          </view>

          <view v-if="sectionExpanded.info" class="hdr-section-body">
            <view class="hdr-field">
              <view class="hdr-field-label-row">
                <text class="hdr-required">*</text>
                <text class="hdr-field-label">{{
                  $t('device.repairTaskEquipment')
                }}</text>
              </view>
              <text class="hdr-field-value">{{
                infoData.equipment || '—'
              }}</text>
            </view>

            <view class="hdr-field">
              <view class="hdr-field-label-row">
                <text class="hdr-field-label">{{
                  $t('device.hazardManage.faultPosition')
                }}</text>
              </view>
              <text
                class="hdr-field-value"
                :class="{ 'hdr-field-value--empty': !infoData.faultPart }"
              >
                {{ infoData.faultPart || '—' }}
              </text>
            </view>

            <view v-for="row in infoPlainRows" :key="row.key" class="hdr-field">
              <view class="hdr-field-label-row">
                <text class="hdr-field-label">{{ row.label }}</text>
              </view>
              <text class="hdr-field-value">{{ row.value || '—' }}</text>
            </view>

            <view class="hdr-field hdr-field--block">
              <text class="hdr-field-label">{{
                $t('device.hazardManage.symptom')
              }}</text>
              <view class="hdr-field-block-value">
                <text
                  v-if="infoData.symptom"
                  class="hdr-field-value hdr-field-value--multiline"
                >
                  {{ infoData.symptom }}
                </text>
                <text v-else class="hdr-field-value hdr-field-value--empty"
                  >—</text
                >

                <view
                  v-if="infoData.audioDuration"
                  class="hdr-audio"
                  @click="onAudioTap"
                >
                  <view class="hdr-audio-wave">
                    <view
                      v-for="n in 5"
                      :key="n"
                      class="hdr-audio-bar"
                      :style="{ height: audioBarHeights[n - 1] }"
                    />
                  </view>
                  <text class="hdr-audio-duration">{{
                    infoData.audioDuration
                  }}</text>
                  <view class="hdr-audio-play">
                    <u-icon
                      :name="isAudioPlaying ? 'pause' : 'play-right-fill'"
                      size="28rpx"
                      color="#ffffff"
                    />
                  </view>
                </view>

                <view v-if="infoData.images.length" class="hdr-images">
                  <image
                    v-for="(img, imgIdx) in infoData.images"
                    :key="imgIdx"
                    class="hdr-image"
                    :src="img"
                    mode="aspectFill"
                    @click="onPreviewImage(infoData.images, imgIdx)"
                  />
                </view>
              </view>
            </view>
          </view>
        </view>

        <view class="hdr-section">
          <view
            class="hdr-section-head"
            hover-class="hdr-section-head--hover"
            :hover-stay-time="100"
            @click="sectionExpanded.audit = !sectionExpanded.audit"
          >
            <view class="hdr-section-title-wrap">
              <view class="hdr-section-bar" />
              <text class="hdr-section-title">{{
                $t('device.hazardManage.sectionAudit')
              }}</text>
            </view>
            <u-icon
              :name="sectionExpanded.audit ? 'arrow-up' : 'arrow-down'"
              size="28rpx"
              color="#cccccc"
            />
          </view>

          <view v-if="sectionExpanded.audit" class="hdr-section-body">
            <view
              class="hdr-field hdr-field--select"
              hover-class="hdr-field--hover"
              :hover-stay-time="100"
              @click="openProcessMethodPicker"
            >
              <view class="hdr-field-label-row">
                <text class="hdr-required">*</text>
                <text class="hdr-field-label">{{
                  $t('device.hazardManage.processMethod')
                }}</text>
                <view
                  class="hdr-tip-icon"
                  hover-class="hdr-tip-icon--hover"
                  :hover-stay-time="100"
                  @click.stop="onProcessMethodTip"
                >
                  <u-icon name="question-circle" size="28rpx" color="#cccccc" />
                </view>
              </view>
              <view class="hdr-field-value-row">
                <text
                  class="hdr-field-placeholder"
                  :class="{
                    'hdr-field-value--filled': auditForm.processMethod,
                  }"
                >
                  {{
                    auditForm.processMethod ||
                    $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>

            <view class="hdr-field hdr-field--repair">
              <view class="hdr-field-label-row">
                <text class="hdr-required">*</text>
                <text class="hdr-field-label">{{
                  $t('device.hazardManage.repairType')
                }}</text>
              </view>
              <view class="hdr-repair-group">
                <view
                  v-for="opt in repairTypeOptions"
                  :key="opt.value"
                  class="hdr-repair-pill"
                  :class="{
                    'hdr-repair-pill--active':
                      auditForm.repairType === opt.value,
                  }"
                  hover-class="hdr-repair-pill--hover"
                  :hover-stay-time="100"
                  @click="auditForm.repairType = opt.value"
                >
                  <text class="hdr-repair-pill-txt">{{ opt.label }}</text>
                </view>
              </view>
            </view>

            <view
              class="hdr-field hdr-field--select"
              hover-class="hdr-field--hover"
              :hover-stay-time="100"
              @click="openAuditSpecialtyPicker"
            >
              <view class="hdr-field-label-row">
                <text class="hdr-field-label">{{
                  $t('device.repairTaskSpecialty')
                }}</text>
              </view>
              <view class="hdr-field-value-row">
                <text
                  class="hdr-field-placeholder"
                  :class="{ 'hdr-field-value--filled': auditForm.specialty }"
                >
                  {{
                    auditForm.specialty || $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>

            <view
              class="hdr-field hdr-field--select"
              hover-class="hdr-field--hover"
              :hover-stay-time="100"
              @click="onSelectFaultInfo"
            >
              <view class="hdr-field-label-row">
                <text class="hdr-field-label">{{
                  $t('device.hazardManage.faultInfo')
                }}</text>
              </view>
              <view class="hdr-field-value-row">
                <text
                  class="hdr-field-placeholder"
                  :class="{ 'hdr-field-value--filled': auditForm.faultInfo }"
                >
                  {{
                    auditForm.faultInfo || $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>

            <view
              class="hdr-field hdr-field--select"
              hover-class="hdr-field--hover"
              :hover-stay-time="100"
              @click="onSelectMaintLeader"
            >
              <view class="hdr-field-label-row">
                <text class="hdr-field-label">{{
                  $t('device.repairPendingExecMaintLeader')
                }}</text>
              </view>
              <view class="hdr-field-value-row">
                <text
                  class="hdr-field-placeholder"
                  :class="{ 'hdr-field-value--filled': auditForm.maintLeader }"
                >
                  {{
                    auditForm.maintLeader || $t('device.repairTaskPleaseSelect')
                  }}
                </text>
                <u-icon name="arrow-right" size="28rpx" color="#cccccc" />
              </view>
            </view>

            <view class="hdr-field hdr-field--block">
              <text class="hdr-field-label">{{
                $t('device.hazardManage.techAdvice')
              }}</text>
              <textarea
                v-model="auditForm.techAdvice"
                class="hdr-textarea"
                :placeholder="$t('device.repairTaskPleaseEnter')"
                placeholder-class="hdr-textarea-ph"
                maxlength="500"
                :show-confirm-bar="false"
                :auto-height="false"
              />
            </view>
          </view>
        </view>

        <view class="hdr-scroll-bottom" />
      </view>
    </scroll-view>

    <scroll-view v-else class="hdr-scroll" scroll-y :show-scrollbar="false">
      <hidden-danger-progress :record-id="recordId" />
    </scroll-view>

    <view v-if="workflowButtons.length" class="hdr-footer">
      <view
        v-for="btn in workflowButtons"
        :key="btn.id"
        class="hdr-footer-btn"
        :class="
          isPrimaryWorkflowButton(btn)
            ? 'hdr-footer-btn--primary'
            : 'hdr-footer-btn--ghost'
        "
        hover-class="hdr-footer-btn--active"
        :hover-stay-time="100"
        @click="onWorkflowAction(btn)"
      >
        <text
          class="hdr-footer-btn-txt"
          :class="{
            'hdr-footer-btn-txt--ghost': !isPrimaryWorkflowButton(btn),
          }"
        >
          {{ btn.operateName }}
        </text>
      </view>
    </view>

    <u-popup
      :show="rejectPopupShow"
      mode="center"
      round="16"
      :close-on-click-overlay="false"
      @close="onCloseRejectPopup"
    >
      <view class="hdr-reject-popup">
        <text class="hdr-reject-title">{{
          pendingAction?.operateName || $t('device.hazardManage.goBack')
        }}</text>
        <textarea
          v-model="rejectComment"
          class="hdr-reject-input"
          :placeholder="$t('device.hazardManage.commentPh')"
          placeholder-class="hdr-reject-ph"
          maxlength="500"
          :show-confirm-bar="false"
        />
        <view class="hdr-reject-actions">
          <view
            class="hdr-reject-btn hdr-reject-btn--ghost"
            hover-class="hdr-reject-btn--active"
            :hover-stay-time="100"
            @click="onCloseRejectPopup"
          >
            <text class="hdr-reject-btn-txt hdr-reject-btn-txt--ghost">{{
              $t('common.cancel')
            }}</text>
          </view>
          <view
            class="hdr-reject-btn hdr-reject-btn--primary"
            hover-class="hdr-reject-btn--active"
            :hover-stay-time="100"
            @click="onConfirmReject"
          >
            <text class="hdr-reject-btn-txt">{{ $t('common.confirm') }}</text>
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

    <!-- 处理方式帮助：居中弹窗 -->
    <u-popup
      :show="processMethodTipShow"
      mode="center"
      round="16"
      :safe-area-inset-bottom="false"
      :close-on-click-overlay="true"
      @close="onCloseProcessMethodTip"
    >
      <view class="hdr-method-tip">
        <view class="hdr-method-tip-head">
          <text class="hdr-method-tip-title">{{
            $t('device.hazardManage.processMethodHelpTitle')
          }}</text>
          <view
            class="hdr-method-tip-close"
            hover-class="hdr-method-tip-close--hover"
            :hover-stay-time="100"
            @click="onCloseProcessMethodTip"
          >
            <u-icon name="close" size="32rpx" color="#cccccc" />
          </view>
        </view>
        <view class="hdr-method-tip-body">
          <text
            v-for="(tip, tipIdx) in processMethodTips"
            :key="tipIdx"
            class="hdr-method-tip-item"
          >
            {{ tipIdx + 1 }}.{{ tip }}
          </text>
        </view>
      </view>
    </u-popup>

    <u-picker
      :show="processMethodPickerShow"
      :columns="processMethodColumns"
      @confirm="onProcessMethodConfirm"
      @cancel="processMethodPickerShow = false"
      @close="processMethodPickerShow = false"
    />

    <u-picker
      :show="auditSpecialtyPickerShow"
      :columns="specialtyColumns"
      @confirm="onAuditSpecialtyConfirm"
      @cancel="auditSpecialtyPickerShow = false"
      @close="auditSpecialtyPickerShow = false"
    />

    <!-- 提交审核：先选审核人并填写处理意见，确认后再真正提交 -->
    <u-popup
      :show="flowAuditPopupShow"
      mode="bottom"
      round="24"
      :close-on-click-overlay="true"
      @close="onCloseFlowAuditPopup"
    >
      <view class="hdr-flow-popup">
        <view class="hdr-flow-popup-head">
          <text class="hdr-flow-popup-title">{{
            $t('device.hazardManage.flowAuditTitle')
          }}</text>
          <view
            class="hdr-flow-popup-close"
            hover-class="hdr-flow-popup-close--hover"
            :hover-stay-time="100"
            @click="onCloseFlowAuditPopup"
          >
            <u-icon name="close" size="36rpx" color="#999999" />
          </view>
        </view>

        <view class="hdr-flow-popup-body">
          <view class="hdr-flow-audit-bar">
            <text class="hdr-flow-audit-label">{{
              $t('device.hazardManage.auditor')
            }}</text>
            <text
              class="hdr-flow-audit-add"
              hover-class="hdr-flow-audit-add--hover"
              :hover-stay-time="100"
              @click="onAddFlowAuditor"
            >
              {{ $t('device.hazardManage.addAuditor') }}
            </text>
          </view>

          <view
            v-for="item in flowAuditDraft.auditors"
            :key="item.id"
            class="hdr-flow-auditor-row"
            hover-class="hdr-flow-auditor-row--hover"
            :hover-stay-time="100"
            @click="toggleFlowAuditor(item.id)"
          >
            <text class="hdr-flow-auditor-txt"
              >{{ item.name }} {{ $t('device.hazardManage.deptLabel')
              }}{{ item.dept }}</text
            >
            <view
              class="hdr-flow-check"
              :class="{ 'hdr-flow-check--on': item.selected }"
            >
              <u-icon
                v-if="item.selected"
                name="checkbox-mark"
                size="22rpx"
                color="#ffffff"
              />
            </view>
          </view>

          <text class="hdr-flow-opinion-label">{{
            $t('device.hazardManage.commentLabel')
          }}</text>
          <textarea
            v-model="flowAuditDraft.comment"
            class="hdr-flow-opinion-input"
            placeholder=""
            placeholder-class="hdr-flow-opinion-ph"
            maxlength="500"
            :show-confirm-bar="false"
            :auto-height="false"
          />
        </view>

        <view class="hdr-flow-popup-foot">
          <view
            class="hdr-flow-popup-btn hdr-flow-popup-btn--ghost"
            hover-class="hdr-flow-popup-btn--active"
            :hover-stay-time="100"
            @click="onCloseFlowAuditPopup"
          >
            <text class="hdr-flow-popup-btn-txt hdr-flow-popup-btn-txt--ghost">{{
              $t('common.cancel')
            }}</text>
          </view>
          <view
            class="hdr-flow-popup-btn hdr-flow-popup-btn--primary"
            hover-class="hdr-flow-popup-btn--active"
            :hover-stay-time="100"
            @click="onConfirmFlowAudit"
          >
            <text class="hdr-flow-popup-btn-txt">{{
              $t('common.confirm')
            }}</text>
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { API } from '@/api/index.js';
import { buildBugReportOssDownloadUrl } from './utils/bug-report-attachment.js';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { $t } from '@/locale';
import OrgAccountPickerPopup from '../repair/components/org-account-picker-popup.vue';
import HiddenDangerProgress from './components/hidden-danger-progress.vue';
import {
  BUG_REPAIR_TYPE_CODES,
  MAJOR_CODES,
  PROCESS_MODE_CODES,
  enumLabel,
  getBugRepairTypeLabelMap,
  getMajorLabelMap,
  getProcessModeLabelMap,
} from './utils/bug-report-enum.js';
import {
  actWorkflowButton,
  fetchBugReportWorkflow,
  getWorkflowButtons,
  isPrimaryWorkflowButton,
} from './utils/bug-report-workflow.js';
import { userInfoStore } from '@/stores/user';

const userStore = userInfoStore();
const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

const processModeLabelMap = getProcessModeLabelMap();
const majorLabelMap = getMajorLabelMap();
const bugRepairTypeLabelMap = getBugRepairTypeLabelMap();

const pageTabs = [
  { key: 'detail', label: $t('device.hazardManage.tabDetail') },
  { key: 'progress', label: $t('device.hazardManage.tabProgress') },
];

const activeTabKey = ref('detail');
const recordId = ref('');
const needWorkflow = ref(false);
const rawReportData = ref(null);
const workFlowDef = ref(null);
const pendingAction = ref(null);
const rejectPopupShow = ref(false);
const rejectComment = ref('');
const transferPickerShow = ref(false);
const transferDefaultUser = ref([]);
const isAudioPlaying = ref(false);
const isSubmitting = ref(false);
const audioBarHeights = ['16rpx', '28rpx', '20rpx', '32rpx', '18rpx'];

const sectionExpanded = reactive({
  info: true,
  audit: true,
});

/** 登记侧只读信息，由 getReportsInfo 接口填充 */
const infoData = ref({
  equipment: '',
  faultPart: '',
  discoverer: '',
  discoverTime: '',
  discoverPlace: '',
  specialty: '',
  expectedTime: '',
  symptom: '',
  audioDuration: '',
  audioUrl: '',
  images: [],
});

const infoPlainRows = computed(() => [
  {
    key: 'discoverer',
    label: $t('device.hazardDiscoverer'),
    value: infoData.value.discoverer,
  },
  {
    key: 'discoverTime',
    label: $t('device.hazardDiscoverTime'),
    value: infoData.value.discoverTime,
  },
  {
    key: 'discoverPlace',
    label: $t('device.hazardManage.discoverPlace'),
    value: infoData.value.discoverPlace,
  },
  {
    key: 'specialty',
    label: $t('device.repairTaskSpecialty'),
    value: infoData.value.specialty,
  },
  {
    key: 'expectedTime',
    label: $t('device.hazardManage.expectedHandleTime'),
    value: infoData.value.expectedTime,
  },
]);

/** 审核表单：提交前校验处理方式、维修类型 */
const auditForm = reactive({
  processMethod: '',
  repairType: 'repair',
  specialty: '',
  faultInfo: '',
  maintLeader: '',
  techAdvice: '',
});

const repairTypeOptions = [
  {
    value: 'repair',
    label: bugRepairTypeLabelMap[BUG_REPAIR_TYPE_CODES[0]],
  },
  {
    value: 'maintain',
    label: bugRepairTypeLabelMap[BUG_REPAIR_TYPE_CODES[1]],
  },
];

const processMethodPickerShow = ref(false);
const processMethodTipShow = ref(false);
const processMethodColumns = [
  PROCESS_MODE_CODES.map(code => processModeLabelMap[code]),
];
/** 处理方式问号帮助文案，与产品说明一致 */
const processMethodTips = [
  $t('device.hazardManage.processMethodTip1'),
  $t('device.hazardManage.processMethodTip2'),
  $t('device.hazardManage.processMethodTip3'),
  $t('device.hazardManage.processMethodTip4'),
];
const auditSpecialtyPickerShow = ref(false);
const specialtyColumns = [MAJOR_CODES.map(code => majorLabelMap[code])];

/** 流程审核弹层：提交前必须选择审核人并可在弹层内填写处理意见 */
const flowAuditPopupShow = ref(false);
const DEFAULT_FLOW_AUDITORS = [
  { id: '1', name: '用户1', dept: '生产部', selected: true },
  { id: '2', name: '用户2', dept: '生产部', selected: false },
];
/** 可追加的审核人候选，对接人员选择页后替换 */
const AUDITOR_CANDIDATE_POOL = [
  { id: '3', name: '用户3', dept: '设备部' },
  { id: '4', name: '用户4', dept: '安全部' },
];
const flowAuditCommitted = ref({
  auditors: DEFAULT_FLOW_AUDITORS.map(item => ({ ...item })),
  comment: '',
});
const flowAuditDraft = reactive({
  auditors: [],
  comment: '',
});

const workflowButtons = computed(() => {
  if (!needWorkflow.value) {
    return [];
  }
  return getWorkflowButtons(workFlowDef.value);
});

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
    report: rawReportData.value,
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
  const operateVal = String(button.operateVal || '');

  if (operateVal === 'tongyi' || operateVal === 'faqi') {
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

  if (operateVal === 'tuihui' || operateVal === 'repeal') {
    pendingAction.value = button;
    rejectComment.value = '';
    rejectPopupShow.value = true;
    return;
  }

  if (operateVal === 'weipai') {
    pendingAction.value = button;
    transferDefaultUser.value = [];
    transferPickerShow.value = true;
  }
};

const onCloseRejectPopup = () => {
  rejectPopupShow.value = false;
  pendingAction.value = null;
};

const onConfirmReject = async () => {
  if (isSubmitting.value || !pendingAction.value) {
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

const cloneAuditorList = list => list.map(item => ({ ...item }));

const onTabChange = key => {
  activeTabKey.value = key;
};

const onProcessMethodTip = () => {
  processMethodTipShow.value = true;
};

const onCloseProcessMethodTip = () => {
  processMethodTipShow.value = false;
};

const openProcessMethodPicker = () => {
  processMethodPickerShow.value = true;
};

const onProcessMethodConfirm = e => {
  const index = e?.indexs?.[0] ?? 0;
  const code = PROCESS_MODE_CODES[index];
  auditForm.processMethod = processModeLabelMap[code] || '';
  processMethodPickerShow.value = false;
};

const openAuditSpecialtyPicker = () => {
  auditSpecialtyPickerShow.value = true;
};

const onAuditSpecialtyConfirm = e => {
  const index = e?.indexs?.[0] ?? 0;
  const code = MAJOR_CODES[index];
  auditForm.specialty = majorLabelMap[code] || '';
  auditSpecialtyPickerShow.value = false;
};

const onSelectFaultInfo = () => {
  uni.showToast({
    title: $t('device.hazardManage.selectFaultInfoPending'),
    icon: 'none',
  });
};

const onSelectMaintLeader = () => {
  uni.showToast({
    title: $t('device.hazardManage.selectMaintLeaderPending'),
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

/** 提交审核前校验必填，避免接口侧无效请求 */
const validateAuditForm = () => {
  if (!auditForm.processMethod) {
    uni.showToast({
      title: $t('device.hazardManage.validateProcessMode'),
      icon: 'none',
    });
    return false;
  }
  if (!auditForm.repairType) {
    uni.showToast({
      title: $t('device.hazardManage.validateRepairType'),
      icon: 'none',
    });
    return false;
  }
  return true;
};

const onTransfer = () => {
  uni.showToast({
    title: $t('device.repairPendingExecTransferPending'),
    icon: 'none',
  });
};

const onReturn = () => {
  uni.showModal({
    title: $t('device.hazardManage.tip'),
    content: $t('device.hazardManage.confirmReturnHazard'),
    success: res => {
      if (!res.confirm) {
        return;
      }
      uni.showToast({
        title: $t('device.hazardManage.returnPending'),
        icon: 'none',
      });
    },
  });
};

/** 打开流程审核弹层：取消时不改动已保存的草稿 */
const openFlowAuditPopup = () => {
  flowAuditDraft.auditors = cloneAuditorList(flowAuditCommitted.value.auditors);
  flowAuditDraft.comment = flowAuditCommitted.value.comment;
  flowAuditPopupShow.value = true;
};

const onCloseFlowAuditPopup = () => {
  flowAuditPopupShow.value = false;
};

const toggleFlowAuditor = id => {
  const target = flowAuditDraft.auditors.find(item => item.id === id);
  if (target) {
    target.selected = !target.selected;
  }
};

const onAddFlowAuditor = () => {
  const existsIds = flowAuditDraft.auditors.map(item => item.id);
  const candidate = AUDITOR_CANDIDATE_POOL.find(
    item => !existsIds.includes(item.id)
  );
  if (!candidate) {
    uni.showToast({
      title: $t('device.hazardManage.noAuditorToAdd'),
      icon: 'none',
    });
    return;
  }
  flowAuditDraft.auditors.push({
    ...candidate,
    selected: true,
  });
};

const validateFlowAuditDraft = () => {
  const selectedCount = flowAuditDraft.auditors.filter(
    item => item.selected
  ).length;
  if (selectedCount === 0) {
    uni.showToast({
      title: $t('device.hazardManage.selectAuditor'),
      icon: 'none',
    });
    return false;
  }
  return true;
};

/** 弹层确认后落盘并发起提交（接口待接入） */
const doSubmitAudit = () => {
  if (isSubmitting.value) {
    return;
  }
  isSubmitting.value = true;
  const selectedAuditors = flowAuditCommitted.value.auditors.filter(
    item => item.selected
  );
  // 后续对接：recordId + auditForm + selectedAuditors + flowAuditCommitted.comment
  uni.showToast({
    title: $t('device.hazardManage.submittedWithAuditors', {
      count: selectedAuditors.length,
    }),
    icon: 'none',
    complete: () => {
      isSubmitting.value = false;
    },
  });
};

const onConfirmFlowAudit = () => {
  if (!validateFlowAuditDraft()) {
    return;
  }
  flowAuditCommitted.value = {
    auditors: cloneAuditorList(flowAuditDraft.auditors),
    comment: flowAuditDraft.comment,
  };
  flowAuditPopupShow.value = false;
  doSubmitAudit();
};

const onSubmitAudit = () => {
  if (isSubmitting.value) {
    return;
  }
  if (!validateAuditForm()) {
    return;
  }
  openFlowAuditPopup();
};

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

/** 接口 bugRepairType 枚举 -> 页面 pill 的 value */
const mapRepairTypeToForm = val => {
  const key = String(val || '').toUpperCase();
  if (key === 'BAOYANG') return 'maintain';
  return 'repair';
};

/** 将接口整编结果写入只读区与可编辑审核表单 */
const applyPageData = raw => {
  const d = mapBugReportToDetail(raw);
  infoData.value = {
    equipment: d.equipment,
    faultPart: d.faultPart,
    discoverer: d.discoverer,
    discoverTime: d.discoverTime,
    discoverPlace: d.discoverPlace,
    specialty: d.specialty,
    expectedTime: d.expectedTime,
    symptom: d.symptom,
    audioDuration: d.audioDuration,
    audioUrl: d.audioUrl,
    images: d.images || [],
  };
  auditForm.processMethod = d.processMethod || '';
  auditForm.repairType = mapRepairTypeToForm(raw.bugRepairType);
  auditForm.specialty = d.auditSpecialty || d.specialty || '';
  auditForm.faultInfo = d.faultInfo || '';
  auditForm.maintLeader = d.maintLeader || '';
  auditForm.techAdvice = d.techAdvice || '';
};

const loadReportsInfo = async () => {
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
    applyPageData(res.data);
    rawReportData.value = res.data;
    if (needWorkflow.value) {
      workFlowDef.value = await fetchBugReportWorkflow({
        report: res.data,
        orgId: orgId.value,
      });
      if (!workflowButtons.value.length) {
        needWorkflow.value = false;
      }
    }
  } catch (err) {
    console.error('[hidden-danger-processing] load detail failed', err);
    uni.showToast({
      title: $t('device.hazardManage.loadDetailFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
  }
};

function initHiddenDangerProcessingPage(options) {
  if (options?.id) {
    recordId.value = options.id;
  }
  needWorkflow.value = options?.needWf === '1';
  loadReportsInfo();
}

hiddenDangerProcessingPageApi.initHiddenDangerProcessingPage =
  initHiddenDangerProcessingPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const hiddenDangerProcessingPageApi = {};

export default {
  onLoad(options) {
    hiddenDangerProcessingPageApi.initHiddenDangerProcessingPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
.hdr-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.hdr-page--footer {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.hdr-tabs {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  background-color: #ffffff;
  border-bottom: 1rpx solid $borderLightColor;
}

.hdr-tab {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.hdr-tab-txt {
  font-size: 30rpx;
  color: $selectColor;
  line-height: 42rpx;
}

.hdr-tab--active .hdr-tab-txt {
  color: $mainColor;
  font-weight: 600;
}

.hdr-tab--active::after {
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

.hdr-tab--hover {
  opacity: 0.88;
}

.hdr-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.hdr-content {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
}

.hdr-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  margin-bottom: 24rpx;
  overflow: hidden;
}

.hdr-section-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  box-sizing: border-box;
}

.hdr-section-head--hover {
  opacity: 0.92;
}

.hdr-section-title-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.hdr-section-bar {
  width: 6rpx;
  height: 28rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  flex-shrink: 0;
}

.hdr-section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.hdr-section-body {
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.hdr-field {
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

.hdr-field--hover {
  opacity: 0.92;
}

.hdr-field--block {
  flex-direction: column;
  align-items: stretch;
  gap: 16rpx;
}

.hdr-field--select {
  align-items: center;
}

.hdr-field--repair {
  align-items: center;
}

.hdr-field-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
  max-width: 280rpx;
}

.hdr-required {
  font-size: 28rpx;
  color: $errorColor;
  line-height: 40rpx;
  margin-right: 4rpx;
}

.hdr-field-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.hdr-tip-icon {
  margin-left: 8rpx;
  display: flex;
  align-items: center;
}

.hdr-tip-icon--hover {
  opacity: 0.7;
}

.hdr-field-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
  word-break: break-all;
}

.hdr-field-value--empty {
  color: $textLighterColor;
}

.hdr-field-value--multiline {
  text-align: left;
  line-height: 44rpx;
}

.hdr-field-block-value {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  width: 100%;
}

.hdr-field-value-row {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}

.hdr-field-placeholder {
  font-size: 28rpx;
  color: $textLighterColor;
  line-height: 40rpx;
  text-align: right;
  word-break: break-all;
}

.hdr-field-value--filled {
  color: $textColor;
}

.hdr-repair-group {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 16rpx;
}

.hdr-repair-pill {
  min-width: 120rpx;
  height: 56rpx;
  padding: 0 28rpx;
  border-radius: 28rpx;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.hdr-repair-pill--active {
  background-color: #e8f3ff;

  .hdr-repair-pill-txt {
    color: $mainColor;
    font-weight: 600;
  }
}

.hdr-repair-pill--hover {
  opacity: 0.9;
}

.hdr-repair-pill-txt {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.hdr-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 44rpx;
  box-sizing: border-box;
}

.hdr-textarea-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.hdr-audio {
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 72rpx;
  padding: 0 20rpx 0 24rpx;
  border-radius: 36rpx;
  background: linear-gradient(90deg, #e8f3ff 0%, #f0f7ff 100%);
  box-sizing: border-box;
}

.hdr-audio-wave {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  gap: 6rpx;
  flex: 1;
  min-width: 0;
  height: 36rpx;
}

.hdr-audio-bar {
  width: 6rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  opacity: 0.85;
}

.hdr-audio-duration {
  font-size: 26rpx;
  color: $mainColor;
  margin: 0 16rpx;
  flex-shrink: 0;
}

.hdr-audio-play {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: $mainColor;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hdr-images {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16rpx;
}

.hdr-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background-color: #f0f0f0;
}

.hdr-scroll-bottom {
  height: calc(32rpx + env(safe-area-inset-bottom));
}

.hdr-progress {
  min-height: 60vh;
  padding: 24rpx;
  box-sizing: border-box;
}

.hdr-footer {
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

.hdr-footer-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.hdr-footer-btn--ghost {
  background-color: #ffffff;
  border: 2rpx solid #e0e0e0;
}

.hdr-footer-btn--primary {
  background-color: $mainColor;
  border: 2rpx solid $mainColor;
}

.hdr-footer-btn--active {
  opacity: 0.92;
}

.hdr-footer-btn-txt {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  line-height: 42rpx;
}

.hdr-footer-btn-txt--ghost {
  color: $textColor;
  font-weight: 500;
}

.hdr-reject-popup {
  width: 620rpx;
  padding: 32rpx;
  box-sizing: border-box;
  background-color: #ffffff;
}

.hdr-reject-title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  margin-bottom: 24rpx;
}

.hdr-reject-input {
  width: 100%;
  min-height: 200rpx;
  padding: 20rpx;
  border-radius: 12rpx;
  background-color: #f5f5f5;
  font-size: 28rpx;
  color: $textColor;
  box-sizing: border-box;
}

.hdr-reject-ph {
  color: #cccccc;
}

.hdr-reject-actions {
  display: flex;
  flex-direction: row;
  gap: 16rpx;
  margin-top: 24rpx;
}

.hdr-reject-btn {
  flex: 1;
  height: 80rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hdr-reject-btn--ghost {
  border: 2rpx solid #e0e0e0;
}

.hdr-reject-btn--primary {
  background-color: $mainColor;
}

.hdr-reject-btn--active {
  opacity: 0.92;
}

.hdr-reject-btn-txt {
  font-size: 30rpx;
  color: #ffffff;
  font-weight: 600;
}

.hdr-reject-btn-txt--ghost {
  color: $textColor;
}

.hdr-flow-popup {
  background-color: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  box-sizing: border-box;
}

.hdr-flow-popup-head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 96rpx;
  padding: 0 88rpx;
  border-bottom: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.hdr-flow-popup-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.hdr-flow-popup-close {
  position: absolute;
  right: 24rpx;
  top: 50%;
  transform: translateY(-50%);
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hdr-flow-popup-close--hover {
  opacity: 0.75;
}

.hdr-flow-popup-body {
  padding: 24rpx 32rpx 8rpx;
  box-sizing: border-box;
}

.hdr-flow-audit-bar {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.hdr-flow-audit-label {
  font-size: 28rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 40rpx;
}

.hdr-flow-audit-add {
  font-size: 28rpx;
  color: $mainColor;
  line-height: 40rpx;
}

.hdr-flow-audit-add--hover {
  opacity: 0.85;
}

.hdr-flow-auditor-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  min-height: 88rpx;
  padding: 20rpx 0;
  border-bottom: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.hdr-flow-auditor-row--hover {
  opacity: 0.92;
}

.hdr-flow-auditor-txt {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.hdr-flow-check {
  width: 40rpx;
  height: 40rpx;
  border-radius: 8rpx;
  border: 2rpx solid #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-sizing: border-box;
}

.hdr-flow-check--on {
  background-color: $mainColor;
  border-color: $mainColor;
}

.hdr-flow-opinion-label {
  display: block;
  margin-top: 24rpx;
  margin-bottom: 16rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 40rpx;
}

.hdr-flow-opinion-input {
  width: 100%;
  min-height: 200rpx;
  padding: 20rpx 24rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 44rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.hdr-flow-opinion-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.hdr-flow-popup-foot {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24rpx;
  padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.hdr-flow-popup-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.hdr-flow-popup-btn--ghost {
  background-color: #ffffff;
  border: 2rpx solid #e0e0e0;
}

.hdr-flow-popup-btn--primary {
  background-color: $mainColor;
  border: 2rpx solid $mainColor;
}

.hdr-flow-popup-btn--active {
  opacity: 0.92;
}

.hdr-flow-popup-btn-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
  line-height: 44rpx;
}

.hdr-flow-popup-btn-txt--ghost {
  color: $textColor;
  font-weight: 500;
}

.hdr-method-tip {
  width: 80vw;
  max-width: 620rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  box-sizing: border-box;
}

.hdr-method-tip-head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 96rpx;
  padding: 28rpx 72rpx 20rpx;
  box-sizing: border-box;
}

.hdr-method-tip-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
  text-align: center;
}

.hdr-method-tip-close {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hdr-method-tip-close--hover {
  opacity: 0.75;
}

.hdr-method-tip-body {
  padding: 8rpx 40rpx 40rpx;
  box-sizing: border-box;
}

.hdr-method-tip-item {
  display: block;
  font-size: 28rpx;
  color: $selectColor;
  line-height: 48rpx;
  text-align: left;
  word-break: break-all;
}
</style>
