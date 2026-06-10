<template>
  <view class="hdr-page" :class="{ 'hdr-page--footer': showFooter }">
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
                detailData.equipment || '—'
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
              :class="{ 'hdr-field--disabled': !isAuditEditable }"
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
                    'hdr-repair-pill--disabled': !isAuditEditable,
                  }"
                  hover-class="hdr-repair-pill--hover"
                  :hover-stay-time="100"
                  @click="onRepairTypeSelect(opt.value)"
                >
                  <text class="hdr-repair-pill-txt">{{ opt.label }}</text>
                </view>
              </view>
            </view>

            <view
              class="hdr-field hdr-field--select"
              :class="{ 'hdr-field--disabled': !isAuditEditable }"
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
                    majorLabelMap[auditForm.specialty] ||
                    $t('device.repairTaskPleaseSelect')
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
                :disabled="!isAuditEditable"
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

    <view v-if="showFooter" class="hdr-footer">
      <view
        v-if="showWithdrawBtn"
        class="hdr-footer-btn hdr-footer-btn--primary"
        hover-class="hdr-footer-btn--active"
        :hover-stay-time="100"
        @click="onWithdraw"
      >
        <text class="hdr-footer-btn-txt">{{
          $t('device.hazardManage.withdraw')
        }}</text>
      </view>
      <view
        v-if="showGoBackBtn"
        class="hdr-footer-btn hdr-footer-btn--ghost"
        hover-class="hdr-footer-btn--active"
        :hover-stay-time="100"
        @click="onGoBack"
      >
        <text class="hdr-footer-btn-txt hdr-footer-btn-txt--ghost">{{
          $t('device.hazardManage.goBack')
        }}</text>
      </view>
      <view
        v-for="btn in workflowButtons"
        :key="btn.id || btn.operateVal"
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

    <!-- 退回/撤回：填写处理意见 -->
    <u-popup
      :show="rejectPopupShow"
      mode="center"
      round="16"
      :close-on-click-overlay="false"
      @close="onCloseRejectPopup"
    >
      <view class="hdr-reject-popup">
        <text class="hdr-reject-title">{{ rejectPopupTitle }}</text>
        <textarea
          v-model="rejectComment"
          class="hdr-reject-input"
          :placeholder="rejectPopupPlaceholder"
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

    <maint-leader-picker-popup
      :show="maintLeaderPickerShow"
      :default-selected="leadingAccount"
      @close="maintLeaderPickerShow = false"
      @confirm="onMaintLeaderConfirm"
    />

    <fault-info-picker-popup
      :show="faultPickerShow"
      :org-id="orgId"
      :default-selected="faultList"
      @close="faultPickerShow = false"
      @confirm="onFaultInfoConfirm"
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
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { API } from '@/api/index.js';
import { buildBugReportOssDownloadUrl } from './utils/bug-report-attachment.js';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { userInfoStore } from '@/stores/user';
import { $t } from '@/locale';
import OrgAccountPickerPopup from '../repair/components/org-account-picker-popup.vue';
import FaultInfoPickerPopup from './components/fault-info-picker-popup.vue';
import MaintLeaderPickerPopup from './components/maint-leader-picker-popup.vue';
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

