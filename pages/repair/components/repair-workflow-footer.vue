<template>
  <view v-if="visible" class="rwf-footer" :class="footerLayoutClass">
    <view
      v-for="(btn, btnIdx) in workflowButtons"
      :key="btn.id || btn.operateVal || btnIdx"
      class="rwf-footer-cell"
      :class="{
        'rwf-footer-cell--dual': isDualFooterButton,
        'rwf-footer-cell--multi': isMultiFooterButton,
      }"
    >
      <view
        class="rwf-footer-btn"
        :class="[
          isPrimaryWorkflowButton(btn)
            ? 'rwf-footer-btn--primary'
            : 'rwf-footer-btn--ghost',
          { 'rwf-footer-btn--full': isSingleFooterButton },
        ]"
        hover-class="rwf-footer-btn--active"
        :hover-stay-time="100"
        @click="handleWorkflowButtonTap(btn)"
      >
        <text
          class="rwf-footer-btn-txt"
          :class="{ 'rwf-footer-btn-txt--ghost': !isPrimaryWorkflowButton(btn) }"
        >
          {{ getWorkflowButtonLabel(btn) }}
        </text>
      </view>
    </view>
    <u-popup
      :show="rejectPopupShow"
      mode="center"
      round="16"
      :close-on-click-overlay="false"
      @close="onCloseRejectPopup"
    >
      <view class="rwf-reject-popup">
        <text class="rwf-reject-title">{{ rejectPopupTitle }}</text>
        <textarea
          v-model="rejectComment"
          class="rwf-reject-input"
          :placeholder="rejectPopupPlaceholder"
          placeholder-class="rwf-reject-ph"
          maxlength="500"
          :show-confirm-bar="false"
        />
        <view class="rwf-reject-actions">
          <view
            class="rwf-reject-btn rwf-reject-btn--ghost"
            hover-class="rwf-reject-btn--active"
            :hover-stay-time="100"
            @click="onCloseRejectPopup"
          >
            <text class="rwf-reject-btn-txt rwf-reject-btn-txt--ghost">{{
              $t('common.cancel')
            }}</text>
          </view>
          <view
            class="rwf-reject-btn rwf-reject-btn--primary"
            hover-class="rwf-reject-btn--active"
            :hover-stay-time="100"
            @click="onConfirmReject"
          >
            <text class="rwf-reject-btn-txt">{{
              $t('common.ok')
            }}</text>
          </view>
        </view>
      </view>
    </u-popup>

    <org-account-picker-popup
      :show="transferPickerShow"
      :title="transferPickerTitle"
      :default-user="transferDefaultUser"
      @close="transferPickerShow = false"
      @confirm="onTransferConfirm"
    />
  </view>
</template>

<script setup>

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import OrgAccountPickerPopup from './org-account-picker-popup.vue';
import {
  isPrimaryWorkflowButton,
  isRejectWorkflowButton,
  isTransferWorkflowButton,
  resolveWorkflowButtonLabel,
} from '../utils/repair-workflow.js';

