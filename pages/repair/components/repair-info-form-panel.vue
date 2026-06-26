<template>
  <scroll-view class="ar-scroll" scroll-y :show-scrollbar="false">
    <view class="ar-content">
      <!-- 隐患信息 -->
      <view class="ar-section">
        <view class="ar-section-head" hover-class="ar-section-head--hover" :hover-stay-time="100"
          @click="toggleHazardSection">
          <view class="ar-section-title-wrap">
            <view class="ar-section-bar" />
            <text class="ar-section-title">{{
              $t('repair.repairTaskHazardSection')
            }}</text>
          </view>
          <u-icon :name="hazardSectionExpanded ? 'arrow-up' : 'arrow-down'" size="28rpx" :color="REPAIR_THEME.iconMuted" />
        </view>

        <view v-if="hazardSectionExpanded" class="ar-section-body">
          <view class="ar-field ar-field--select" hover-class="ar-field--hover" :hover-stay-time="100"
            @click="onSelectBugReport">
            <text class="ar-field-label">{{
              $t('repair.repairTaskBugNo')
            }}</text>
            <view class="ar-field-right">
              <text class="ar-field-placeholder" :class="{
                'ar-field-value--filled': form.bugReportLabel,
                'ar-field-value--link': form.bugReportLabel,
              }">
                {{
                  form.bugReportLabel || $t('repair.repairTaskPleaseSelect')
                }}
              </text>
              <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
            </view>
          </view>

          <view class="ar-field ar-field--equipment">
            <view class="ar-field-label-row">
              <text class="ar-required">*</text>
              <text class="ar-field-label">{{
                $t('repair.repairTaskEquipment')
              }}</text>
            </view>
            <view class="ar-field-value-wrap">
              <view class="ar-field-select" hover-class="ar-field--hover" :hover-stay-time="100"
                @click="onSelectEquipment">
                <text class="ar-field-placeholder" :class="{ 'ar-field-value--filled': form.equipmentLabel }">
                  {{
                    form.equipmentLabel ||
                    $t('repair.repairTaskEquipmentPlaceholder')
                  }}
                </text>
              </view>
              <view class="ar-scan-btn" hover-class="ar-scan-btn--hover" :hover-stay-time="100"
                @click.stop="onScanEquipment">
                <image class="ar-scan-icon" src="/static/image/hidden-danger-manage/scan-code.png" mode="aspectFit" />
              </view>
            </view>
          </view>

          <view class="ar-field ar-field--block">
            <view class="ar-field-block-head">
              <view class="ar-field-label-row">
                <text class="ar-required">*</text>
                <text class="ar-field-label">{{
                  $t('repair.repairTaskMaintDesc')
                }}</text>
              </view>
              <repair-risk-control-entry @click="onRiskControl" />
            </view>
            <textarea v-model="form.maintDesc" class="ar-textarea" :placeholder="$t('repair.repairTaskMaintDescPh')"
              placeholder-class="ar-textarea-ph" maxlength="200" :show-confirm-bar="false" :auto-height="false" />
          </view>
        </view>
      </view>

      <!-- 缁翠慨淇℃伅 -->
      <view class="ar-section ar-section--gap">
        <view class="ar-section-head" hover-class="ar-section-head--hover" :hover-stay-time="100"
          @click="toggleRepairSection">
          <view class="ar-section-title-wrap">
            <view class="ar-section-bar" />
            <text class="ar-section-title">{{
              $t('repair.repairTaskRepairSection')
            }}</text>
          </view>
          <u-icon :name="repairSectionExpanded ? 'arrow-up' : 'arrow-down'" size="28rpx" :color="REPAIR_THEME.iconMuted" />
        </view>

        <view v-if="repairSectionExpanded" class="ar-section-body">
          <view class="ar-field ar-field--select" hover-class="ar-field--hover" :hover-stay-time="100"
            @click="openInOutPicker">
            <view class="ar-field-label-row">
              <text class="ar-required">*</text>
              <text class="ar-field-label">{{
                $t('repair.repairTaskInOut')
              }}</text>
            </view>
            <view class="ar-field-right">
              <text class="ar-field-placeholder" :class="{ 'ar-field-value--filled': form.inOutLabel }">
                {{ form.inOutLabel || $t('repair.repairTaskPleaseSelect') }}
              </text>
              <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
            </view>
          </view>

          <view class="ar-field ar-field--select" hover-class="ar-field--hover" :hover-stay-time="100"
            @click="onSelectDepartment">
            <text class="ar-field-label">{{
              $t('repair.repairTaskServiceDept')
            }}</text>
            <view class="ar-field-right">
              <text class="ar-field-placeholder" :class="{ 'ar-field-value--filled': form.serviceDeptLabel }">
                {{
                  form.serviceDeptLabel || $t('repair.repairTaskPleaseSelect')
                }}
              </text>
              <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
            </view>
          </view>

          <view class="ar-field ar-field--select" hover-class="ar-field--hover" :hover-stay-time="100"
            @click="openSpecialtyPicker">
            <text class="ar-field-label">{{
              $t('repair.repairTaskSpecialty')
            }}</text>
            <view class="ar-field-right">
              <text class="ar-field-placeholder" :class="{ 'ar-field-value--filled': form.specialtyLabel }">
                {{
                  form.specialtyLabel || $t('repair.repairTaskPleaseSelect')
                }}
              </text>
              <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
            </view>
          </view>

          <view class="ar-field ar-field--select" hover-class="ar-field--hover" :hover-stay-time="100"
            @click="onSelectMaintainer">
            <view class="ar-field-label-row">
              <text class="ar-required">*</text>
              <text class="ar-field-label">{{
                $t('repair.repairTaskMaintainer')
              }}</text>
            </view>
            <view class="ar-field-right">
              <text class="ar-field-placeholder" :class="{ 'ar-field-value--filled': form.maintainerLabel }">
                {{
                  form.maintainerLabel || $t('repair.repairTaskPleaseSelect')
                }}
              </text>
              <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
            </view>
          </view>

          <view class="ar-field ar-field--select" hover-class="ar-field--hover" :hover-stay-time="100"
            @click="onSelectSafetyLeader">
            <text class="ar-field-label">{{
              $t('repair.repairTaskSafetyLeader')
            }}</text>
            <view class="ar-field-right">
              <text class="ar-field-placeholder" :class="{ 'ar-field-value--filled': form.safetyLeaderLabel }">
                {{
                  form.safetyLeaderLabel ||
                  $t('repair.repairTaskPleaseSelect')
                }}
              </text>
              <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
            </view>
          </view>

          <view class="ar-field">
            <text class="ar-field-label">{{
              $t('repair.repairTaskCooperateStaff')
            }}</text>
            <input v-model="form.cooperateStaff" class="ar-input" type="text" maxlength="20"
              :placeholder="$t('repair.repairTaskCooperateStaffPh')" placeholder-class="ar-input-ph" />
          </view>

          <view class="ar-field ar-field--select" hover-class="ar-field--hover" :hover-stay-time="100"
            @click="openDatetimePicker('planStartTime')">
            <text class="ar-field-label">{{
              $t('repair.repairTaskPlanStart')
            }}</text>
            <view class="ar-field-right">
              <text class="ar-field-placeholder" :class="{ 'ar-field-value--filled': form.planStartTime }">
                {{
                  form.planStartTime || $t('repair.repairTaskPleaseSelect')
                }}
              </text>
              <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
            </view>
          </view>

          <view class="ar-field ar-field--select" hover-class="ar-field--hover" :hover-stay-time="100"
            @click="openDatetimePicker('planEndTime')">
            <text class="ar-field-label">{{
              $t('repair.repairTaskPlanEnd')
            }}</text>
            <view class="ar-field-right">
              <text class="ar-field-placeholder" :class="{ 'ar-field-value--filled': form.planEndTime }">
                {{ form.planEndTime || $t('repair.repairTaskPleaseSelect') }}
              </text>
              <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
            </view>
          </view>
        </view>
      </view>

      <!-- 淇濆吇椤圭洰鍒楄〃 -->
      <view class="ar-maint-section">
        <view class="ar-maint-bar">
          <view class="ar-maint-bar-left">
            <text class="ar-maint-bar-title">{{
              $t('repair.repairTaskMaintItemList')
            }}</text>
            <text class="ar-maint-bar-count">{{ maintItemCountText }}</text>
          </view>
          <view class="ar-maint-add-btn" hover-class="ar-maint-add-btn--hover" :hover-stay-time="100"
            @click="onAddMaintItems">
            <text class="ar-maint-add-btn-txt">{{
              $t('repair.repairTaskSelectMaintItems')
            }}</text>
          </view>
        </view>

        <view v-if="maintItems.length" class="ar-maint-list">
          <view v-for="item in maintItems" :key="item.localKey" class="ar-maint-item" hover-class="ar-maint-item--hover"
            :hover-stay-time="100" @click="onEditMaintItem(item)">
            <view class="ar-maint-item-main">
              <text class="ar-maint-item-name">{{ item.itemName }}</text>
              <text v-if="item.qaStandard" class="ar-maint-item-sub">{{
                item.qaStandard
              }}</text>
              <text class="ar-maint-item-meta">
                {{ $t('repair.repairTaskMaintItemWorkerCount') }}
                {{ item.workerCount || '1' }} ·
                {{ $t('repair.repairTaskMaintItemWorkHour') }}
                {{ item.workHour || '—' }}
                <template v-if="item.taskMaterialList && item.taskMaterialList.length">
                  · {{ item.taskMaterialList.length
                  }}{{ $t('repair.repairTaskMaintItemMaterialUnit') }}
                </template>
              </text>
            </view>
            <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
          </view>
        </view>
      </view>

      <view class="ar-scroll-bottom" />
    </view>
  </scroll-view>

  <u-datetime-picker :show="datetimePickerShow" v-model="datetimePickerValue" mode="datetime"
    @confirm="onDatetimeConfirm" @cancel="datetimePickerShow = false" @close="datetimePickerShow = false" />

  <u-picker :show="inOutPickerShow" :columns="inOutPickerColumns" key-name="label" @confirm="onInOutConfirm"
    @cancel="inOutPickerShow = false" @close="inOutPickerShow = false" />

  <u-picker :show="specialtyPickerShow" :columns="specialtyPickerColumns" key-name="label" @confirm="onSpecialtyConfirm"
    @cancel="specialtyPickerShow = false" @close="specialtyPickerShow = false" />

  <repair-task-item-popup :show="maintItemPopupShow" :edit-item="editingMaintItem"
    :material-select-tick="materialSelectTick" @close="onCloseMaintItemPopup" @save="onSaveMaintItem"
    @delete="onDeleteMaintItem" />

  <org-account-picker-popup :show="safetyLeaderPickerShow" :default-user="safetyLeaderDefaultUser"
    @close="safetyLeaderPickerShow = false" @confirm="onSafetyLeaderConfirm" />

  <org-account-picker-popup :show="maintainerPickerShow" :title="$t('repair.repairTaskMaintainer')" multiple
    :default-user="maintainerDefaultUsers" @close="maintainerPickerShow = false" @confirm="onMaintainerConfirm" />

  <service-dept-picker-popup :show="serviceDeptPickerShow" :mode="serviceDeptPickerMode"
    :selected-id="form.serviceDeptId" @close="serviceDeptPickerShow = false" @confirm="onServiceDeptConfirm" />
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';
import { inject } from 'vue';
import RepairTaskItemPopup from './repair-task-item-popup.vue';
import OrgAccountPickerPopup from './org-account-picker-popup.vue';
import ServiceDeptPickerPopup from './service-dept-picker-popup.vue';
import RepairRiskControlEntry from './repair-risk-control-entry.vue';

