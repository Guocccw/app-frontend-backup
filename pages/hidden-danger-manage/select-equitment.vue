<template>
  <view class="eqt-page">
    <custom-nav-bar
      :title="$t('device.selectEquipmentTitle')"
      :show-back="true"
      :bg-color="HIDDEN_DANGER_THEME.navBg"
      :blur="false"
    />

    <equipment-select-list
      ref="listRef"
      v-model:keyword="keyword"
      :selected-id="selectedId"
      @query="queryList"
      @select="onSelectItem"
    />
  </view>
  <custom-global-modal />
</template>

<script setup>

import { nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import EquipmentSelectList from '@/components/equipment-select-list/equipment-select-list.vue';
import { formatEquipmentLabel } from './utils/add-hidden-danger-form.js';
import { HIDDEN_DANGER_THEME } from './utils/hidden-danger-theme.js';

const { t } = useI18n();

/** 与隐患登记页约定：选择结果写入本地缓存后 navigateBack */
const SELECTION_KEY = 'hiddenDangerEquipmentSelection';

const userStore = userInfoStore();
const listRef = ref(null);
const pageSize = 10;

const keyword = ref('');
const selectedId = ref('');
const orgId = ref('');

const resolveOrgId = () => {
  const info = userStore.userInfo || {};
  return (
    info.currentOrgId ||
    info.orgId ||
    info.orgUnit?.id ||
    info.orgUnit?.orgId ||
    ''
  );
};

const normalizeItem = row => ({
  ...row,
  areaName: row.areaName || row.area?.name || '',
});

const buildEquipmentParams = pageNo => {
  const children = [
    {
      property: 'orgId',
      value: [orgId.value],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'isDelete',
      value: [false],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
  ];
  const kw = keyword.value.trim();
  if (kw) {
    children.push({
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'OR',
      children: [
        {
          property: 'code',
          value: [kw],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'name',
          value: [kw],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
      ],
    });
  }
  return {
    page: {
      orders: [{ property: 'id', direction: 'ASC' }],
      page: pageNo,
      size: pageSize,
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
      id: orgId.value,
      type: 'ORG',
    },
  };
};

const queryList = async (pageNo, pageSizeParam) => {
  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    listRef.value?.complete(false);
    return;
  }

  try {
    const params = buildEquipmentParams(pageNo - 1);
    const res = await API.shiftHandover.getChildEquipmentsOfTreeNode({
      ...params,
      page: {
        ...params.page,
        size: pageSizeParam || pageSize,
      },
    });
    const rows = (Array.isArray(res?.data) ? res.data : []).map(normalizeItem);
    listRef.value?.complete(rows);
  } catch (error) {
    console.error('[选择设备] 加载失败:', error);
    showNoticeModal({
      title: t('ehs.selectEquipmentLoadFailed'),
      icon: 'none',
    });
    listRef.value?.complete(false);
  }
};

const onSelectItem = item => {
  selectedId.value = item.id;
  uni.setStorageSync(SELECTION_KEY, {
    item,
    label: formatEquipmentLabel(item),
    time: Date.now(),
  });
  uni.navigateBack();
};

const initSelectEquipmentPage = async options => {
  orgId.value = options?.orgId || resolveOrgId();
  selectedId.value = options?.selectedId || '';
  if (!orgId.value) {
    showNoticeModal({
      title: t('common.orgMissing'),
      icon: 'none',
    });
    return;
  }
  await nextTick();
  listRef.value?.reload();
};

selectEquipmentPageApi.initSelectEquipmentPage = initSelectEquipmentPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const selectEquipmentPageApi = {};

export default {
  onLoad(options) {
    selectEquipmentPageApi.initSelectEquipmentPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
.eqt-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}
</style>
