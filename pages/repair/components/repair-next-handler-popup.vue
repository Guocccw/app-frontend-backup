<template>
  <u-popup
    :show="show"
    mode="bottom"
    round="16"
    :close-on-click-overlay="false"
    @close="onCancel"
  >
    <view class="rnhp">
      <view class="rnhp-head">
        <text class="rnhp-title">{{
          title || $t('repair.repairDispatchSelectMaintainer')
        }}</text>
        <view
          class="rnhp-close"
          hover-class="rnhp-close--hover"
          :hover-stay-time="100"
          @click="onCancel"
        >
          <u-icon name="close" size="36rpx" color="#999999" />
        </view>
      </view>

      <scroll-view scroll-y class="rnhp-body">
        <view
          v-for="(node, nodeIndex) in draftNodes"
          :key="node.id || nodeIndex"
          class="rnhp-node"
        >
          <view class="rnhp-node-head">
            <text class="rnhp-node-title"
              >【{{ node.name || '-' }}】{{
                $t('repair.repairDispatchNextOperator')
              }}</text
            >
            <view
              class="rnhp-node-add"
              hover-class="rnhp-node-add--hover"
              :hover-stay-time="100"
              @click="onAddUser(nodeIndex)"
            >
              <u-icon name="plus" size="28rpx" color="#FFA502" />
            </view>
          </view>

          <view v-if="!(node.candidates || []).length" class="rnhp-empty">
            <text class="rnhp-empty-txt">{{
              $t('repair.repairDispatchNoCandidate')
            }}</text>
          </view>

          <view
            v-for="user in node.candidates || []"
            :key="user.id"
            class="rnhp-user"
            hover-class="rnhp-user--hover"
            :hover-stay-time="100"
            @click="toggleUser(nodeIndex, user)"
          >
            <view class="rnhp-user-main">
              <text class="rnhp-user-name">{{
                user.personName || user.name || '--'
              }}</text>
              <text v-if="user.content" class="rnhp-user-sub">{{
                user.content
              }}</text>
            </view>
            <view
              class="rnhp-check"
              :class="{ 'rnhp-check--on': isSelected(nodeIndex, user.id) }"
            />
          </view>
        </view>

        <view v-if="needComment" class="rnhp-comment">
          <text class="rnhp-comment-label">{{
            $t('repair.repairDispatchComment')
          }}</text>
          <textarea
            v-model="comment"
            class="rnhp-comment-input"
            :placeholder="$t('repair.repairDispatchCommentPh')"
            placeholder-class="rnhp-comment-ph"
            maxlength="200"
            :show-confirm-bar="false"
          />
        </view>
      </scroll-view>

      <view class="rnhp-footer">
        <view
          class="rnhp-btn rnhp-btn--ghost"
          hover-class="rnhp-btn--active"
          :hover-stay-time="100"
          @click="onCancel"
        >
          <text class="rnhp-btn-txt rnhp-btn-txt--ghost">{{
            $t('common.cancel')
          }}</text>
        </view>
        <view
          class="rnhp-btn rnhp-btn--primary"
          hover-class="rnhp-btn--active"
          :hover-stay-time="100"
          @click="onConfirm"
        >
          <text class="rnhp-btn-txt">{{ $t('common.ok') }}</text>
        </view>
      </view>
    </view>

    <org-account-picker-popup
      :show="extraPickerShow"
      :title="$t('repair.repairDispatchSelectMaintainer')"
      multiple
      :default-user="extraPickerDefault"
      @close="extraPickerShow = false"
      @confirm="onExtraPickerConfirm"
    />
  </u-popup>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import OrgAccountPickerPopup from './org-account-picker-popup.vue';
import { buildHandlersFromSelectedNodes } from '../utils/repair-workflow.js';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  /** getProcessUser / nextNodeList 节点 */
  nodes: {
    type: Array,
    default: () => [],
  },
  needComment: {
    type: Boolean,
    default: false,
  },
  /** 仅意见模式：不强制选人 */
  commentOnly: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'confirm']);

const { t } = useI18n();

const draftNodes = ref([]);
const comment = ref('');
const extraPickerShow = ref(false);
const extraPickerNodeIndex = ref(-1);
const extraPickerDefault = ref([]);

function mapNodesToDraft(nodes) {
  return (Array.isArray(nodes) ? nodes : []).map(node => {
    const candidates = Array.isArray(node?.userList)
      ? node.userList.map(user => ({ ...user }))
      : [];
    return {
      id: node?.id,
      name: node?.name || '',
      type: node?.type || '',
      // 对齐归档 itemlist mounted：候选人展示，勾选结果单独维护（初始为空）
      candidates,
      userList: [],
    };
  });
}

function resetDraft() {
  draftNodes.value = mapNodesToDraft(props.nodes);
  comment.value = props.needComment ? '' : '';
  extraPickerShow.value = false;
  extraPickerNodeIndex.value = -1;
}

watch(
  () => props.show,
  visible => {
    if (visible) {
      resetDraft();
    }
  }
);

