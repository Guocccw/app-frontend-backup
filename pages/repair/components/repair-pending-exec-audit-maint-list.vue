<template>
  <view class="rpea-maint-section">
    <view class="rpea-maint-bar">
      <view class="rpea-maint-bar-left">
        <text class="rpea-maint-bar-title">{{
          $t('repair.repairPendingExecMaintItemSection')
        }}</text>
        <text class="rpea-maint-bar-count">{{ maintItemCountText }}</text>
      </view>
      <view
        class="rpea-maint-add-btn"
        hover-class="rpea-maint-add-btn--hover"
        :hover-stay-time="100"
        @click="onAddMaintItem"
      >
        <text class="rpea-maint-add-btn-txt">{{
          $t('repair.repairTaskSelectMaintItems')
        }}</text>
      </view>
    </view>

    <view v-if="maintItems.length" class="rpea-maint-list">
      <view
        v-for="(item, itemIdx) in maintItems"
        :key="item.localKey"
        class="rpea-maint-card"
      >
        <view class="rpea-maint-card-field">
          <view class="rpea-maint-card-label-row">
            <text class="rpea-required">*</text>
            <text class="rpea-maint-card-label">{{
              $t('repair.repairTaskMaintItemName')
            }}</text>
          </view>
          <view class="rpea-maint-card-input-row">
            <input
              v-model="item.itemName"
              class="rpea-maint-card-input"
              type="text"
              maxlength="100"
              :placeholder="$t('repair.repairTaskPleaseEnter')"
              placeholder-class="rpea-input-ph"
            />
            <view
              class="rpea-maint-card-trash"
              hover-class="rpea-maint-card-trash--hover"
              :hover-stay-time="100"
              @click="onRemoveMaintItem(itemIdx)"
            >
              <u-icon
                name="trash"
                size="40rpx"
                :color="REPAIR_THEME.iconDanger"
              />
            </view>
          </view>
        </view>
        <view class="rpea-maint-card-field">
          <text class="rpea-maint-card-label">{{
            $t('repair.repairTaskMaintItemQaStandard')
          }}</text>
          <input
            v-model="item.qaStandard"
            class="rpea-maint-card-input"
            type="text"
            maxlength="200"
            :placeholder="$t('repair.repairTaskPleaseEnter')"
            placeholder-class="rpea-input-ph"
          />
        </view>
        <view class="rpea-maint-card-field">
          <text class="rpea-maint-card-label">{{
            $t('repair.repairTaskMaintItemWorkerCount')
          }}</text>
          <input
            v-model="item.workerCount"
            class="rpea-maint-card-input"
            type="digit"
            maxlength="10"
            :placeholder="$t('repair.repairTaskPleaseEnter')"
            placeholder-class="rpea-input-ph"
          />
        </view>
        <view class="rpea-maint-card-field">
          <text class="rpea-maint-card-label">{{
            $t('repair.repairTaskMaintItemWorkHour')
          }}</text>
          <input
            v-model="item.workHour"
            class="rpea-maint-card-input"
            type="digit"
            maxlength="10"
            :placeholder="$t('repair.repairTaskPleaseEnter')"
            placeholder-class="rpea-input-ph"
          />
        </view>
        <view
          v-for="(mat, matIdx) in item.taskMaterialList"
          :key="mat.localKey"
          class="rpea-material-row"
        >
          <view
            class="rpea-material-del"
            hover-class="rpea-material-del--hover"
            :hover-stay-time="100"
            @click="onRemoveMaterial(itemIdx, matIdx)"
          >
            <u-icon
              name="close-circle"
              size="36rpx"
              :color="REPAIR_THEME.iconDanger"
            />
          </view>
          <view
            class="rpea-material-name"
            hover-class="rpea-material-name--hover"
            :hover-stay-time="100"
            @click="onSelectMaterial(itemIdx, matIdx)"
          >
            <text class="rpea-material-label">{{
              $t('repair.repairTaskMaintItemMaterialCol')
            }}</text>
            <text
              class="rpea-material-name-txt"
              :class="{ 'rpea-material-name-txt--filled': mat.materialName }"
            >
              {{ mat.materialName || $t('repair.repairTaskMaintItemSelectMaterial') }}
            </text>
          </view>
          <input
            v-model="mat.realUsage"
            class="rpea-material-qty"
            type="digit"
            maxlength="12"
            :placeholder="$t('repair.repairTaskPleaseEnter')"
            placeholder-class="rpea-input-ph"
          />
        </view>
        <text
          class="rpea-add-material"
          hover-class="rpea-add-material--hover"
          :hover-stay-time="100"
          @click="onAddMaterial(itemIdx)"
        >
          + {{ $t('repair.repairTaskMaintItemAddMaterial') }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';
import { usePendingExecFormInject } from '../composables/use-pending-exec-form-inject.js';

const {
  maintItems,
  maintItemCountText,
  onAddMaintItem,
  onRemoveMaintItem,
  onAddMaterial,
  onRemoveMaterial,
  onSelectMaterial,
} = usePendingExecFormInject();
</script>

<style lang="scss" scoped>
@import '../utils/repair-pending-exec-audit-shared.scss';
</style>