const {
  form,
  hazardSectionExpanded,
  repairSectionExpanded,
  maintItems,
  maintItemPopupShow,
  editingMaintItem,
  materialSelectTick,
  maintItemCountText,
  datetimePickerShow,
  datetimePickerValue,
  inOutPickerShow,
  specialtyPickerShow,
  safetyLeaderPickerShow,
  maintainerPickerShow,
  serviceDeptPickerShow,
  serviceDeptPickerMode,
  inOutPickerColumns,
  specialtyPickerColumns,
  safetyLeaderDefaultUser,
  maintainerDefaultUsers,
  toggleHazardSection,
  toggleRepairSection,
  onSelectBugReport,
  onSelectEquipment,
  onScanEquipment,
  onRiskControl,
  openInOutPicker,
  onInOutConfirm,
  onSelectDepartment,
  onServiceDeptConfirm,
  openSpecialtyPicker,
  onSpecialtyConfirm,
  onSelectMaintainer,
  onMaintainerConfirm,
  onSelectSafetyLeader,
  onSafetyLeaderConfirm,
  openDatetimePicker,
  onDatetimeConfirm,
  onAddMaintItems,
  onEditMaintItem,
  onCloseMaintItemPopup,
  onSaveMaintItem,
  onDeleteMaintItem,
} = inject('repairInfoForm');
</script>

