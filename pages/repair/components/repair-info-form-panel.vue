<template>
  <scroll-view class="ar-scroll" scroll-y :show-scrollbar="false">
    <view class="ar-content ar-content--value-left">
      <!-- 隐患信息 -->
      <view class="ar-section">
        <view
          class="ar-section-head"
          hover-class="ar-section-head--hover"
          :hover-stay-time="100"
          @click="toggleHazardSection"
        >
          <view class="ar-section-title-wrap">
            <view class="ar-section-bar" />
            <text class="ar-section-title">{{
              $t('repair.repairTaskHazardSection')
            }}</text>
          </view>
          <u-icon
            :name="hazardSectionExpanded ? 'arrow-up' : 'arrow-down'"
            size="32rpx"
            color="#000000"
          />
        </view>

        <view v-if="hazardSectionExpanded" class="ar-section-body">
          <!-- 未关联隐患单号时不展示该字段；已落库单不可重新选择，有 id 时可查看详情 -->
          <view
            v-if="form.bugReportLabel"
            class="ar-field"
            :class="{ 'ar-field--select': canOpenBugDetail }"
            :hover-class="canOpenBugDetail ? 'ar-field--hover' : ''"
            :hover-stay-time="100"
            @click="onSelectBugReport"
          >
            <text class="ar-field-label">{{
              $t('repair.repairTaskBugNo')
            }}</text>
            <view class="ar-field-right">
              <text
                class="ar-field-placeholder ar-field-value--filled"
                :class="{ 'ar-field-value--link': canOpenBugDetail }"
              >
                {{ form.bugReportLabel }}
              </text>
              <u-icon
                v-if="canOpenBugDetail"
                name="arrow-right"
                size="28rpx"
                :color="REPAIR_THEME.iconMuted"
              />
            </view>
          </view>

          <view
            v-if="form.relatedPlanLabel"
            class="ar-field ar-field--select"
            hover-class="ar-field--hover"
            :hover-stay-time="100"
            @click="onRelatedPlan"
          >
            <text class="ar-field-label">{{
              $t('repair.repairTaskRelatedPlan')
            }}</text>
            <view class="ar-field-right">
              <text
                class="ar-field-placeholder ar-field-value--filled ar-field-value--link"
              >
                {{ form.relatedPlanLabel }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="REPAIR_THEME.iconMuted"
              />
            </view>
          </view>

          <view class="ar-field ar-field--equipment">
            <view class="ar-field-label-row">
              <text class="ar-required">*</text>
              <text class="ar-field-label">{{
                $t('repair.repairTaskEquipment')
              }}</text>
            </view>
            <!-- 待派工详情：设备只读，不可改选/扫码 -->
            <view v-if="isEquipmentReadonly" class="ar-field-value-wrap">
              <text
                class="ar-field-placeholder"
                :class="{ 'ar-field-value--filled': form.equipmentLabel }"
              >
                {{
                  form.equipmentLabel ||
                  $t('repair.repairTaskEquipmentPlaceholder')
                }}
              </text>
            </view>
            <view v-else class="ar-field-value-wrap">
              <view
                class="ar-field-select"
                hover-class="ar-field--hover"
                :hover-stay-time="100"
                @click="onSelectEquipment"
              >
                <text
                  class="ar-field-placeholder"
                  :class="{ 'ar-field-value--filled': form.equipmentLabel }"
                >
                  {{
                    form.equipmentLabel ||
                    $t('repair.repairTaskEquipmentPlaceholder')
                  }}
                </text>
              </view>
              <view
                class="ar-scan-btn"
                hover-class="ar-scan-btn--hover"
                :hover-stay-time="100"
                @click.stop="onScanEquipment"
              >
                <view class="ar-scan-corners" />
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
              <repair-risk-control-entry
                :added="riskList.length > 0"
                @click="onRiskControl"
              />
            </view>
            <textarea
              v-model="form.maintDesc"
              class="ar-textarea"
              :placeholder="$t('common.maxLength200')"
              placeholder-class="ar-textarea-ph"
              maxlength="200"
              :show-confirm-bar="false"
              :auto-height="false"
            />
          </view>
        </view>
      </view>

      <!-- 维修信息 -->
      <view class="ar-section ar-section--gap">
        <view
          class="ar-section-head"
          hover-class="ar-section-head--hover"
          :hover-stay-time="100"
          @click="toggleRepairSection"
        >
          <view class="ar-section-title-wrap">
            <view class="ar-section-bar" />
            <text class="ar-section-title">{{
              $t('repair.repairTaskRepairSection')
            }}</text>
          </view>
          <u-icon
            :name="repairSectionExpanded ? 'arrow-up' : 'arrow-down'"
            size="32rpx"
            color="#000000"
          />
        </view>

        <view v-if="repairSectionExpanded" class="ar-section-body">
          <view
            class="ar-field ar-field--select"
            hover-class="ar-field--hover"
            :hover-stay-time="100"
            @click="openInOutPicker"
          >
            <text class="ar-field-label">{{
              $t('repair.repairTaskInOut')
            }}</text>
            <view class="ar-field-right">
              <text
                class="ar-field-placeholder"
                :class="{ 'ar-field-value--filled': form.inOutLabel }"
              >
                {{ form.inOutLabel || $t('common.pleaseSelect') }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="REPAIR_THEME.iconMuted"
              />
            </view>
          </view>

          <view
            class="ar-field ar-field--select"
            hover-class="ar-field--hover"
            :hover-stay-time="100"
            @click="onSelectDepartment"
          >
            <view class="ar-field-label-row">
              <text
                v-if="isRepairExternalEntrust(form.inOutValue)"
                class="ar-required"
                >*</text
              >
              <text class="ar-field-label">{{
                $t('repair.repairTaskServiceDept')
              }}</text>
            </view>
            <view class="ar-field-right">
              <text
                class="ar-field-placeholder"
                :class="{ 'ar-field-value--filled': form.serviceDeptLabel }"
              >
                {{ form.serviceDeptLabel || $t('common.pleaseSelect') }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="REPAIR_THEME.iconMuted"
              />
            </view>
          </view>

          <view
            class="ar-field ar-field--select"
            hover-class="ar-field--hover"
            :hover-stay-time="100"
            @click="openSpecialtyPicker"
          >
            <text class="ar-field-label">{{
              $t('repair.repairTaskSpecialty')
            }}</text>
            <view class="ar-field-right">
              <text
                class="ar-field-placeholder"
                :class="{ 'ar-field-value--filled': form.specialtyLabel }"
              >
                {{ form.specialtyLabel || $t('common.pleaseSelect') }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="REPAIR_THEME.iconMuted"
              />
            </view>
          </view>

          <view
            class="ar-field ar-field--select"
            hover-class="ar-field--hover"
            :hover-stay-time="100"
            @click="onSelectMaintainer"
          >
            <view class="ar-field-label-row">
              <text v-if="form.inOutValue === 'NEIBU'" class="ar-required"
                >*</text
              >
              <text class="ar-field-label">{{
                $t('repair.repairTaskMaintainer')
              }}</text>
            </view>
            <view class="ar-field-right">
              <text
                class="ar-field-placeholder"
                :class="{ 'ar-field-value--filled': form.maintainerLabel }"
              >
                {{ form.maintainerLabel || $t('common.pleaseSelect') }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="REPAIR_THEME.iconMuted"
              />
            </view>
          </view>

          <view
            class="ar-field ar-field--select"
            hover-class="ar-field--hover"
            :hover-stay-time="100"
            @click="onSelectSafetyLeader"
          >
            <text class="ar-field-label">{{
              $t('repair.repairTaskSafetyLeader')
            }}</text>
            <view class="ar-field-right">
              <text
                class="ar-field-placeholder"
                :class="{ 'ar-field-value--filled': form.safetyLeaderLabel }"
              >
                {{ form.safetyLeaderLabel || $t('common.pleaseSelect') }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="REPAIR_THEME.iconMuted"
              />
            </view>
          </view>

          <view class="ar-field">
            <text class="ar-field-label">{{
              $t('repair.repairTaskCooperateStaff')
            }}</text>
            <input
              v-model="form.cooperateStaff"
              class="ar-input"
              type="text"
              maxlength="20"
              :placeholder="$t('repair.repairTaskCooperateStaffPh')"
              placeholder-class="ar-input-ph"
            />
          </view>

          <view
            class="ar-field ar-field--select"
            hover-class="ar-field--hover"
            :hover-stay-time="100"
            @click="openDatetimePicker('planStartTime')"
          >
            <text class="ar-field-label">{{
              $t('repair.repairTaskPlanStart')
            }}</text>
            <view class="ar-field-right">
              <text
                class="ar-field-placeholder"
                :class="{ 'ar-field-value--filled': form.planStartTime }"
              >
                {{ form.planStartTime || $t('common.pleaseSelect') }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="REPAIR_THEME.iconMuted"
              />
            </view>
          </view>

          <view
            class="ar-field ar-field--select"
            hover-class="ar-field--hover"
            :hover-stay-time="100"
            @click="openDatetimePicker('planEndTime')"
          >
            <text class="ar-field-label">{{
              $t('repair.repairTaskPlanEnd')
            }}</text>
            <view class="ar-field-right">
              <text
                class="ar-field-placeholder"
                :class="{ 'ar-field-value--filled': form.planEndTime }"
              >
                {{ form.planEndTime || $t('common.pleaseSelect') }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="REPAIR_THEME.iconMuted"
              />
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
          <view
            class="ar-maint-add-btn"
            hover-class="ar-maint-add-btn--hover"
            :hover-stay-time="100"
            @click="onAddMaintItems"
          >
            <text class="ar-maint-add-btn-txt">{{
              $t('repair.repairTaskSelectMaintItems')
            }}</text>
          </view>
        </view>

        <view v-if="maintItems.length" class="ar-maint-list">
          <view
            v-for="item in maintItems"
            :key="item.localKey"
            class="ar-maint-item"
            hover-class="ar-maint-item--hover"
            :hover-stay-time="100"
            @click="onEditMaintItem(item)"
          >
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
                <template
                  v-if="item.taskMaterialList && item.taskMaterialList.length"
                >
                  · {{ item.taskMaterialList.length
                  }}{{ $t('repair.repairTaskMaintItemMaterialUnit') }}
                </template>
              </text>
            </view>
            <u-icon
              name="arrow-right"
              size="28rpx"
              :color="REPAIR_THEME.iconMuted"
            />
          </view>
        </view>
      </view>

      <view class="ar-scroll-bottom" />
    </view>
  </scroll-view>

  <app-date-time-picker
    v-model:show="datetimePickerShow"
    v-model="datetimePickerValue"
    mode="datetime"
    value-type="timestamp"
    @confirm="onDatetimeConfirm"
  />

  <repair-inout-picker-popup
    :show="inOutPickerShow"
    @close="inOutPickerShow = false"
    @select="onInOutConfirm"
  />

  <u-picker
    :show="specialtyPickerShow"
    :columns="specialtyPickerColumns"
    key-name="label"
    @confirm="onSpecialtyConfirm"
    @cancel="specialtyPickerShow = false"
    @close="specialtyPickerShow = false"
  />

  <repair-task-item-popup
    :show="maintItemPopupShow"
    :edit-item="editingMaintItem"
    :material-select-tick="materialSelectTick"
    @close="onCloseMaintItemPopup"
    @save="onSaveMaintItem"
    @delete="onDeleteMaintItem"
  />

  <org-account-picker-popup
    :show="safetyLeaderPickerShow"
    :default-user="safetyLeaderDefaultUser"
    @close="safetyLeaderPickerShow = false"
    @confirm="onSafetyLeaderConfirm"
  />

  <org-account-picker-popup
    :show="maintainerPickerShow"
    :title="$t('repair.repairTaskMaintainer')"
    multiple
    :default-user="maintainerDefaultUsers"
    :dep-uuid="maintainerFilterDepUuid"
    :dep-id="maintainerFilterDepId"
    @close="maintainerPickerShow = false"
    @confirm="onMaintainerConfirm"
  />

  <service-dept-picker-popup
    :show="serviceDeptPickerShow"
    :mode="serviceDeptPickerMode"
    :selected-id="form.serviceDeptId"
    @close="serviceDeptPickerShow = false"
    @confirm="onServiceDeptConfirm"
  />
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';
import { inject } from 'vue';
import { AppDateTimePicker } from '@/components/common/date-picker';
import RepairTaskItemPopup from './repair-task-item-popup.vue';
import RepairInoutPickerPopup from './repair-inout-picker-popup.vue';
import OrgAccountPickerPopup from './org-account-picker-popup.vue';
import ServiceDeptPickerPopup from './service-dept-picker-popup.vue';
import RepairRiskControlEntry from './repair-risk-control-entry.vue';
import { isRepairExternalEntrust } from '../utils/repair-info-constants.js';

const {
  form,
  riskList,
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
  maintainerFilterDepUuid,
  maintainerFilterDepId,
  specialtyPickerColumns,
  safetyLeaderDefaultUser,
  maintainerDefaultUsers,
  isEquipmentReadonly,
  canOpenBugDetail,
  toggleHazardSection,
  toggleRepairSection,
  onSelectBugReport,
  onRelatedPlan,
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
@import '../utils/repair-add-shared.scss';
</style>
