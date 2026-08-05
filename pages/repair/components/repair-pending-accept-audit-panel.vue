<template>
  <scroll-view class="rpaa-scroll" scroll-y :show-scrollbar="false">
    <view class="rpaa-content">
      <view class="rpaa-content--value-left">
        <!-- 设备摘要 -->
        <view class="rpaa-summary">
          <!-- 对齐待执行 / Imom disBugCode：有关联隐患时展示单号 -->
          <view
            v-if="form.bugReportId || form.bugReportLabel"
            class="rpaa-field rpaa-field--summary"
            :class="{ 'rpaa-field--link': form.bugReportId }"
            :hover-class="form.bugReportId ? 'rpaa-field--hover' : ''"
            :hover-stay-time="100"
            @click="onOpenBugDetail"
          >
            <text class="rpaa-field-label">{{
              $t('repair.repairTaskBugNo')
            }}</text>
            <text
              class="rpaa-field-value"
              :class="{ 'rpaa-field-value--link': form.bugReportId }"
            >
              {{ form.bugReportLabel || form.bugReportId }}
            </text>
          </view>
          <view class="rpaa-field rpaa-field--summary">
            <view class="rpaa-field-label-row">
              <text class="rpaa-required">*</text>
              <text class="rpaa-field-label">{{
                $t('repair.repairTaskEquipment')
              }}</text>
            </view>
            <text class="rpaa-field-value">{{
              form.equipmentLabel || '—'
            }}</text>
          </view>
          <view class="rpaa-field rpaa-field--summary rpaa-field--block">
            <view class="rpaa-field-block-head">
              <text class="rpaa-field-label">{{
                $t('repair.repairTaskMaintDesc')
              }}</text>
              <repair-risk-control-entry
                :added="(riskList || []).length > 0"
                @click="onRiskControl"
              />
            </view>
            <text class="rpaa-field-value rpaa-field-value--multiline">{{
              form.maintDesc || '—'
            }}</text>
          </view>
        </view>

        <!-- 缁翠慨淇℃伅锛堝彧璇伙級 -->
        <view class="rpaa-section rpaa-section--gap">
          <view
            class="rpaa-section-head"
            hover-class="rpaa-section-head--hover"
            :hover-stay-time="100"
            @click="toggleRepairSection"
          >
            <view class="rpaa-section-title-wrap">
              <view class="rpaa-section-bar" />
              <text class="rpaa-section-title">{{
                $t('repair.repairTaskRepairSection')
              }}</text>
            </view>
            <u-icon
              :name="repairSectionExpanded ? 'arrow-up' : 'arrow-down'"
              size="32rpx"
              color="#000000"
            />
          </view>

          <view v-if="repairSectionExpanded" class="rpaa-section-body">
            <view class="rpaa-field">
              <text class="rpaa-field-label">{{
                $t('repair.repairTaskInOut')
              }}</text>
              <text class="rpaa-field-value">{{ form.inOutLabel || '—' }}</text>
            </view>
            <view class="rpaa-field">
              <text class="rpaa-field-label">{{
                $t('repair.repairTaskServiceDept')
              }}</text>
              <text class="rpaa-field-value">{{
                form.serviceDeptLabel || '—'
              }}</text>
            </view>
            <view class="rpaa-field">
              <text class="rpaa-field-label">{{
                $t('repair.repairTaskSpecialty')
              }}</text>
              <text class="rpaa-field-value">{{
                form.specialtyLabel || '—'
              }}</text>
            </view>
            <view class="rpaa-field">
              <text class="rpaa-field-label">{{
                $t('repair.repairPendingExecMaintLeader')
              }}</text>
              <text class="rpaa-field-value">{{
                form.maintLeaderLabel || '—'
              }}</text>
            </view>
            <view class="rpaa-field">
              <text class="rpaa-field-label">{{
                $t('repair.repairTaskMaintainer')
              }}</text>
              <text class="rpaa-field-value">{{
                form.maintainerLabel || '—'
              }}</text>
            </view>
            <view class="rpaa-field">
              <text class="rpaa-field-label">{{
                $t('repair.repairTaskSafetyLeader')
              }}</text>
              <text class="rpaa-field-value">{{
                form.safetyLeaderLabel || '—'
              }}</text>
            </view>
            <view class="rpaa-field">
              <text class="rpaa-field-label">{{
                $t('repair.repairTaskCooperateStaff')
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
                $t('repair.repairPendingExecDelayDesc')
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
                $t('repair.repairBatchActualStart')
              }}</text>
              <text class="rpaa-field-value">{{
                form.planStartTime || '—'
              }}</text>
            </view>
            <view class="rpaa-field">
              <text class="rpaa-field-label">{{
                $t('repair.repairBatchActualEnd')
              }}</text>
              <text class="rpaa-field-value">{{
                form.planEndTime || '—'
              }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 完工信息 -->
      <view class="rpaa-section rpaa-section--gap">
        <view
          class="rpaa-section-head"
          hover-class="rpaa-section-head--hover"
          :hover-stay-time="100"
          @click="toggleCompletionSection"
        >
          <view class="rpaa-section-title-wrap">
            <view class="rpaa-section-bar" />
            <text class="rpaa-section-title">{{
              $t('repair.repairPendingExecCompletionSection')
            }}</text>
          </view>
          <u-icon
            :name="completionSectionExpanded ? 'arrow-up' : 'arrow-down'"
            size="32rpx"
            color="#000000"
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
                :color="REPAIR_THEME.iconInverse"
              />
            </view>
          </view>

          <view v-if="(completionImages || []).length" class="rpaa-images">
            <image
              v-for="(img, imgIdx) in completionImages"
              :key="imgIdx"
              class="rpaa-image"
              :src="img"
              mode="aspectFill"
              @click="onPreviewCompletionImage(imgIdx)"
            />
          </view>

          <!-- 维修项目 -->
          <view v-if="(maintItems || []).length" class="rpaa-maint-block">
            <view class="rpaa-maint-block-head">
              <text class="rpaa-maint-block-title">{{
                $t('repair.repairPendingExecMaintItemSection')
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
                  $t('repair.repairTaskMaintItemName')
                }}</text>
                <text class="rpaa-maint-card-value">{{
                  item.itemName || '—'
                }}</text>
              </view>
              <view class="rpaa-maint-card-row">
                <text class="rpaa-maint-card-label">{{
                  $t('repair.repairTaskMaintItemQaStandard')
                }}</text>
                <text class="rpaa-maint-card-value">{{
                  item.qaStandard || '—'
                }}</text>
              </view>
              <view class="rpaa-maint-card-row">
                <text class="rpaa-maint-card-label">{{
                  $t('repair.repairTaskMaintItemWorkerCount')
                }}</text>
                <text class="rpaa-maint-card-value">{{
                  item.workerCount || '—'
                }}</text>
              </view>
              <view class="rpaa-maint-card-row">
                <text class="rpaa-maint-card-label">{{
                  $t('repair.repairTaskMaintItemWorkHour')
                }}</text>
                <text class="rpaa-maint-card-value">{{
                  formatWorkHour(item.workHour)
                }}</text>
              </view>
              <view
                v-for="mat in item.taskMaterialList || []"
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

          <!-- 工时填报 -->
          <view v-if="(manHourList || []).length" class="rpaa-manhour-block">
            <text class="rpaa-manhour-block-title">{{
              $t('repair.repairPendingExecManHourSection')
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

      <!-- 已有验收记录（对齐归档 eqtrepaircheckdetail） -->
      <view
        v-if="(checkRecordList || []).length"
        class="rpaa-section rpaa-section--gap"
      >
        <view class="rpaa-section-head rpaa-section-head--static">
          <view class="rpaa-section-title-wrap">
            <view class="rpaa-section-bar" />
            <text class="rpaa-section-title">{{
              $t('repair.repairCheckRecordSection')
            }}</text>
          </view>
        </view>
        <view class="rpaa-section-body rpaa-section-body--check">
          <repair-check-record-list :list="checkRecordList || []" />
        </view>
      </view>

      <!-- 待我处理：页内填写验收说明 / 图片 / 录音（对齐图2） -->
      <view
        v-if="showAcceptForm"
        class="rpaa-section rpaa-section--gap"
      >
        <view class="rpaa-section-head rpaa-section-head--static rpaa-section-head--accept">
          <view class="rpaa-section-title-wrap">
            <view class="rpaa-section-bar" />
            <text class="rpaa-section-title">{{
              $t('repair.repairPendingAcceptSection')
            }}</text>
          </view>
        </view>
        <view class="rpaa-section-body rpaa-section-body--accept">
          <view class="rpaa-accept-block">
            <textarea
              v-model="form.acceptDesc"
              class="rpaa-accept-textarea"
              :placeholder="$t('repair.repairPendingAcceptDescPh')"
              placeholder-class="rpaa-accept-textarea-ph"
              maxlength="200"
              :show-confirm-bar="false"
              :auto-height="false"
            />

            <view
              v-if="(form.acceptImages || []).length"
              class="rpaa-accept-images"
            >
              <view
                v-for="(img, imgIdx) in form.acceptImages"
                :key="imgIdx"
                class="rpaa-image-wrap"
              >
                <image
                  class="rpaa-image"
                  :src="resolvePendingExecImageUrl(img)"
                  mode="aspectFill"
                  @click="onPreviewAcceptImage(imgIdx)"
                />
                <view
                  class="rpaa-image-del"
                  @click.stop="onRemoveAcceptImage(imgIdx)"
                >
                  <u-icon
                    name="close"
                    size="20rpx"
                    :color="REPAIR_THEME.iconInverse"
                  />
                </view>
              </view>
            </view>

            <view v-if="form.audioPath" class="rpaa-audio" @click="onAcceptAudioTap">
              <view class="rpaa-audio-wave">
                <view
                  v-for="n in 5"
                  :key="n"
                  class="rpaa-audio-bar"
                  :style="{ height: audioBarHeights[n - 1] }"
                />
              </view>
              <text class="rpaa-audio-duration">{{
                form.audioDuration || ''
              }}</text>
              <view class="rpaa-audio-del" @click.stop="onDeleteAcceptAudio">
                <u-icon
                  name="trash"
                  size="28rpx"
                  :color="REPAIR_THEME.iconSub"
                />
              </view>
            </view>

            <view class="rpaa-accept-media-actions">
              <view
                v-if="
                  (form.acceptImages || []).length < PENDING_ACCEPT_MAX_IMAGE_COUNT
                "
                class="rpaa-accept-media-btn"
                hover-class="rpaa-accept-media-btn--hover"
                :hover-stay-time="100"
                @click="onChooseAcceptImage"
              >
                <image
                  class="rpaa-accept-media-btn-icon"
                  src="/static/image/hidden-danger-manage/camera.png"
                  mode="aspectFit"
                />
                <text class="rpaa-accept-media-btn-txt">{{
                  $t('repair.repairPendingExecUploadPhoto')
                }}</text>
              </view>
              <view
                class="rpaa-accept-media-btn"
                hover-class="rpaa-accept-media-btn--hover"
                :hover-stay-time="100"
                @click="onRecordAcceptVoice"
              >
                <image
                  class="rpaa-accept-media-btn-icon"
                  src="/static/image/hidden-danger-manage/voice.png"
                  mode="aspectFit"
                />
                <text class="rpaa-accept-media-btn-txt">{{
                  $t('common.voiceInputTitle')
                }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="rpaa-scroll-bottom" />
    </view>

    <repair-pending-accept-audit-popups />
  </scroll-view>
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';
import { computed, inject, unref } from 'vue';
import RepairRiskControlEntry from './repair-risk-control-entry.vue';
import RepairPendingAcceptAuditPopups from './repair-pending-accept-audit-popups.vue';
import RepairCheckRecordList from './repair-check-record-list.vue';
import { resolvePendingExecImageUrl } from '../utils/repair-pending-exec-attachment.js';
import { PENDING_ACCEPT_MAX_IMAGE_COUNT } from '../utils/repair-pending-accept-constants.js';

const acceptCtx = inject('pendingAcceptForm');

const {
  form,
  riskList,
  checkRecordList,
  audioBarHeights,
  isCompletionAudioPlaying,
  repairSectionExpanded,
  completionSectionExpanded,
  maintItems,
  manHourList,
  maintItemCountText,
  completionImages,
  completionAudioDuration,
  formatWorkHour,
  toggleRepairSection,
  toggleCompletionSection,
  getRepairerLabel,
  onRiskControl,
  onCompletionAudioTap,
  onPreviewCompletionImage,
  onChooseAcceptImage,
  onRecordAcceptVoice,
  onAcceptAudioTap,
  onDeleteAcceptAudio,
  onRemoveAcceptImage,
  onPreviewAcceptImage,
} = acceptCtx;

/**
 * 未验收完成时展示验收说明录入区（对齐图2）。
 * 已验收（YIYANSHOU）只读，改看验收记录列表。
 */
const showAcceptForm = computed(() => !unref(acceptCtx.isAcceptedReadonly));

const onOpenBugDetail = () => {
  if (!form.bugReportId) {
    return;
  }
  uni.navigateTo({
    url: `/pages/hidden-danger-manage/hidden-danger-information?id=${form.bugReportId}`,
  });
};
</script>

<style lang="scss" scoped>
.rpaa-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.rpaa-content {
  // padding: 24rpx 24rpx 0;
  box-sizing: border-box;
}

.rpaa-summary {
  background-color: $appLightBgColor;
  // border-radius: 16rpx;
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.rpaa-section {
  background-color: $appLightBgColor;
  // border-radius: 16rpx;
  overflow: hidden;
}

.rpaa-section--gap {
  margin-top: 24rpx;
}

.rpaa-section--hint {
  padding: 24rpx;
  box-sizing: border-box;
}

.rpaa-accept-hint {
  font-size: 26rpx;
  color: $textLighterColor;
  line-height: 40rpx;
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

.rpaa-field--hover {
  opacity: 0.92;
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

.rpaa-field-value--link {
  color: $mainColor;
}

.rpaa-field-value--empty {
  color: $textLighterColor;
}

.rpaa-risk-tag {
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
  background-color: rgba($uni-color-warning, 0.12);
  flex-shrink: 0;
}

.rpaa-risk-tag--hover {
  opacity: 0.9;
}

.rpaa-risk-tag-txt {
  font-size: 24rpx;
  color: $uni-color-warning;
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
  background: linear-gradient(
    90deg,
    rgba($mainColor, 0.08) 0%,
    rgba($mainColor, 0.04) 100%
  );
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

.rpaa-audio-del {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background-color: $uni-bg-color-mask;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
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
  width: 132rpx;
  height: 132rpx;
}

.rpaa-image {
  width: 132rpx;
  height: 132rpx;
  border-radius: 8rpx;
  background-color: $uni-bg-color-hover;
}

.rpaa-image-del {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background-color: $uni-bg-color-mask;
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
  background-color: $uni-bg-color-grey;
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

.rpaa-section-head--accept {
  border-bottom: 1rpx solid $borderLightColor;
}

.rpaa-section-body--accept {
  padding: 24rpx 24rpx 28rpx;
  box-sizing: border-box;
}

.rpaa-section-body--check {
  padding: 0 24rpx 24rpx;
  box-sizing: border-box;
}

.rpaa-accept-block {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.rpaa-accept-textarea {
  width: 100%;
  min-height: 132rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 42rpx;
  box-sizing: border-box;
}

.rpaa-accept-textarea-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.rpaa-accept-media-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.rpaa-accept-media-btn {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  height: 58rpx;
  padding: 0 20rpx;
  border-radius: 29rpx;
  background-color: #ddecff;
  flex-shrink: 0;
  box-sizing: border-box;
}

.rpaa-accept-media-btn + .rpaa-accept-media-btn {
  margin-left: 24rpx;
}

.rpaa-accept-media-btn--hover {
  opacity: 0.9;
}

.rpaa-accept-media-btn-icon {
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
}

.rpaa-accept-media-btn-txt {
  font-size: 28rpx;
  color: $mainColor;
  line-height: 40rpx;
}

.rpaa-accept-images {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16rpx;
}

.rpaa-scroll-bottom {
  height: 32rpx;
}

/* 设备与维修信息：右侧内容左对齐，与隐患详情/新增维修页一致 */
.rpaa-content--value-left {
  $rpaa-label-width: 216rpx;

  .rpaa-summary {
    // 摘要区统一去掉 border-top，分隔线只走设备行底部分割，避免真机出现双线
    .rpaa-field.rpaa-field--summary {
      border-top: none;
    }

    .rpaa-field.rpaa-field--summary:not(.rpaa-field--block) {
      position: relative;
      justify-content: flex-start;
      align-items: center;

      &::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 1rpx;
        background-color: $borderLightColor;
      }
    }

    .rpaa-field-label-row {
      width: $rpaa-label-width;
      max-width: $rpaa-label-width;
    }

    // 隐患单号等无 label-row 的摘要行，与设备行同宽左对齐
    .rpaa-field.rpaa-field--summary:not(.rpaa-field--block) > .rpaa-field-label {
      width: $rpaa-label-width;
      max-width: $rpaa-label-width;
    }

    .rpaa-field.rpaa-field--summary:not(.rpaa-field--block) .rpaa-field-value {
      text-align: left;
    }
  }

  .rpaa-section-body:not(.rpaa-section-body--completion):not(
      .rpaa-section-body--accept
    ):not(.rpaa-section-body--check) {
    .rpaa-field {
      position: relative;
      justify-content: flex-start;
      align-items: flex-start;
      border-top: none;
    }

    .rpaa-field:not(:last-child)::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 1rpx;
      background-color: $borderLightColor;
    }

    .rpaa-field-label {
      width: $rpaa-label-width;
      max-width: $rpaa-label-width;
    }

    .rpaa-field-value {
      text-align: left;
    }
  }
}

/* 维修项目：保持右侧文本右对齐 */
.rpaa-maint-block {
  .rpaa-maint-card-row {
    justify-content: space-between;
  }

  .rpaa-maint-card-value {
    text-align: right;
  }
}
</style>