const props = defineProps({
  workflowButtons: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits([
  'workflow-click',
  'reject-confirm',
  'transfer-confirm',
]);

const { t } = useI18n();

const rejectPopupShow = ref(false);
const rejectComment = ref('');
const pendingRejectButton = ref(null);
const transferPickerShow = ref(false);
const pendingTransferButton = ref(null);
const transferDefaultUser = ref([]);

const transferPickerTitle = computed(() => {
  const btnName = String(pendingTransferButton.value?.operateName || '').trim();
  if (btnName) {
    return btnName;
  }
  return t('repair.repairPendingExecTransferMaintainer');
});

const visible = computed(
  () => props.workflowButtons && props.workflowButtons.length > 0
);

/** 底栏按钮总数 */
const footerButtonCount = computed(() => props.workflowButtons?.length || 0);

/** 底栏布局：1 个全宽放大；2 个各半宽放大；3+ 并排紧凑 */
const isSingleFooterButton = computed(() => footerButtonCount.value === 1);
const isDualFooterButton = computed(() => footerButtonCount.value === 2);
const isMultiFooterButton = computed(() => footerButtonCount.value > 2);

const footerLayoutClass = computed(() => {
  const count = footerButtonCount.value;
  if (count === 1) {
    return 'rwf-footer--single';
  }
  if (count === 2) {
    return 'rwf-footer--dual';
  }
  return 'rwf-footer--multi';
});

const rejectPopupTitle = computed(
  () =>
    (pendingRejectButton.value &&
      getWorkflowButtonLabel(pendingRejectButton.value)) ||
    t('repair.repairPendingExecSubmitAudit')
);

const getWorkflowButtonLabel = btn => resolveWorkflowButtonLabel(btn, t);

const rejectPopupPlaceholder = computed(() =>
  t('repair.repairWorkflowCommentRequired')
);

/** 由页面在点击退回/撤回类按钮时调用 */
const openRejectPopup = button => {
  pendingRejectButton.value = button;
  rejectComment.value = '';
  rejectPopupShow.value = true;
};

/** 由页面在点击工作流转交时调用 */
const openTransferPicker = button => {
  pendingTransferButton.value = button;
  transferDefaultUser.value = [];
  transferPickerShow.value = true;
};

const onCloseRejectPopup = () => {
  rejectPopupShow.value = false;
  pendingRejectButton.value = null;
};

const onConfirmReject = () => {
  const comment = rejectComment.value.trim();
  if (!comment) {
    showNoticeModal({
      title: t('repair.repairWorkflowCommentRequired'),
      icon: 'none',
    });
    return;
  }
  emit('reject-confirm', {
    button: pendingRejectButton.value,
    comment,
  });
  onCloseRejectPopup();
};

const onTransferConfirm = users => {
  transferPickerShow.value = false;
  const user = users && users[0];
  if (!pendingTransferButton.value || !user?.id) {
    pendingTransferButton.value = null;
    return;
  }
  emit('transfer-confirm', {
    button: pendingTransferButton.value,
    user,
  });
  pendingTransferButton.value = null;
};

/** 页面 onWorkflowButtonClick 可先判断类型再调此方法 */
const handleWorkflowButtonTap = button => {
  if (!button) {
    return;
  }
  if (isRejectWorkflowButton(button)) {
    openRejectPopup(button);
    return;
  }
  if (isTransferWorkflowButton(button)) {
    openTransferPicker(button);
    return;
  }
  emit('workflow-click', button);
};

defineExpose({
  handleWorkflowButtonTap,
  openRejectPopup,
  openTransferPicker,
});
</script>

<style lang="scss" scoped>
.rwf-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 24rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
  background-color: $appLightBgColor;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.rwf-footer--single {
  display: block;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);

  .rwf-footer-cell {
    width: 100%;
  }

  .rwf-footer-btn {
    width: 100%;
    max-width: 100%;
    height: 88rpx;
    border-radius: 8rpx;
  }

  .rwf-footer-btn-txt {
    font-size: 32rpx;
    line-height: 44rpx;
  }
}

.rwf-footer-btn--full {
  flex: none;
  width: 100%;
  max-width: 100%;
}

.rwf-footer-cell {
  box-sizing: border-box;
}

/* 双按钮：各占 50%（含内边距），中间自然留出 24rpx 间隔 */
.rwf-footer-cell--dual {
  width: 50%;
  flex-grow: 0;
  flex-shrink: 0;
  min-width: 0;
  padding-left: 12rpx;
  padding-right: 12rpx;
  box-sizing: border-box;
}

.rwf-footer-cell--dual:first-child {
  padding-left: 0;
}

.rwf-footer-cell--dual:last-child {
  padding-right: 0;
}

.rwf-footer-cell--multi {
  flex: 1;
  min-width: 0;
  padding-left: 8rpx;
  padding-right: 8rpx;
}

.rwf-footer-cell--multi:first-child {
  padding-left: 0;
}

.rwf-footer-cell--multi:last-child {
  padding-right: 0;
}

.rwf-footer--dual {
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);

  .rwf-footer-btn {
    width: 100%;
    height: 88rpx;
    border-radius: 8rpx;
    box-sizing: border-box;
  }

  .rwf-footer-btn--ghost {
    border-color: #dddddd;
  }

  .rwf-footer-btn-txt {
    font-size: 32rpx;
    line-height: 44rpx;
  }

  .rwf-footer-btn-txt--ghost {
    color: $textColor;
    font-weight: 400;
  }
}

.rwf-footer--multi {
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;

  .rwf-footer-btn {
    width: 100%;
    height: 80rpx;
    border-radius: 8rpx;
  }

  .rwf-footer-btn-txt {
    font-size: 28rpx;
    line-height: 40rpx;
  }
}

.rwf-footer-btn {
  width: 100%;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.rwf-footer-btn--primary {
  background-color: $mainColor;
}

.rwf-footer-btn--ghost {
  background-color: $appLightBgColor;
  border: 2rpx solid #dddddd;
}

.rwf-footer-btn--active {
  opacity: 0.88;
}

.rwf-footer-btn-txt {
  font-size: 30rpx;
  font-weight: 600;
  color: $appLightBgColor;
  line-height: 42rpx;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
  padding: 0 8rpx;
  box-sizing: border-box;
}

.rwf-footer-btn-txt--ghost {
  color: $textColor;
  font-weight: 400;
}

.rwf-reject-popup {
  width: 600rpx;
  padding: 40rpx 32rpx 32rpx;
  box-sizing: border-box;
}

.rwf-reject-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
  margin-bottom: 24rpx;
}

.rwf-reject-input {
  width: 100%;
  min-height: 200rpx;
  padding: 20rpx;
  font-size: 28rpx;
  color: $textColor;
  background-color: $uni-bg-color-grey;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.rwf-reject-ph {
  color: $textLighterColor;
}

.rwf-reject-actions {
  display: flex;
  flex-direction: row;
  gap: 24rpx;
  margin-top: 32rpx;
}

.rwf-reject-btn {
  flex: 1;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
}

.rwf-reject-btn--primary {
  background-color: $mainColor;
}

.rwf-reject-btn--ghost {
  border: 2rpx solid $borderLightColor;
}

.rwf-reject-btn--active {
  opacity: 0.88;
}

.rwf-reject-btn-txt {
  font-size: 28rpx;
  font-weight: 600;
  color: $appLightBgColor;
}

.rwf-reject-btn-txt--ghost {
  color: $textColor;
}
</style>