<style lang="scss" scoped>
.ar-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.ar-content {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
}

.ar-section {
  background-color: $appLightBgColor;
  border-radius: 16rpx;
  overflow: hidden;
}

.ar-section--gap {
  margin-top: 24rpx;
}

.ar-section-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  box-sizing: border-box;
}

.ar-section-head--hover {
  opacity: 0.92;
}

.ar-section-title-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.ar-section-bar {
  width: 6rpx;
  height: 28rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  flex-shrink: 0;
}

.ar-section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.ar-section-body {
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.ar-field {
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

.ar-field--hover {
  opacity: 0.92;
}

.ar-field--equipment {
  align-items: center;
}

.ar-field--select {
  min-height: 96rpx;
}

.ar-field--block {
  flex-direction: column;
  align-items: stretch;
  gap: 16rpx;
  padding-bottom: 28rpx;
}

.ar-field-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
}

.ar-required {
  font-size: 28rpx;
  color: $errorColor;
  line-height: 40rpx;
  margin-right: 4rpx;
}

.ar-field-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
  flex-shrink: 0;
}

.ar-field-right {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}

.ar-field-value-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 16rpx;
}

.ar-field-select {
  flex: 1;
  min-width: 0;
  display: flex;
  justify-content: flex-end;
}

.ar-field-placeholder {
  font-size: 28rpx;
  color: $textLighterColor;
  line-height: 40rpx;
  text-align: right;
}

