<template>
  <view class="form-panel">
    <view v-if="!isEditMode" class="form-row">
      <text class="form-label">{{ t('system.abnormalCreateReportType') }}</text>
      <view class="toggle-group">
        <view class="toggle-option" :class="{ active: form.reportMode === 'new' }" @tap="$emit('change-mode', 'new')">
          <text>{{ t('system.abnormalCreateNewHazard') }}</text>
        </view>
        <view class="toggle-option" :class="{ active: form.reportMode === 'existing' }"
          @tap="$emit('change-mode', 'existing')">
          <text>{{ t('system.abnormalCreateLinkHazard') }}</text>
        </view>
      </view>
    </view>

    <view v-if="isEditMode || form.reportMode === 'existing'" class="form-row selectable"
      @tap="$emit('open-selector', 'hazard')">
      <text class="form-label">{{ t('system.abnormalCreateHazardNo') }}</text>
      <view class="form-value-wrap">
        <text class="form-value path-value" :class="{ placeholder: !selectedHazard }">{{ hazardLabel }}</text>
        <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
      </view>
    </view>

    <view class="form-row selectable" @tap="$emit('open-selector', 'area')">
      <text class="form-label">{{ t('system.abnormalCreateArea') }}</text>
      <view class="form-value-wrap">
        <text class="form-value path-value" :class="{ placeholder: !areaNode }">{{ areaLabel }}</text>
        <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
      </view>
    </view>

    <view class="form-row" :class="{ selectable: !isExistingHazardMode, disabled: isExistingHazardMode }"
      @tap="$emit('equipment-tap')">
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

    <view v-if="form.causeStop" class="form-row selectable" @tap="$emit('open-selector', 'stopTime')">
      <text class="form-label">{{ t('system.abnormalCreateStopTime') }}</text>
      <view class="form-value-wrap">
        <text class="form-value path-value" :class="{ placeholder: !stopDurationRecord }">{{ stopTimeLabel }}</text>
        <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
      </view>
    </view>

    <view v-if="form.causeStop" class="form-row selectable" @tap="$emit('open-selector', 'stopReason')">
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
</template>

<script setup>
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

defineProps({
  form: { type: Object, required: true },
  isEditMode: { type: Boolean, default: false },
  isExistingHazardMode: { type: Boolean, default: false },
  areaNode: { type: Object, default: null },
  equipmentNode: { type: Object, default: null },
  selectedHazard: { type: Object, default: null },
  stopReason: { type: Object, default: null },
  stopDurationRecord: { type: Object, default: null },
  areaLabel: { type: String, default: '' },
  equipmentLabel: { type: String, default: '' },
  hazardLabel: { type: String, default: '' },
  stopReasonLabel: { type: String, default: '' },
  stopTimeLabel: { type: String, default: '' },
});

defineEmits(['change-mode', 'open-selector', 'equipment-tap']);
</script>

<style lang="scss" scoped>
@import "@/style/form-layout.scss";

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
