<template>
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
          $t('ehs.processingMethodHelpTitle')
        }}</text>
        <view
          class="hdr-method-tip-close"
          hover-class="hdr-method-tip-close--hover"
          :hover-stay-time="100"
          @click="onCloseProcessMethodTip"
        >
          <u-icon name="close" size="32rpx" :color="HIDDEN_DANGER_THEME.iconMuted" />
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
      <view class="hdr-method-tip-footer">
        <view
          class="hdr-method-tip-confirm"
          hover-class="hdr-method-tip-confirm--hover"
          :hover-stay-time="100"
          @click="onCloseProcessMethodTip"
        >
          <text class="hdr-method-tip-confirm-txt">{{
            $t('common.confirm')
          }}</text>
        </view>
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
          $t('ehs.processingFlowAudit')
        }}</text>
        <view
          class="hdr-flow-popup-close"
          hover-class="hdr-flow-popup-close--hover"
          :hover-stay-time="100"
          @click="onCloseFlowAuditPopup"
        >
          <u-icon name="close" size="36rpx" :color="HIDDEN_DANGER_THEME.iconSub" />
        </view>
      </view>

      <view class="hdr-flow-popup-body">
        <view class="hdr-flow-audit-bar">
          <text class="hdr-flow-audit-label">{{
            $t('ehs.processingAuditor')
          }}</text>
          <text
            class="hdr-flow-audit-add"
            hover-class="hdr-flow-audit-add--hover"
            :hover-stay-time="100"
            @click="onAddFlowAuditor"
          >
            {{ $t('ehs.processingAddAuditor') }}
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
            >{{ item.name }} {{ $t('ehs.deptLabel')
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
              :color="HIDDEN_DANGER_THEME.iconInverse"
            />
          </view>
        </view>

        <text class="hdr-flow-opinion-label">{{
          $t('ehs.processingOpinion')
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
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from '../utils/hidden-danger-theme.js';
import { useHiddenDangerProcessingInject } from '../composables/use-hidden-danger-processing-inject.js';

const {
  processMethodTipShow,
  processMethodTips,
  processMethodPickerShow,
  processMethodColumns,
  auditSpecialtyPickerShow,
  specialtyColumns,
  flowAuditPopupShow,
  flowAuditDraft,
  onCloseProcessMethodTip,
  onProcessMethodConfirm,
  onAuditSpecialtyConfirm,
  onCloseFlowAuditPopup,
  toggleFlowAuditor,
  onAddFlowAuditor,
  onConfirmFlowAudit,
} = useHiddenDangerProcessingInject();
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-processing-shared.scss';
</style>
