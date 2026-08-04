<template>
  <view class="abnormal-page">
    <custom-nav-bar :title="pageTitle" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="page-scroll">
      <view class="form-panel">
        <view v-if="!isEditMode" class="form-row">
          <text class="form-label">{{ t('system.abnormalCreateReportType') }}</text>
          <view class="toggle-group">
            <view class="toggle-option" :class="{ active: form.reportMode === 'new' }" @tap="changeMode('new')">
              <text>{{ t('system.abnormalCreateNewHazard') }}</text>
            </view>
            <view class="toggle-option" :class="{ active: form.reportMode === 'existing' }"
              @tap="changeMode('existing')">
              <text>{{ t('system.abnormalCreateLinkHazard') }}</text>
            </view>
          </view>
        </view>

        <view v-if="isEditMode || form.reportMode === 'existing'" class="form-row selectable"
          @tap="openSelector('hazard')">
          <text class="form-label">{{ t('system.abnormalCreateHazardNo') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !selectedHazard }">{{ hazardLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openSelector('area')">
          <text class="form-label">{{ t('system.abnormalCreateArea') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !areaNode }">{{ areaLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row" :class="{ selectable: !isExistingHazardMode, disabled: isExistingHazardMode }"
          @tap="handleEquipmentTap">
          <text class="form-label">{{ t('system.abnormalCreateEquipment') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !equipmentNode }">{{ equipmentLabel }}</text>
            <uni-icons v-if="!isExistingHazardMode" type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row">
          <text class="form-label">{{ t('system.abnormalCreateResult') }}</text>
          <view class="toggle-group">
            <view class="toggle-option" :class="{ active: form.sceneHandled }"
              @tap="form.sceneHandled = !form.sceneHandled">
              {{ t('system.abnormalCreateHandled') }}
            </view>
            <view class="toggle-option" :class="{ active: form.causeStop }" @tap="form.causeStop = !form.causeStop">
              {{ t('system.abnormalCreateStopped') }}
            </view>
          </view>
        </view>

        <view v-if="form.causeStop" class="form-row selectable" @tap="openSelector('stopTime')">
          <text class="form-label">{{ t('system.abnormalCreateStopTime') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !stopDurationRecord }">{{ stopTimeLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view v-if="form.causeStop" class="form-row selectable" @tap="openSelector('stopReason')">
          <text class="form-label">{{ t('system.abnormalCreateStopReason') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value" :class="{ placeholder: !stopReason }">{{ stopReasonLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="desc-section">
          <text class="desc-title">{{ t('system.abnormalCreateDesc') }}</text>
          <view class="desc-input-wrap">
            <textarea v-model="form.exceptionDesc" class="desc-textarea" maxlength="200" :placeholder="t('system.abnormalCreateDescPlaceholder')"
              placeholder-class="desc-placeholder" :cursor-spacing="120" :show-confirm-bar="false" />
            <text class="word-count">{{ t('system.abnormalCreateWordCount', { count: 200 - form.exceptionDesc.length }) }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="bottom-actions">
      <button class="action-btn cancel-btn" hover-class="btn-hover" @tap="handleCancel">{{ t('common.cancel') }}</button>
      <button class="action-btn confirm-btn" hover-class="confirm-hover" :class="{ disabled: submitting }"
        :loading="submitting" :disabled="submitting" @tap="handleSubmit">
        {{ t('common.confirm') }}
      </button>
    </view>

    <custom-selector-popup v-model:show="showHazardPicker" v-model:keyword="hazardKeyword" :title="t('system.abnormalCreateSelectHazard')" searchable
      :search-placeholder="t('system.abnormalCreateSearchHazard')" @search="loadHazards">
      <view v-if="hazardLoading" class="selector-empty">{{ t('common.loading') }}</view>
      <view v-else-if="!filteredHazards.length" class="selector-empty">{{ t('system.abnormalCreateNoHazard') }}</view>
      <view v-for="item in filteredHazards" :key="item.key" class="selector-row hazard-row"
        @tap="selectHazard(item.raw)">
        <view class="selector-row-main hazard-main">
          <text class="hazard-title">{{ item.title }}</text>
          <text class="hazard-code">{{ item.code }}</text>
          <text v-if="item.subtitle" class="hazard-subtitle">{{ item.subtitle }}</text>
          <text v-if="item.spec" class="hazard-spec">{{ item.spec }}</text>
        </view>
        <uni-icons type="circle" size="24" color="#98a2b3"></uni-icons>
      </view>
    </custom-selector-popup>

    <custom-selector-popup v-model:show="showEquipmentPicker" v-model:keyword="equipmentKeyword" :title="t('system.abnormalCreateSelectEquipment')"
      searchable :search-placeholder="t('system.abnormalCreateSearchEquipment')" @search="loadEquipments">
      <view v-if="equipmentLoading" class="selector-empty">{{ t('common.loading') }}</view>
      <view v-else-if="!filteredEquipments.length" class="selector-empty">{{ t('system.abnormalCreateNoEquipment') }}</view>
      <view v-for="item in filteredEquipments" :key="item.key" class="selector-row hazard-row"
        @tap="selectEquipment(item.raw)">
        <view class="selector-row-main hazard-main">
          <text class="hazard-title">{{ item.title }}</text>
          <text v-if="item.code" class="hazard-code">{{ item.code }}</text>
          <text v-if="item.subtitle" class="hazard-subtitle">{{ item.subtitle }}</text>
          <text v-if="item.spec" class="hazard-spec">{{ item.spec }}</text>
        </view>
        <uni-icons type="circle" size="24" color="#98a2b3"></uni-icons>
      </view>
    </custom-selector-popup>

    <custom-selector-popup v-model:show="showStopReasonPicker" v-model:keyword="stopReasonKeyword" :title="t('system.abnormalCreateSelectStopReason')"
      searchable :search-placeholder="t('system.abnormalCreateSearchStopReason')" @search="loadStopReasons">
      <view v-if="stopReasonLoading" class="selector-empty">{{ t('common.loading') }}</view>
      <view v-else-if="!filteredStopReasons.length" class="selector-empty">{{ t('system.abnormalCreateNoStopReason') }}</view>
      <view v-for="item in filteredStopReasons" :key="item.key" class="selector-row hazard-row"
        @tap="selectStopReason(item.raw)">
        <view class="selector-row-main hazard-main">
          <text class="hazard-title">{{ item.title }}</text>
          <text v-if="item.subtitle" class="hazard-subtitle">{{ item.subtitle }}</text>
        </view>
        <uni-icons type="circle" size="24" color="#98a2b3"></uni-icons>
      </view>
    </custom-selector-popup>
  </view>
  <custom-global-modal />
</template>

<script setup>
// Mose 开发
import { useI18n } from 'vue-i18n';
import { useAbnormalReportForm } from './composables/useAbnormalReportForm.js';
import { useAbnormalReportSelectors } from './composables/useAbnormalReportSelectors.js';

const { t } = useI18n();

const {
  form,
  areaNode,
  equipmentNode,
  selectedHazard,
  stopReason,
  stopDurationRecord,
  selectedPath,
  submitting,
  isEditMode,
  isExistingHazardMode,
  pageTitle,
  areaLabel,
  equipmentLabel,
  hazardLabel,
  stopReasonLabel,
  stopTimeLabel,
  changeMode,
  handleSubmit,
  handleCancel,
  initPage,
  onShowHandler,
  orgId,
  source,
  normalizeEquipmentFromHazard,
  formatHazardDate,
  formatHazardEquipmentTitle,
  formatHazardSpec,
} = useAbnormalReportForm();

const {
  showHazardPicker,
  hazardLoading,
  hazardKeyword,
  filteredHazards,
  loadHazards,
  selectHazard,
  showEquipmentPicker,
  equipmentLoading,
  equipmentKeyword,
  filteredEquipments,
  loadEquipments,
  selectEquipment,
  showStopReasonPicker,
  stopReasonLoading,
  stopReasonKeyword,
  filteredStopReasons,
  loadStopReasons,
  selectStopReason,
  openSelector,
  handleEquipmentTap,
} = useAbnormalReportSelectors({
  orgId,
  source,
  areaNode,
  equipmentNode,
  selectedHazard,
  stopReason,
  stopDurationRecord,
  selectedPath,
  isExistingHazardMode,
  normalizeEquipmentFromHazard,
  formatHazardDate,
  formatHazardEquipmentTitle,
  formatHazardSpec,
});

defineOptions({
  inheritAttrs: false,
});

onLoad(options => {
  initPage(options);
});

onShow(() => {
  onShowHandler();
});
</script>

<style lang="scss" scoped>
@import "@/style/form-layout.scss";
.abnormal-page {
  position: relative;
  min-height: 100vh;
  padding-bottom: calc(96px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #f5f5f5;
  color: #222222;
  font-family: "PingFang SC", sans-serif;
}

.page-scroll {
  height: calc(100vh - 96px - env(safe-area-inset-bottom));
}

.form-panel {
  margin-top: 12px;
  padding: 16px 12px 0;
  background: #ffffff;
  overflow: hidden;
}

.form-row {
  @include record-form-row;
}

.form-row.selectable:active {
  opacity: 0.78;
}

.form-label {
  @include record-form-label;
}

.form-value-wrap {
  @include record-form-value-wrap;
}

.form-value {
  @include record-form-value;
}

.form-value.placeholder {
  color: #b8b8b8;
}

.path-value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toggle-group {
  display: flex;
  justify-content: flex-end;
  flex: 1;
  gap: 16px;
  min-width: 0;
}

.toggle-option {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 0;
  min-width: 0;
  height: 32px;
  padding: 0 12px;
  border-radius: 31px;
  color: #333333;
  font-size: 15px;
  line-height: 32px;
  text-align: center;
  white-space: nowrap;
  background: #f5f5f5;
  box-sizing: border-box;
}

.toggle-option.active {
  background: rgba(23, 120, 253, 0.1);
  color: #1778fd;
}

.desc-section {
  padding: 15px 0 14px;
  border-bottom: 1px solid #f0f0f0;
  box-sizing: border-box;
}

.desc-title {
  display: block;
  color: #666666;
  font-size: 15px;
  line-height: 22px;
}

.desc-title::before {
  content: '*';
  color: #ff4d4f;
}

.desc-input-wrap {
  position: relative;
  margin-top: 12px;
  padding-bottom: 24px;
  box-sizing: border-box;
}

.desc-textarea {
  width: 100%;
  min-height: 120px;
  color: #333333;
  font-size: 15px;
  line-height: 22px;
  box-sizing: border-box;
}

:deep(.desc-placeholder) {
  color: #999999;
  font-size: 15px;
}

.word-count {
  position: absolute;
  right: 0;
  bottom: 0;
  color: #999999;
  font-size: 15px;
  line-height: 20px;
}

.bottom-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16px;
  padding: 24px 12px calc(12px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #f7f7f7;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  margin: 0;
  border-radius: 3px;
  font-size: 15px;
  line-height: 44px;
}

.action-btn::after {
  border: none;
}

.cancel-btn {
  border: 1px solid #dddddd;
  background: #ffffff;
  color: #333333;
}

.confirm-btn {
  background: #1778fd;
  color: #ffffff;
}

.confirm-btn.disabled {
  opacity: 0.72;
}

.btn-hover,
.confirm-hover {
  opacity: 0.86;
}

.selector-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 240rpx;
  color: #98a2b3;
  font-size: 28rpx;
}

.selector-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  min-height: 118rpx;
  padding: 20rpx 24rpx;
  border-bottom: 1rpx solid #eef1f5;
  background: #ffffff;
  box-sizing: border-box;
}

.selector-row:active {
  background: #f7f9fc;
}

.selector-row-main {
  flex: 1;
  min-width: 0;
}

.hazard-row {
  align-items: center;
  min-height: 146rpx;
}

.hazard-main {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.hazard-title {
  color: #202631;
  font-size: 30rpx;
  font-weight: 500;
  line-height: 40rpx;
  word-break: break-word;
}

.hazard-code {
  color: #1778fd;
  font-size: 25rpx;
  line-height: 34rpx;
  word-break: break-word;
}

.hazard-subtitle,
.hazard-spec {
  color: #667085;
  font-size: 24rpx;
  line-height: 34rpx;
  word-break: break-word;
}

@media screen and (max-width: 340px) {
  .form-label {
    flex-basis: 72px;
  }

  .toggle-group {
    gap: 12px;
  }

  .toggle-option {
    padding: 0 6px;
    font-size: 14px;
  }
}
</style>