const processModeLabelMap = getProcessModeLabelMap();
const majorLabelMap = getMajorLabelMap();
const bugRepairTypeLabelMap = getBugRepairTypeLabelMap();
import {
  actWorkflowButton,
  applyAuditFormToReport,
  buildGoBackParams,
  canCreatorWithdrawBugReport,
  canNonCreatorGoBackBugReport,
  createDefaultAuditForm,
  fetchBugReportWorkflow,
  getWorkflowButtons,
  isPrimaryWorkflowButton,
  isRejectWorkflowButton,
  isWithdrawWorkflowButton,
  validateAuditPayload,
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

const activeTabKey = ref('detail');
const recordId = ref('');
const needWorkflow = ref(false);
const isAudioPlaying = ref(false);
const isSubmitting = ref(false);
const audioBarHeights = ['16rpx', '28rpx', '20rpx', '32rpx', '18rpx'];
const detailData = ref({});
const rawReportData = ref(null);
const workFlowDef = ref(null);
const leadingAccount = ref(null);
const pendingAction = ref(null);
const isGoBackAction = ref(false);
const rejectPopupShow = ref(false);
const rejectComment = ref('');
const transferPickerShow = ref(false);
const maintLeaderPickerShow = ref(false);
const transferDefaultUser = ref([]);
const faultPickerShow = ref(false);
/** 已选故障列表，提交 update 时写入 faultList */
const faultList = ref([]);

const sectionExpanded = reactive({
  info: true,
  audit: true,
});

const infoData = ref({});

const infoPlainRows = computed(() => [
  {
    key: 'discoverer',
    label: $t('device.hazardDiscoverer'),
    value: detailData.value.discoverer,
  },
  {
    key: 'discoverTime',
    label: $t('device.hazardDiscoverTime'),
    value: detailData.value.discoverTime,
  },
  {
    key: 'discoverPlace',
    label: $t('device.hazardManage.discoverPlace'),
    value: detailData.value.discoverPlace,
  },
  {
    key: 'specialty',
    label: $t('device.repairTaskSpecialty'),
    value: detailData.value.specialty,
  },
  {
    key: 'expectedTime',
    label: $t('device.hazardManage.expectedHandleTime'),
    value: detailData.value.expectedTime,
  },
]);

const auditForm = reactive({
  processMethod: '',
  repairType: 'WEIXIU',
  specialty: 'JIXIE',
  faultInfo: '',
  maintLeader: '',
  techAdvice: '',
});

const repairTypeOptions = BUG_REPAIR_TYPE_CODES.map(code => ({
  value: code,
  label: bugRepairTypeLabelMap[code],
}));

const processMethodPickerShow = ref(false);
const processMethodTipShow = ref(false);
const processMethodColumns = [
  PROCESS_MODE_CODES.map(code => processModeLabelMap[code]),
];
const processMethodTips = [
  $t('device.hazardManage.processMethodTip1'),
  $t('device.hazardManage.processMethodTip2'),
  $t('device.hazardManage.processMethodTip3'),
  $t('device.hazardManage.processMethodTip4'),
];
const auditSpecialtyPickerShow = ref(false);
const specialtyColumns = [MAJOR_CODES.map(code => majorLabelMap[code])];

/** 创建人且待审核：展示固定「撤回」按钮 */
const showWithdrawBtn = computed(() =>
  canCreatorWithdrawBugReport(rawReportData.value, userInfo)
);

/** 非创建人且待审核：展示固定「退回」按钮 */
const showGoBackBtn = computed(() =>
  canNonCreatorGoBackBugReport(rawReportData.value, userInfo)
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

/** 工作流按钮：与底部固定「撤回/退回」去重，避免 repeal/tuihui 类按钮重复展示 */
const workflowButtons = computed(() => {
  if (!needWorkflow.value) {
    return [];
  }
  let buttons = getWorkflowButtons(workFlowDef.value);
  if (showWithdrawBtn.value) {
    buttons = buttons.filter(btn => !isWithdrawWorkflowButton(btn));
  }
  if (showGoBackBtn.value) {
    buttons = buttons.filter(btn => !isRejectWorkflowButton(btn));
  }
  return buttons;
});

const showFooter = computed(
  () =>
    showWithdrawBtn.value ||
    showGoBackBtn.value ||
    workflowButtons.value.length > 0
);

/** 有待办工作流按钮时可编辑审核区，与 bugverify.disabled 逻辑一致 */
const isAuditEditable = computed(() => workflowButtons.value.length > 0);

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
  if (!isAuditEditable.value) {
    return;
  }
  processMethodPickerShow.value = true;
};

const onProcessMethodConfirm = e => {
  const index = e?.indexs?.[0] ?? 0;
  const code = PROCESS_MODE_CODES[index];
  auditForm.processMethod = processModeLabelMap[code] || '';
  processMethodPickerShow.value = false;
};

const openAuditSpecialtyPicker = () => {
  if (!isAuditEditable.value) {
    return;
  }
  auditSpecialtyPickerShow.value = true;
};

const onAuditSpecialtyConfirm = e => {
  const index = e?.indexs?.[0] ?? 0;
  auditForm.specialty = MAJOR_CODES[index] || auditForm.specialty;
  auditSpecialtyPickerShow.value = false;
};

const onRepairTypeSelect = value => {
  if (!isAuditEditable.value) {
    return;
  }
  auditForm.repairType = value;
};

const onSelectFaultInfo = () => {
  if (!isAuditEditable.value) {
    return;
  }
  faultPickerShow.value = true;
};

const onFaultInfoConfirm = selected => {
  faultPickerShow.value = false;
  faultList.value = Array.isArray(selected) ? selected : [];
  auditForm.faultInfo = faultList.value
    .map(item => item.name)
    .filter(Boolean)
    .join(',');
};

const onSelectMaintLeader = () => {
  if (!isAuditEditable.value) {
    return;
  }

  maintLeaderPickerShow.value = true;
};

const onMaintLeaderConfirm = user => {
  maintLeaderPickerShow.value = false;
  if (!user?.id) {
    return;
  }
  leadingAccount.value = user;
  auditForm.maintLeader =
    user.personName || user.name || user.accountName || '';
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

const markListNeedRefresh = () => {
  uni.setStorageSync('hiddenDangerListNeedRefresh', true);
};

/** 组装撤回入参：与 wx-test bugdetail.dialogOk 一致，整单提交并改流程字段 */
const buildWithdrawParams = () => {
  const params = { ...rawReportData.value };
  params.status = 'XINJIAN';
  params.bugProcess = params.bugProcess ? { ...params.bugProcess } : {};
  params.bugProcess.businessOperate = 'CHEHUI';
  params.bugProcess.businessStatus = 'XINJIAN';
  return params;
};

const onWithdraw = () => {
  if (!rawReportData.value?.id) {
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
        console.error('[hidden-danger-review] withdraw failed', err);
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

const buildReportPayload = () => {
  return applyAuditFormToReport(
    rawReportData.value,
    auditForm,
    leadingAccount.value,
    faultList.value
  );
};

const persistReportBeforeWorkflow = async () => {
  const payload = buildReportPayload();
  const res = await API.hiddenDanger.updateReport(payload);
  if (res?.status !== 'success' || !res?.data) {
    throw new Error(res?.message || $t('device.hazardManage.saveAuditFail'));
  }
  rawReportData.value = res.data;
  return res.data;
};

const submitWorkflow = async ({ button, comment, handlers }) => {
  const report = rawReportData.value;
  const res = await actWorkflowButton({
    button,
    workFlowDef: workFlowDef.value,
    report,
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
    const valid = validateAuditPayload(auditForm, leadingAccount.value);
    if (!valid.ok) {
      uni.showToast({ title: valid.message, icon: 'none' });
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: $t('device.hazardManage.submitting'), mask: true });
    try {
      await persistReportBeforeWorkflow();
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
  isGoBackAction.value = false;
};

const onGoBack = () => {
  if (!rawReportData.value?.id) {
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
    const params = buildGoBackParams(rawReportData.value, comment);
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

function initHiddenDangerReviewPage(options) {
  if (options?.id) {
    recordId.value = options.id;
  }
  needWorkflow.value = options?.needWf === '1';
  loadReportsInfo();
}

const applyAuditFormFromRaw = raw => {
  const defaults = createDefaultAuditForm(raw);
  auditForm.processMethod = defaults.processMethod;
  auditForm.repairType = defaults.repairType;
  auditForm.specialty = defaults.specialty;
  auditForm.faultInfo = defaults.faultInfo;
  auditForm.maintLeader = defaults.maintLeader;
  auditForm.techAdvice = defaults.techAdvice;
  faultList.value = Array.isArray(raw?.faultList) ? [...raw.faultList] : [];
  leadingAccount.value = raw?.leadingAccount || null;
  if (
    raw?.status === 'DAISHENHE' &&
    raw?.wfInstanceId &&
    !auditForm.repairType
  ) {
    auditForm.repairType = 'WEIXIU';
  }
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
    rawReportData.value = res.data;

    detailData.value = mapBugReportToDetail(res.data);
    infoData.value = {
      faultPart: detailData.value.faultPart,
      symptom: detailData.value.symptom,
      audioDuration: detailData.value.audioDuration,
      images: detailData.value.images || [],
    };
    applyAuditFormFromRaw(res.data);

    if (needWorkflow.value) {
      workFlowDef.value = await fetchBugReportWorkflow({
        report: res.data,
        orgId: orgId.value,
      });
      if (!getWorkflowButtons(workFlowDef.value).length) {
        needWorkflow.value = false;
      }
    }
  } catch (err) {
    console.error('[hidden-danger-review] load detail failed', err);
    uni.showToast({ title: $t('device.hazardManage.loadFail'), icon: 'none' });
  } finally {
    uni.hideLoading();
  }
};

const personName = acc => acc?.personName || acc?.userName || '';

const mapBugReportToDetail = raw => {
  if (!raw) return {};
  const { images, audioDuration } = parseAttachments(raw.attachmentPackage);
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

const formatDate = value => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

const parseAttachments = pkg => {
  const images = [];
  let audioDuration = '';
  for (const att of pkg?.attachments || []) {
    const url =
      buildBugReportOssDownloadUrl(att?.no) ||
      buildOssDownloadUrl(att?.no || att?.url);
    if (!url) continue;
    const type = String(att?.type || '').toLowerCase();
    if (type === 'picture') {
      images.push(url);
    } else if (!audioDuration && (type === 'audio' || type === 'video')) {
      audioDuration = att?.duration || '';
    }
  }
  return { images, audioDuration };
};

hiddenDangerReviewPageApi.initHiddenDangerReviewPage =
  initHiddenDangerReviewPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const hiddenDangerReviewPageApi = {};

export default {
  onLoad(options) {
    hiddenDangerReviewPageApi.initHiddenDangerReviewPage?.(options);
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

.hdr-field--disabled {
  opacity: 0.72;
}

.hdr-repair-pill--disabled {
  pointer-events: none;
  opacity: 0.72;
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
