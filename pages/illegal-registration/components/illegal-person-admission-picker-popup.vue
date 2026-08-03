<template>
  <u-popup
    :show="show"
    mode="bottom"
    round="24"
    :close-on-click-overlay="true"
    @close="onClose"
  >
    <view class="ipp">
      <view class="ipp-head">
        <text class="ipp-head-title">{{
          $t('ehs.illegalAddDefaulterTitle')
        }}</text>
        <view class="ipp-close" @click="onClose">
          <u-icon name="close" size="36rpx" color="#667085" />
        </view>
      </view>

      <view class="ipp-search">
        <u-icon name="search" size="32rpx" color="#98a2b3" />
        <input
          v-model="keyword"
          class="ipp-search-input"
          type="text"
          :placeholder="$t('ehs.illegalAddDefaulterSearchPh')"
          confirm-type="search"
          @confirm="reload"
        />
      </view>

      <scroll-view class="ipp-body" scroll-y :show-scrollbar="false">
        <view v-if="isLoading" class="ipp-empty">{{ $t('common.loading') }}</view>
        <view v-else-if="!list.length" class="ipp-empty">{{
          $t('ehs.illegalAddDefaulterEmpty')
        }}</view>
        <view
          v-for="item in list"
          :key="item.id"
          class="ipp-cell"
          hover-class="ipp-cell--hover"
          :hover-stay-time="100"
          @click="toggle(item)"
        >
          <text class="ipp-cell-name">{{ item.personName || item.name }}</text>
          <u-icon
            :name="isChecked(item) ? 'checkmark-circle-fill' : 'checkmark-circle'"
            size="40rpx"
            :color="isChecked(item) ? '#006fff' : '#c8c9cc'"
          />
        </view>
      </scroll-view>

      <view class="ipp-foot">
        <view class="ipp-foot-btn" @click="onConfirm">
          <text class="ipp-foot-btn-txt">{{ $t('common.confirm') }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>

import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';

const props = defineProps({
  show: { type: Boolean, default: false },
  supplierId: { type: [String, Number], default: '' },
  selected: { type: Array, default: () => [] },
});

const emit = defineEmits(['close', 'confirm']);
const { t } = useI18n();
const userStore = userInfoStore();

const keyword = ref('');
const list = ref([]);
const checkedMap = ref({});
const isLoading = ref(false);
let loadToken = 0;

const isChecked = item => Boolean(checkedMap.value[String(item.id)]);

const toggle = item => {
  const key = String(item.id);
  const next = { ...checkedMap.value };
  if (next[key]) {
    delete next[key];
  } else {
    next[key] = item;
  }
  checkedMap.value = next;
};

const buildParams = () => {
  const orgId =
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || '';
  const children = [
    {
      property: 'supplier.id',
      value: [props.supplierId],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'statusCode',
      value: ['SHENGXIAO'],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
  ];
  const kw = (keyword.value || '').trim();
  if (kw) {
    children.push({
      property: 'personName',
      value: [kw],
      operator: 'LIKE',
      connect: 'SINGLE',
      children: null,
    });
  }
  return {
    page: {
      orders: [{ property: 'createdDate', direction: 'DESC' }],
      page: 0,
      size: 100,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children,
    },
    addition: {
      orgId,
      orgUuid: userStore.userInfo?.orgUuid || userStore.userInfo?.orgUnit?.uuid,
    },
  };
};

const reload = async () => {
  if (!props.supplierId) {
    list.value = [];
    return;
  }
  const token = ++loadToken;
  isLoading.value = true;
  try {
    const res = await API.illegalRegistration.searchPersonAdmissions(
      buildParams()
    );
    if (token !== loadToken) return;
    const rows = Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.data?.content)
        ? res.data.content
        : [];
    list.value = rows;
  } catch (error) {
    console.warn('[person-admission-picker] load failed:', error);
    list.value = [];
    showNoticeModal({ title: t('ehs.illegalAddDefaulterLoadFail'), icon: 'none' });
  } finally {
    if (token === loadToken) isLoading.value = false;
  }
};

const onConfirm = () => {
  emit('confirm', Object.values(checkedMap.value));
};

const onClose = () => emit('close');

watch(
  () => props.show,
  visible => {
    if (!visible) {
      loadToken += 1;
      return;
    }
    const map = {};
    (props.selected || []).forEach(item => {
      if (item?.id != null) map[String(item.id)] = item;
    });
    checkedMap.value = map;
    keyword.value = '';
    reload();
  }
);
</script>

<style lang="scss" scoped>
.ipp {
  height: 70vh;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
}

.ipp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 96rpx;
  padding: 0 32rpx;
}

.ipp-head-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #2f2f2f;
}

.ipp-close {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ipp-search {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin: 0 32rpx 16rpx;
  padding: 0 24rpx;
  height: 72rpx;
  border-radius: 36rpx;
  background: #f5f6f8;
}

.ipp-search-input {
  flex: 1;
  font-size: 28rpx;
  color: #333;
}

.ipp-body {
  flex: 1;
  height: 0;
  min-height: 0;
}

.ipp-empty {
  padding: 80rpx 24rpx;
  text-align: center;
  color: #999;
  font-size: 28rpx;
}

.ipp-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.ipp-cell--hover {
  opacity: 0.9;
}

.ipp-cell-name {
  font-size: 28rpx;
  color: #333;
}

.ipp-foot {
  padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
}

.ipp-foot-btn {
  height: 88rpx;
  border-radius: 16rpx;
  background: #006fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ipp-foot-btn-txt {
  font-size: 30rpx;
  color: #fff;
  font-weight: 500;
}
</style>