.ar-field-value--filled {
  color: $textColor;
}

.ar-field-value--link {
  color: $mainColor;
}

.ar-scan-btn {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ar-scan-btn--hover {
  opacity: 0.85;
}

.ar-scan-icon {
  width: 40rpx;
  height: 40rpx;
}

.ar-field-block-head {
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.ar-risk-tag {
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
  background-color: rgba($uni-color-warning, 0.12);
  flex-shrink: 0;
}

.ar-risk-tag--hover {
  opacity: 0.9;
}

.ar-risk-tag-txt {
  font-size: 24rpx;
  color: $uni-color-warning;
  line-height: 34rpx;
}

.ar-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 44rpx;
  box-sizing: border-box;
}

.ar-textarea-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.ar-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
}

.ar-input-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.ar-maint-section {
  margin-top: 24rpx;
  background-color: $appLightBgColor;
  border-radius: 16rpx;
  overflow: hidden;
}

.ar-maint-bar {
  padding: 28rpx 24rpx;
  background-color: $uni-bg-color-grey;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  box-sizing: border-box;
}

.ar-maint-bar-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 12rpx;
}

.ar-maint-bar-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.ar-maint-bar-count {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.ar-maint-add-btn {
  flex-shrink: 0;
  padding: 12rpx 20rpx;
  border-radius: 8rpx;
  background-color: $mainColor;
}

.ar-maint-add-btn--hover {
  opacity: 0.92;
}

.ar-maint-add-btn-txt {
  font-size: 24rpx;
  color: $appLightBgColor;
  line-height: 34rpx;
  white-space: nowrap;
}

.ar-maint-list {
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}

.ar-maint-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  min-height: 96rpx;
  padding: 20rpx 0;
  border-top: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.ar-maint-item--hover {
  opacity: 0.92;
}

.ar-maint-item-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.ar-maint-item-name {
  font-size: 28rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 40rpx;
}

.ar-maint-item-sub,
.ar-maint-item-meta {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.ar-scroll-bottom {
  height: 32rpx;
}

.ar-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
  background-color: $appLightBgColor;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.ar-footer-btn {
  height: 88rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: $mainColor;
  box-sizing: border-box;
}

.ar-footer-btn--active {
  opacity: 0.92;
}

.ar-footer-btn-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: $appLightBgColor;
  line-height: 44rpx;
}
</style>