function isSelected(nodeIndex, userId) {
  const node = draftNodes.value[nodeIndex];
  if (!node || !userId) return false;
  return (node.userList || []).some(u => String(u.id) === String(userId));
}

function toggleUser(nodeIndex, user) {
  const node = draftNodes.value[nodeIndex];
  if (!node || !user?.id) return;
  const list = node.userList || [];
  const idx = list.findIndex(u => String(u.id) === String(user.id));
  if (idx >= 0) {
    list.splice(idx, 1);
  } else {
    list.push({ ...user });
  }
  node.userList = list;
}

function onAddUser(nodeIndex) {
  const node = draftNodes.value[nodeIndex];
  if (!node) return;
  extraPickerNodeIndex.value = nodeIndex;
  extraPickerDefault.value = [...(node.userList || [])];
  extraPickerShow.value = true;
}

function onExtraPickerConfirm(users) {
  const nodeIndex = extraPickerNodeIndex.value;
  const node = draftNodes.value[nodeIndex];
  extraPickerShow.value = false;
  if (!node) return;
  const selected = Array.isArray(users) ? users : users ? [users] : [];
  selected.forEach(user => {
    if (!user?.id) return;
    const hasCandidate = (node.candidates || []).some(
      u => String(u.id) === String(user.id)
    );
    if (!hasCandidate) {
      node.candidates = [...(node.candidates || []), { ...user }];
    }
    const hasSelected = (node.userList || []).some(
      u => String(u.id) === String(user.id)
    );
    if (!hasSelected) {
      node.userList = [...(node.userList || []), { ...user }];
    }
  });
}

function onCancel() {
  emit('close');
}

function onConfirm() {
  if (!props.commentOnly) {
    const missing = (draftNodes.value || []).some(
      node => !(node.userList || []).length
    );
    if (missing) {
      showNoticeModal({
        title: t('repair.repairDispatchHandlerRequired'),
        icon: 'none',
      });
      return;
    }
  }
  if (props.needComment && !String(comment.value || '').trim()) {
    showNoticeModal({
      title: t('repair.repairWorkflowCommentRequired'),
      icon: 'none',
    });
    return;
  }

  const handlers = props.commentOnly
    ? undefined
    : buildHandlersFromSelectedNodes(draftNodes.value);
  emit('confirm', {
    handlers,
    comment: props.needComment ? String(comment.value || '').trim() : null,
  });
}
</script>

<style lang="scss" scoped>
.rnhp {
  display: flex;
  flex-direction: column;
  max-height: 78vh;
  background: $appLightBgColor;
  box-sizing: border-box;
}

.rnhp-head {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx 16rpx;
}

.rnhp-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.rnhp-close {
  padding: 8rpx;
}

.rnhp-close--hover {
  opacity: 0.7;
}

.rnhp-body {
  flex: 1;
  min-height: 240rpx;
  max-height: 56vh;
  padding: 0 24rpx 24rpx;
  box-sizing: border-box;
}

.rnhp-node {
  margin-bottom: 24rpx;
  padding: 20rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.rnhp-node-head {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 12rpx;
}

.rnhp-node-title {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.rnhp-node-add {
  flex-shrink: 0;
  padding: 8rpx;
}

.rnhp-node-add--hover {
  opacity: 0.75;
}

.rnhp-empty {
  padding: 24rpx 0;
}

.rnhp-empty-txt {
  font-size: 26rpx;
  color: $textLighterColor;
  line-height: 36rpx;
}

.rnhp-user {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 8rpx;
  border-top: 1rpx solid $uni-bg-color-grey;
  box-sizing: border-box;
}

.rnhp-user--hover {
  opacity: 0.88;
}

.rnhp-user-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.rnhp-user-name {
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.rnhp-user-sub {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.rnhp-check {
  flex-shrink: 0;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  border: 2rpx solid #cccccc;
  box-sizing: border-box;
}

.rnhp-check--on {
  border-color: $mainColor;
  background: $mainColor;
  box-shadow: inset 0 0 0 6rpx #ffffff;
}

.rnhp-comment {
  margin-top: 8rpx;
  padding: 20rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.rnhp-comment-label {
  display: block;
  margin-bottom: 12rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.rnhp-comment-input {
  width: 100%;
  min-height: 160rpx;
  padding: 16rpx;
  border-radius: 12rpx;
  background: $uni-bg-color-grey;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  box-sizing: border-box;
}

.rnhp-comment-ph {
  color: $textLighterColor;
}

.rnhp-footer {
  flex-shrink: 0;
  display: flex;
  gap: 20rpx;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
}

.rnhp-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rnhp-btn--ghost {
  background: #ffffff;
  border: 2rpx solid $mainColor;
  box-sizing: border-box;
}

.rnhp-btn--primary {
  background: $mainColor;
}

.rnhp-btn--active {
  opacity: 0.88;
}

.rnhp-btn-txt {
  font-size: 30rpx;
  color: #ffffff;
  line-height: 42rpx;
}

.rnhp-btn-txt--ghost {
  color: $mainColor;
}
</style>
