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
        <text class="rtip-title">{{ $t('device.repairTaskMaintItemPopupTitle') }}</text>
        <view class="rtip-close" hover-class="rtip-close--hover" :hover-stay-time="100" @click="onClose">
          <u-icon name="close" size="36rpx" color="#999999" />
        </view>
      </view>

      <scroll-view scroll-y class="rtip-scroll" :show-scrollbar="false">
        <view class="rtip-field rtip-field--name">
          <view class="rtip-label-row">
            <text class="rtip-required">*</text>
            <text class="rtip-label">{{ $t('device.repairTaskMaintItemName') }}</text>
          </view>
          <view class="rtip-name-right">
            <input
              v-model="draft.itemName"
              class="rtip-input"
              type="text"
              maxlength="100"
              :placeholder="$t('device.repairTaskPleaseEnter')"
              placeholder-class="rtip-input-ph"
            />
            <view
              v-if="isEditMode"
              class="rtip-trash"
              hover-class="rtip-trash--hover"
              :hover-stay-time="100"
              @click="onDeleteItem"
            >
              <u-icon name="trash" size="40rpx" color="#e5483f" />
            </view>
          </view>
        </view>

        <view class="rtip-field">
          <text class="rtip-label">{{ $t('device.repairTaskMaintItemQaStandard') }}</text>
          <input
            v-model="draft.qaStandard"
            class="rtip-input"
            type="text"
            maxlength="200"
            :placeholder="$t('device.repairTaskPleaseEnter')"
            placeholder-class="rtip-input-ph"
          />
        </view>

        <view class="rtip-field">
          <text class="rtip-label">{{ $t('device.repairTaskMaintItemWorkerCount') }}</text>
          <input
            v-model="draft.workerCount"
            class="rtip-input"
            type="digit"
            maxlength="10"
            :placeholder="$t('device.repairTaskPleaseEnter')"
            placeholder-class="rtip-input-ph"
          />
        </view>

        <view class="rtip-field">
          <text class="rtip-label">{{ $t('device.repairTaskMaintItemWorkHour') }}</text>
          <input
            v-model="draft.workHour"
            class="rtip-input"
            type="digit"
            maxlength="10"
            :placeholder="$t('device.repairTaskPleaseEnter')"
            placeholder-class="rtip-input-ph"
          />
        </view>

        <view class="rtip-material-head">
          <text
            class="rtip-add-material"
            hover-class="rtip-add-material--hover"
            :hover-stay-time="100"
            @click="onAddMaterial"
          >
            {{ $t('device.repairTaskMaintItemAddMaterial') }}
          </text>
        </view>

        <view v-for="(mat, matIdx) in draft.taskMaterialList" :key="mat.localKey" class="rtip-material-row">
          <view
            class="rtip-material-del"
            hover-class="rtip-material-del--hover"
            :hover-stay-time="100"
            @click="onRemoveMaterial(matIdx)"
          >
            <u-icon name="close-circle" size="36rpx" color="#cccccc" />
          </view>
          <input
            v-model="mat.materialName"
            class="rtip-material-input"
            type="text"
            maxlength="100"
            :placeholder="$t('device.repairTaskPleaseEnter')"
            placeholder-class="rtip-input-ph"
          />
          <input
            v-model="mat.realUsage"
            class="rtip-material-qty"
            type="text"
            maxlength="30"
            :placeholder="$t('device.repairTaskPleaseEnter')"
            placeholder-class="rtip-input-ph"
          />
        </view>
      </scroll-view>

      <view class="rtip-foot">
        <view class="rtip-save-btn" hover-class="rtip-save-btn--hover" :hover-stay-time="100" @click="onSave">
          <text class="rtip-save-btn-txt">{{ $t('device.repairTaskSave') }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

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
});

const emit = defineEmits(['close', 'save', 'delete']);

const { t: $t } = useI18n();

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
    materialName: '',
    realUsage: '',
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
    materialName: row.materialName || row.name || '',
    realUsage: row.realUsage != null && row.realUsage !== '' ? String(row.realUsage) : '',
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
  draft.workerCount = source.workerCount != null && source.workerCount !== '' ? String(source.workerCount) : '1';
  draft.workHour = source.workHour != null && source.workHour !== '' ? String(source.workHour) : '';
  draft.taskMaterialList = cloneMaterials(source.taskMaterialList);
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

const onClose = () => {
  emit('close');
};

const onAddMaterial = () => {
  draft.taskMaterialList.push(createMaterialRow());
};

const onRemoveMaterial = (index) => {
  draft.taskMaterialList.splice(index, 1);
};

const onDeleteItem = () => {
  emit('delete', { localKey: draft.localKey });
};

/** 保存前去掉名称与用量均为空的物料行 */
function normalizeMaterials() {
  return draft.taskMaterialList
    .filter(row => String(row.materialName || '').trim() || String(row.realUsage || '').trim())
    .map(row => ({
      localKey: row.localKey,
      materialName: String(row.materialName || '').trim(),
      realUsage: String(row.realUsage || '').trim(),
    }));
}

const onSave = () => {
  if (!String(draft.itemName || '').trim()) {
    uni.showToast({ title: $t('device.repairTaskMaintItemValidateName'), icon: 'none' });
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
  background-color: #ffffff;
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

.rtip-material-head {
  padding: 24rpx 32rpx 8rpx;
  box-sizing: border-box;
}

.rtip-add-material {
  font-size: 28rpx;
  color: $mainColor;
  line-height: 40rpx;
}

.rtip-add-material--hover {
  opacity: 0.9;
}

.rtip-material-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 32rpx;
  box-sizing: border-box;
}

.rtip-material-del {
  flex-shrink: 0;
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rtip-material-del--hover {
  opacity: 0.85;
}

.rtip-material-input {
  flex: 1;
  min-width: 0;
  height: 72rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  color: $textColor;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.rtip-material-qty {
  width: 180rpx;
  flex-shrink: 0;
  height: 72rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  color: $textColor;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  box-sizing: border-box;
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
  color: #ffffff;
  line-height: 44rpx;
}
</style>
