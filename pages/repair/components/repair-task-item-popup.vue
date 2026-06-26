<template>
  <u-popup
    :show="show"
    mode="bottom"
    round="24"
    :close-on-click-overlay="true"
    @close="onClose"
  >
    <view class="rtip">
      <view class="rtip-head">
        <text class="rtip-title">{{
          $t('repair.repairTaskMaintItemPopupTitle')
        }}</text>
        <view
          class="rtip-close"
          hover-class="rtip-close--hover"
          :hover-stay-time="100"
          @click="onClose"
        >
          <u-icon name="close" size="36rpx" :color="REPAIR_THEME.iconSub" />
        </view>
      </view>

      <scroll-view scroll-y class="rtip-scroll" :show-scrollbar="false">
        <view class="rtip-field rtip-field--name">
          <view class="rtip-label-row">
            <text class="rtip-required">*</text>
            <text class="rtip-label">{{
              $t('repair.repairTaskMaintItemName')
            }}</text>
          </view>
          <view class="rtip-name-right">
            <input
              v-model="draft.itemName"
              class="rtip-input"
              type="text"
              maxlength="100"
              :placeholder="$t('repair.repairTaskPleaseEnter')"
              placeholder-class="rtip-input-ph"
            />
            <view
              v-if="isEditMode"
              class="rtip-trash"
              hover-class="rtip-trash--hover"
              :hover-stay-time="100"
              @click="onDeleteItem"
            >
              <u-icon name="trash" size="40rpx" :color="REPAIR_THEME.iconDanger" />
            </view>
          </view>
        </view>

        <view class="rtip-field">
          <text class="rtip-label">{{
            $t('repair.repairTaskMaintItemQaStandard')
          }}</text>
          <input
            v-model="draft.qaStandard"
            class="rtip-input"
            type="text"
            maxlength="200"
            :placeholder="$t('repair.repairTaskPleaseEnter')"
            placeholder-class="rtip-input-ph"
          />
        </view>

        <view class="rtip-field">
          <text class="rtip-label">{{
            $t('repair.repairTaskMaintItemWorkerCount')
          }}</text>
          <input
            v-model="draft.workerCount"
            class="rtip-input"
            type="digit"
            maxlength="10"
            :placeholder="$t('repair.repairTaskPleaseEnter')"
            placeholder-class="rtip-input-ph"
          />
        </view>

        <view class="rtip-field">
          <text class="rtip-label">{{
            $t('repair.repairTaskMaintItemWorkHour')
          }}</text>
          <input
            v-model="draft.workHour"
            class="rtip-input"
            type="digit"
            maxlength="10"
            :placeholder="$t('repair.repairTaskPleaseEnter')"
            placeholder-class="rtip-input-ph"
          />
        </view>

        <!-- 物料：表头 + 动态行 + 添加行（与旧版 eqtrepair 项目物料表一致） -->
        <view class="rtip-material-block">
          <view class="rtip-material-table">
            <view class="rtip-material-thead">
              <text class="rtip-material-th rtip-material-th--left">{{
                $t('repair.repairTaskMaintItemMaterialCol')
              }}</text>
              <view class="rtip-material-vline" />
              <text class="rtip-material-th rtip-material-th--right">{{
                $t('repair.repairTaskMaintItemMaterialQty')
              }}</text>
            </view>

            <view
              v-for="(mat, matIdx) in draft.taskMaterialList"
              :key="mat.localKey"
              class="rtip-material-tr"
            >
              <view class="rtip-material-tr-left">
                <view
                  class="rtip-material-icon-btn rtip-material-icon-btn--minus"
                  hover-class="rtip-material-icon-btn--hover"
                  :hover-stay-time="100"
                  @click="onRemoveMaterial(matIdx)"
                >
                  <text class="rtip-material-icon-txt">−</text>
                </view>
                <view
                  class="rtip-material-select"
                  hover-class="rtip-material-select--hover"
                  :hover-stay-time="100"
                  @click="onSelectMaterial(matIdx)"
                >
                  <text
                    class="rtip-material-select-txt"
                    :class="{
                      'rtip-material-select-txt--filled': mat.materialName,
                    }"
                  >
                    {{
                      mat.materialName ||
                      $t('repair.repairTaskMaintItemSelectMaterial')
                    }}
                  </text>
                </view>
              </view>
              <view class="rtip-material-vline" />
              <view class="rtip-material-tr-right">
                <input
                  v-model="mat.realUsage"
                  class="rtip-material-qty-input"
                  type="digit"
                  maxlength="12"
                  placeholder-class="rtip-input-ph"
                />
              </view>
            </view>

            <view
              class="rtip-material-tr rtip-material-tr--add"
              hover-class="rtip-material-tr--hover"
              :hover-stay-time="100"
              @click="onAddMaterial"
            >
              <view class="rtip-material-tr-left">
                <view
                  class="rtip-material-icon-btn rtip-material-icon-btn--plus"
                >
                  <text class="rtip-material-icon-txt">+</text>
                </view>
                <text class="rtip-material-add-txt">{{
                  $t('repair.repairTaskMaintItemAddMaterial')
                }}</text>
              </view>
              <view class="rtip-material-vline" />
              <view class="rtip-material-tr-right" />
            </view>
          </view>
        </view>
      </scroll-view>

      <view class="rtip-foot">
        <view
          class="rtip-save-btn"
          hover-class="rtip-save-btn--hover"
          :hover-stay-time="100"
          @click="onSave"
        >
          <text class="rtip-save-btn-txt">{{
            $t('repair.repairTaskSave')
          }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';
import { reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user';

const MATERIAL_SELECTION_KEY = 'repairTaskMaterialSelection';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  /** 编辑时传入已有项目；新增传 null */
  editItem: {
    type: Object,
    default: null,
  },
  /** 父页 onShow 时递增，用于从选择物料页回传结果 */
  materialSelectTick: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(['close', 'save', 'delete']);

const { t: $t } = useI18n();
const userStore = userInfoStore();

const isEditMode = ref(false);

const draft = reactive({
  localKey: '',
  itemName: '',
  qaStandard: '',
  workerCount: '1',
  workHour: '',
  taskMaterialList: [],
});

function createMaterialRow() {
  return {
    localKey: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    materialId: '',
    materialCode: '',
    materialName: '',
    realUsage: '0',
  };
}

function createEmptyDraft() {
  return {
    localKey: `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    itemName: '',
    qaStandard: '',
    workerCount: '1',
    workHour: '',
    taskMaterialList: [],
  };
}

/** 深拷贝物料行，避免编辑时与列表共享引用 */
function cloneMaterials(list) {
  return (list || []).map(row => ({
    localKey: row.localKey || createMaterialRow().localKey,
    materialId: row.materialId || row.material?.id || '',
    materialCode: row.materialCode || row.material?.code || row.code || '',
    materialName: row.materialName || row.name || row.material?.name || '',
    realUsage:
      row.realUsage != null && row.realUsage !== ''
        ? String(row.realUsage)
        : row.quantity != null && row.quantity !== ''
          ? String(row.quantity)
          : '0',
  }));
}

function resetDraftFromProps() {
  const source = props.editItem;
  isEditMode.value = !!source;
  const empty = createEmptyDraft();
  if (!source) {
    Object.assign(draft, empty);
    return;
  }
  draft.localKey = source.localKey || empty.localKey;
  draft.itemName = source.itemName || '';
  draft.qaStandard = source.qaStandard || '';
  draft.workerCount =
    source.workerCount != null && source.workerCount !== ''
      ? String(source.workerCount)
      : '1';
  draft.workHour =
    source.workHour != null && source.workHour !== ''
      ? String(source.workHour)
      : '';
  draft.taskMaterialList = cloneMaterials(source.taskMaterialList);
}

function consumeMaterialSelection() {
  const selection = uni.getStorageSync(MATERIAL_SELECTION_KEY);
  if (!selection?.item) {
    return;
  }
  uni.removeStorageSync(MATERIAL_SELECTION_KEY);
  const idx = Number(selection.matIndex);
  if (
    !Number.isFinite(idx) ||
    idx < 0 ||
    idx >= draft.taskMaterialList.length
  ) {
    return;
  }
  const row = draft.taskMaterialList[idx];
  const item = selection.item;
  row.materialId = item.id || '';
  row.materialCode = item.code || '';
  row.materialName = selection.label || item.name || item.code || '';
}

watch(
  () => [props.show, props.editItem],
  () => {
    if (props.show) {
      resetDraftFromProps();
    }
  },
  { immediate: true }
);

watch(
  () => props.materialSelectTick,
  () => {
    if (props.show) {
      consumeMaterialSelection();
    }
  }
);

const onClose = () => {
  emit('close');
};

const onAddMaterial = () => {
  draft.taskMaterialList.push(createMaterialRow());
};

const onRemoveMaterial = index => {
  draft.taskMaterialList.splice(index, 1);
};

const onSelectMaterial = matIdx => {
  const info = userStore.userInfo || {};
  const orgId =
    info.currentOrgId ||
    info.orgId ||
    info.orgUnit?.id ||
    info.orgUnit?.orgId ||
    '';
  if (!orgId) {
    uni.showToast({ title: $t('repair.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  const row = draft.taskMaterialList[matIdx];
  const selectedId = row?.materialId || '';
  uni.navigateTo({
    url: `/pages/repair/select-material?orgId=${orgId}&matIndex=${matIdx}&selectedId=${selectedId}`,
    fail: () => {
      uni.showToast({
        title: $t('repair.repairTaskSelectMaterialOpenFail'),
        icon: 'none',
      });
    },
  });
};

const onDeleteItem = () => {
  emit('delete', { localKey: draft.localKey });
};

/** 保存前去掉未选物料且用量为空的行 */
function normalizeMaterials() {
  return draft.taskMaterialList
    .filter(
      row =>
        String(row.materialId || '').trim() ||
        String(row.materialName || '').trim() ||
        (String(row.realUsage || '').trim() &&
          String(row.realUsage).trim() !== '0')
    )
    .map(row => ({
      localKey: row.localKey,
      materialId: row.materialId || null,
      materialCode: String(row.materialCode || '').trim(),
      materialName: String(row.materialName || '').trim(),
      realUsage: String(row.realUsage ?? '0').trim() || '0',
      material: row.materialId
        ? {
            id: row.materialId,
            code: row.materialCode,
            name: row.materialName,
          }
        : undefined,
    }));
}

const onSave = () => {
  if (!String(draft.itemName || '').trim()) {
    uni.showToast({
      title: $t('repair.repairTaskMaintItemValidateName'),
      icon: 'none',
    });
    return;
  }
  emit('save', {
    localKey: draft.localKey,
    itemName: String(draft.itemName).trim(),
    qaStandard: String(draft.qaStandard || '').trim(),
    workerCount: draft.workerCount === '' ? '1' : String(draft.workerCount),
    workHour: String(draft.workHour || '').trim(),
    taskMaterialList: normalizeMaterials(),
  });
};
</script>

<style lang="scss" scoped>
.rtip {
  display: flex;
  flex-direction: column;
  max-height: 82vh;
  background-color: $appLightBgColor;
  border-radius: 24rpx 24rpx 0 0;
  box-sizing: border-box;
}

.rtip-head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 96rpx;
  padding: 0 88rpx;
  border-bottom: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.rtip-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.rtip-close {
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

.rtip-close--hover {
  opacity: 0.85;
}

.rtip-scroll {
  flex: 1;
  min-height: 0;
  max-height: calc(82vh - 96rpx - 120rpx - env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.rtip-field {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  min-height: 96rpx;
  padding: 20rpx 32rpx;
  border-bottom: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.rtip-field--name {
  align-items: center;
}

.rtip-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
}

.rtip-required {
  font-size: 28rpx;
  color: $errorColor;
  line-height: 40rpx;
  margin-right: 4rpx;
}

.rtip-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
  flex-shrink: 0;
}

.rtip-name-right {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.rtip-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
}

.rtip-input-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.rtip-trash {
  flex-shrink: 0;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rtip-trash--hover {
  opacity: 0.85;
}

.rtip-material-block {
  padding: 8rpx 32rpx 24rpx;
  box-sizing: border-box;
}

.rtip-material-table {
  border: 1rpx solid $borderLightColor;
  border-radius: 8rpx;
  overflow: hidden;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.rtip-material-thead,
.rtip-material-tr {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  min-height: 88rpx;
  box-sizing: border-box;
}

.rtip-material-thead {
  background-color: $uni-bg-color-grey;
  border-bottom: 1rpx solid $borderLightColor;
}

.rtip-material-tr {
  border-bottom: 1rpx solid $borderLightColor;
}

.rtip-material-tr:last-child {
  border-bottom: none;
}

.rtip-material-th,
.rtip-material-tr-left,
.rtip-material-tr-right {
  display: flex;
  flex-direction: row;
  align-items: center;
  box-sizing: border-box;
}

.rtip-material-th--left,
.rtip-material-tr-left {
  flex: 1;
  min-width: 0;
  padding: 0 16rpx;
}

.rtip-material-th--right,
.rtip-material-tr-right {
  width: 160rpx;
  flex-shrink: 0;
  justify-content: center;
  padding: 0 12rpx;
}

.rtip-material-th {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
  min-height: 88rpx;
}

.rtip-material-vline {
  width: 1rpx;
  flex-shrink: 0;
  align-self: stretch;
  background-color: $borderLightColor;
}

.rtip-material-icon-btn {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-right: 12rpx;
  box-sizing: border-box;
}

.rtip-material-icon-btn--minus {
  background-color: $errorColor;
}

.rtip-material-icon-btn--plus {
  background-color: $uni-color-success;
}

.rtip-material-icon-btn--hover {
  opacity: 0.88;
}

.rtip-material-icon-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: $appLightBgColor;
  line-height: 1;
}

.rtip-material-select {
  flex: 1;
  min-width: 0;
  min-height: 72rpx;
  display: flex;
  align-items: center;
}

.rtip-material-select--hover {
  opacity: 0.9;
}

.rtip-material-select-txt {
  font-size: 28rpx;
  color: $textLighterColor;
  line-height: 40rpx;
  word-break: break-all;
}

.rtip-material-select-txt--filled {
  color: $textColor;
}

.rtip-material-qty-input {
  width: 100%;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: center;
}

.rtip-material-add-txt {
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.rtip-material-tr--add {
  min-height: 88rpx;
}

.rtip-material-tr--hover {
  background-color: $uni-bg-color-grey;
}

.rtip-foot {
  padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.rtip-save-btn {
  height: 88rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: $mainColor;
  box-sizing: border-box;
}

.rtip-save-btn--hover {
  opacity: 0.92;
}

.rtip-save-btn-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: $appLightBgColor;
  line-height: 44rpx;
}
</style>
