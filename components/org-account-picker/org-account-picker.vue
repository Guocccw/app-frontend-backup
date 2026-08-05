<template>
  <u-popup
    :show="show"
    mode="bottom"
    round="24"
    :z-index="10085"
    :close-on-click-overlay="false"
    @close="onCancel"
  >
    <view class="oap">
      <view class="oap-head">
        <text class="oap-head-title">{{ displayTitle }}</text>
        <view
          class="oap-close"
          hover-class="oap-close--hover"
          :hover-stay-time="100"
          @click="onCancel"
        >
          <u-icon name="close" size="36rpx" color="#667085" />
        </view>
      </view>

      <view class="oap-search">
        <u-icon name="search" size="32rpx" color="#98a2b3" />
        <input
          v-model="searchValue"
          class="oap-search-input"
          type="text"
          :placeholder="$t('repair.orgAccountPickerSearchPh')"
          placeholder-class="oap-search-ph"
          confirm-type="search"
          @input="onSearchInput"
          @confirm="searchAccounts"
        />
      </view>

      <view class="oap-body">
        <scroll-view
          v-if="!isSearchMode && !isDeptFiltered"
          class="oap-dept"
          scroll-y
          :show-scrollbar="false"
        >
          <view
            v-for="(dep, index) in depListData"
            :key="dep.id || index"
            class="oap-dept-item"
            :class="{
              'oap-dept-item--active': activeDepIndex === index,
              'oap-dept-item--root': index === 0,
            }"
            hover-class="oap-dept-item--hover"
            :hover-stay-time="100"
            @click="onDepChange(index)"
          >
            <text class="oap-dept-item-txt">{{ dep.depName }}</text>
          </view>
        </scroll-view>

        <view class="oap-users-wrap">
          <scroll-view
            class="oap-users"
            scroll-y
            :scroll-into-view="scrollIntoViewId"
            :show-scrollbar="false"
            @scroll="onUserScroll"
          >
            <view v-if="isLoading" class="oap-empty">{{
              $t('common.loading')
            }}</view>
            <view v-else-if="!displaySections.length" class="oap-empty">{{
              $t('repair.orgAccountPickerEmpty')
            }}</view>
            <template v-else>
              <view
                v-for="section in displaySections"
                :key="section.key"
                class="oap-section"
              >
                <view
                  :id="'oap-anchor-' + section.key"
                  class="oap-section-anchor"
                  >{{ section.label }}</view
                >
                <view
                  v-for="user in section.users"
                  :key="user.id"
                  class="oap-user-row"
                  hover-class="oap-user-row--hover"
                  :hover-stay-time="100"
                  @click="onSelectUser(user)"
                >
                  <text
                    class="oap-user-name"
                    :class="{ 'oap-user-name--active': isUserSelected(user) }"
                  >
                    {{ getUserLabel(user) }}
                  </text>
                  <view
                    class="oap-user-check"
                    :class="{ 'oap-user-check--on': isUserSelected(user) }"
                  >
                    <uni-icons
                      v-if="isUserSelected(user)"
                      type="checkmarkempty"
                      size="16"
                      color="#ffffff"
                    />
                  </view>
                </view>
              </view>
            </template>
          </scroll-view>
        </view>
      </view>

      <view class="oap-foot">
        <view
          class="oap-foot-btn oap-foot-btn--cancel"
          hover-class="oap-foot-btn--hover"
          :hover-stay-time="100"
          @click="onCancel"
        >
          <text class="oap-foot-btn-txt oap-foot-btn-txt--cancel">{{
            $t('common.cancel')
          }}</text>
        </view>
        <view
          class="oap-foot-btn oap-foot-btn--confirm"
          hover-class="oap-foot-btn--hover"
          :hover-stay-time="100"
          @click="onConfirm"
        >
          <text class="oap-foot-btn-txt oap-foot-btn-txt--confirm">{{
            $t('common.confirm')
          }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>

import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  /** 弹框标题，默认「选择人员」 */
  title: {
    type: String,
    default: '',
  },
  /** 是否多选 */
  multiple: {
    type: Boolean,
    default: false,
  },
  /** 已选人员，单选传对象，多选传数组 */
  defaultUser: {
    type: [Object, Array],
    default: null,
  },
  /**
   * 部门 UUID（对齐 listMulti depUuid）
   * 有值时仅展示/搜索该部门下人员；空则展示组织全员
   */
  depUuid: {
    type: String,
    default: '',
  },
  /** 部门 ID：无 uuid 时回退按部门树节点加载 */
  depId: {
    type: [String, Number],
    default: '',
  },
});

const emit = defineEmits(['close', 'confirm']);

const { t } = useI18n();
const userStore = userInfoStore();

const isMultiple = computed(() => props.multiple);
const displayTitle = computed(
  () => props.title || t('repair.orgAccountPickerTitle')
);
/** 是否按指定部门过滤（内部派工选了服务部门） */
const isDeptFiltered = computed(
  () => Boolean(String(props.depUuid || '').trim()) || Boolean(props.depId)
);
const searchValue = ref('');
const isSearchMode = ref(false);
const isLoading = ref(false);
const activeDepIndex = ref(0);
const depList = ref([]);
const displaySections = ref([]);
const indexList = ref([]);
const searchResult = ref([]);
const selectedUsers = ref([]);
const scrollIntoViewId = ref('');

let searchTimer = null;
let loadToken = 0;

const userInfo = computed(() => userStore.userInfo || {});
const orgId = computed(
  () =>
    userInfo.value.currentOrgId ||
    userInfo.value.orgUnit?.id ||
    userInfo.value.orgId ||
    ''
);
/** 组织 UUID，与 maintenance-dispatch / 旧版 listmulti 取值路径对齐 */
const orgUuid = computed(() => {
  const info = userInfo.value || {};
  const units = Array.isArray(info.orgUnits) ? info.orgUnits : [];
  const matched = units.find(
    item =>
      String(item.id) === String(orgId.value) ||
      String(item.orgId) === String(orgId.value)
  );
  return (
    info.currentOrgUuid ||
    info.orgUuid ||
    info.orgUnit?.uuid ||
    info.orgUnit?.orgUuid ||
    info.org?.uuid ||
    info.org?.orgUuid ||
    matched?.uuid ||
    ''
  );
});
const orgName = computed(
  () =>
    userInfo.value.currentOrgName ||
    userInfo.value.orgUnit?.name ||
    userInfo.value.orgUnit?.orgName ||
    ''
);

/** 左侧栏：当前组织 + 顶级部门，与旧版 widget-popup-user 一致 */
const depListData = computed(() => {
  const root = {
    id: orgId.value,
    depName: orgName.value || t('repair.orgAccountPickerOrgRoot'),
  };
  return [root].concat(
    depList.value.map(item => ({
      id: item.id,
      depName: item.depName || item.name || '',
    }))
  );
});

const getUserLabel = user =>
  user?.personName || user?.name || user?.realName || user?.userName || '';

const isUserSelected = user =>
  selectedUsers.value.some(item => item.id === user.id);

/** 人员查询通用条件：生效且未删除的内部/外部账号 */
const buildAccountCondition = () => ({
  property: null,
  value: null,
  type: null,
  operator: null,
  connect: 'AND',
  children: [
    {
      property: 'id',
      value: [],
      operator: 'IS_NOT_NULL',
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
    {
      property: 'statusCode',
      value: ['SHENGXIAO'],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'type',
      value: ['INTERNAL', 'EXTERNAL'],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    },
  ],
});

const normalizeAccount = item => ({
  ...item,
  id: item.id,
  name: getUserLabel(item),
  personName: item.personName || item.name,
});

const parseAccountRows = res => {
  if (Array.isArray(res)) {
    return res;
  }
  if (Array.isArray(res?.data)) {
    return res.data;
  }
  if (Array.isArray(res?.content)) {
    return res.content;
  }
  if (Array.isArray(res?.data?.content)) {
    return res.data.content;
  }
  return [];
};

/** 模糊搜索条件：与旧版 listmulti / maintenance-dispatch 一致，使用 personName LIKE */
const buildSearchCondition = keyword => {
  const children = [...buildAccountCondition().children];
  if (orgId.value) {
    children.unshift({
      property: 'orgId',
      value: [orgId.value],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
  }
  // 对齐 eqtRepairDetail：有 depUuid 时按部门过滤
  const depUuid = String(props.depUuid || '').trim();
  if (depUuid) {
    children.push({
      property: 'depUuid',
      value: [depUuid],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
  }
  children.push({
    property: 'personName',
    value: [keyword],
    operator: 'LIKE',
    connect: 'SINGLE',
    children: null,
  });
  return {
    property: null,
    value: null,
    type: null,
    operator: null,
    connect: 'AND',
    children,
  };
};

const syncDefaultSelection = () => {
  if (!props.defaultUser) {
    selectedUsers.value = [];
    return;
  }
  const list = Array.isArray(props.defaultUser)
    ? props.defaultUser
    : [props.defaultUser];
  selectedUsers.value = list
    .filter(item => item && item.id)
    .map(item => ({ ...item }));
};

const resetPanelState = () => {
  searchValue.value = '';
  isSearchMode.value = false;
  searchResult.value = [];
  activeDepIndex.value = 0;
  displaySections.value = [];
  indexList.value = [];
  scrollIntoViewId.value = '';
};

const buildSectionsFromDepChildren = depChildList => {
  const sections = [];
  const indexes = [];
  depChildList.forEach(group => {
    const label = group.iName || group.name || '#';
    const users = (group.children || [])
      .filter(child => child.type === 'ACCOUNT' || !child.type)
      .map(normalizeAccount);
    if (users.length) {
      sections.push({ key: label, label, users });
      indexes.push(label);
    }
  });
  displaySections.value = sections;
  indexList.value = indexes;
};

const loadWithoutDeptUsers = async () => {
  if (!orgId.value) {
    return;
  }
  const token = ++loadToken;
  isLoading.value = true;
  try {
    const conditions = {
      addition: {
        mainAccId: null,
        positionsKey: [],
        areaId: null,
        departId: null,
      },
      page: {
        orders: [{ property: 'id', direction: 'ASC' }],
        page: 0,
        size: 299,
      },
      condition: buildAccountCondition(),
    };
    const res = await API.common.getAccountsWithoutDept(
      orgId.value,
      conditions
    );
    if (token !== loadToken) {
      return;
    }
    const list = (res?.data || res || []).map(item =>
      normalizeAccount({ ...item, name: item.personName })
    );
    buildSectionsFromDepChildren([
      {
        name: '#',
        iName: '#',
        root: true,
        type: 'DEPT',
        children: list,
      },
    ]);
  } catch (error) {
    console.warn('[org-account-picker] loadWithoutDeptUsers failed:', error);
    displaySections.value = [];
    indexList.value = [];
    showNoticeModal({
      title: t('repair.orgAccountPickerLoadFail'),
      icon: 'none',
    });
  } finally {
    if (token === loadToken) {
      isLoading.value = false;
    }
  }
};

const loadDepUsers = async depId => {
  if (!orgId.value || !depId) {
    return;
  }
  const token = ++loadToken;
  isLoading.value = true;
  try {
    const res = await API.common.getChildDepartmentAndAccount(
      orgId.value,
      depId
    );
    if (token !== loadToken) {
      return;
    }
    const data = res?.data || res;
    const children = data?.children || [];
    const accountGroup = {
      name: '#',
      iName: '#',
      root: true,
      type: 'DEPT',
      children: [],
    };
    const deptGroups = [];
    children.forEach(obj => {
      const copy = { ...obj };
      copy.iName = (copy.name || '').substring(0, 1) || '#';
      if (copy.type === 'ACCOUNT') {
        accountGroup.children.push(copy);
      } else if (copy.type === 'DEPT') {
        deptGroups.push(copy);
      }
    });
    const groups = [];
    if (accountGroup.children.length) {
      groups.push(accountGroup);
    }
    buildSectionsFromDepChildren(groups.concat(deptGroups));
  } catch (error) {
    console.warn('[org-account-picker] loadDepUsers failed:', error);
    displaySections.value = [];
    indexList.value = [];
    showNoticeModal({
      title: t('repair.orgAccountPickerLoadFail'),
      icon: 'none',
    });
  } finally {
    if (token === loadToken) {
      isLoading.value = false;
    }
  }
};

const loadTopDepartments = async () => {
  if (!orgId.value) {
    return;
  }
  try {
    const res = await API.common.getTopLevelDepartment(orgId.value);
    depList.value = res?.data || res || [];
  } catch (error) {
    console.warn('[org-account-picker] loadTopDepartments failed:', error);
    depList.value = [];
  }
};

/**
 * 按部门过滤加载人员（对齐 listMulti + depUuid）
 * 优先 depUuid 走账号查询；无 uuid 时用 depId 拉部门下人员
 */
const loadFilteredDeptAccounts = async () => {
  const depUuid = String(props.depUuid || '').trim();
  if (depUuid) {
    const token = ++loadToken;
    isLoading.value = true;
    try {
      const children = [...buildAccountCondition().children];
      children.push({
        property: 'depUuid',
        value: [depUuid],
        operator: 'EQ',
        connect: 'SINGLE',
        children: null,
      });
      const payload = {
        addition: {
          orgUuid: orgUuid.value,
        },
        page: {
          orders: [{ property: 'id', direction: 'ASC' }],
          page: 0,
          size: 299,
        },
        condition: {
          property: null,
          value: null,
          type: null,
          operator: null,
          connect: 'AND',
          children,
        },
      };
      const res =
        await API.common.getChildAccountsByMainAccIdOrOrgUuid(payload);
      if (token !== loadToken) {
        return;
      }
      const list = parseAccountRows(res).map(normalizeAccount);
      displaySections.value = list.length
        ? [{ key: 'dept', label: '#', users: list }]
        : [];
      indexList.value = [];
    } catch (error) {
      console.warn(
        '[org-account-picker] loadFilteredDeptAccounts failed:',
        error
      );
      displaySections.value = [];
      indexList.value = [];
      showNoticeModal({
        title: t('repair.orgAccountPickerLoadFail'),
        icon: 'none',
      });
    } finally {
      if (token === loadToken) {
        isLoading.value = false;
      }
    }
    return;
  }
  if (props.depId) {
    await loadDepUsers(props.depId);
  }
};

const searchAccounts = async () => {
  const keyword = searchValue.value.trim();
  if (!keyword) {
    isSearchMode.value = false;
    searchResult.value = [];
    onDepChange(activeDepIndex.value);
    return;
  }
  if (!orgUuid.value && !orgId.value) {
    return;
  }
  const token = ++loadToken;
  isLoading.value = true;
  isSearchMode.value = true;
  try {
    const payload = {
      addition: {
        orgUuid: orgUuid.value,
      },
      page: {
        orders: [{ property: 'id', direction: 'ASC' }],
        page: 0,
        size: 50,
      },
      condition: buildSearchCondition(keyword),
    };
    const res = await API.common.getChildAccountsByMainAccIdOrOrgUuid(payload);
    if (token !== loadToken) {
      return;
    }
    const list = parseAccountRows(res).map(normalizeAccount);
    searchResult.value = list;
    displaySections.value = list.length
      ? [{ key: 'search', label: '#', users: list }]
      : [];
    indexList.value = [];
  } catch (error) {
    console.warn('[org-account-picker] searchAccounts failed:', error);
    displaySections.value = [];
    showNoticeModal({
      title: t('repair.orgAccountPickerLoadFail'),
      icon: 'none',
    });
  } finally {
    if (token === loadToken) {
      isLoading.value = false;
    }
  }
};

const onDepChange = index => {
  activeDepIndex.value = index;
  if (isSearchMode.value) {
    return;
  }
  if (isDeptFiltered.value) {
    loadFilteredDeptAccounts();
    return;
  }
  if (index === 0) {
    loadWithoutDeptUsers();
    return;
  }
  const dep = depList.value[index - 1];
  loadDepUsers(dep?.id);
};

const onSearchInput = event => {
  searchValue.value = event?.detail?.value ?? searchValue.value;
  if (searchTimer) {
    clearTimeout(searchTimer);
  }
  searchTimer = setTimeout(() => {
    searchAccounts();
  }, 300);
};

const onSelectUser = user => {
  if (!user?.id) {
    return;
  }
  if (isMultiple.value) {
    const idx = selectedUsers.value.findIndex(item => item.id === user.id);
    if (idx === -1) {
      selectedUsers.value.push({ ...user });
    } else {
      selectedUsers.value.splice(idx, 1);
    }
    return;
  }
  selectedUsers.value = [{ ...user }];
};

const onUserScroll = () => {
  scrollIntoViewId.value = '';
};

const initPanel = async () => {
  resetPanelState();
  syncDefaultSelection();
  // 指定部门：不展示组织侧栏，直接加载该部门人员
  if (isDeptFiltered.value) {
    await loadFilteredDeptAccounts();
    return;
  }
  await loadTopDepartments();
  onDepChange(0);
};

watch(
  () => props.show,
  visible => {
    if (visible) {
      if (!orgId.value) {
        showNoticeModal({
          title: t('common.orgMissing'),
          icon: 'none',
        });
        emit('close');
        return;
      }
      initPanel();
    } else {
      loadToken += 1;
      resetPanelState();
    }
  }
);

const onCancel = () => {
  emit('close');
};

const onConfirm = () => {
  emit('confirm', selectedUsers.value.slice());
};
</script>

<style lang="scss" scoped>
.oap {
  height: 72vh;
  display: flex;
  flex-direction: column;
  background-color: $appLightBgColor;
  border-radius: 24rpx 24rpx 0 0;
  box-sizing: border-box;
  overflow: hidden;
}

.oap-head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 96rpx;
  padding: 0 80rpx;
  box-sizing: border-box;
}

.oap-head-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
  text-align: center;
}

.oap-close {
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

.oap-close--hover {
  opacity: 0.85;
}

.oap-search {
  flex-shrink: 0;
  margin: 0 24rpx;
  height: 72rpx;
  padding: 0 22rpx;
  border-radius: 12rpx;
  background-color: #f4f6f9;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  box-sizing: border-box;
}

.oap-search-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.oap-search-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.oap-body {
  flex: 1;
  min-height: 0;
  margin-top: 16rpx;
  display: flex;
  flex-direction: row;
  box-sizing: border-box;
}

.oap-dept {
  width: 240rpx;
  flex-shrink: 0;
  height: 100%;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.oap-dept-item {
  padding: 28rpx 20rpx;
  box-sizing: border-box;
}

.oap-dept-item--active {
  background-color: #ebebeb;
}

.oap-dept-item--active.oap-dept-item--root {
  background-color: transparent;
}

.oap-dept-item--hover {
  opacity: 0.92;
}

.oap-dept-item-txt {
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  word-break: break-all;
}

.oap-dept-item--root .oap-dept-item-txt {
  color: $mainColor;
}

.oap-dept-item--active:not(.oap-dept-item--root) .oap-dept-item-txt {
  color: $textColor;
  font-weight: 500;
}

.oap-users-wrap {
  flex: 1;
  min-width: 0;
  height: 100%;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.oap-users {
  height: 100%;
  box-sizing: border-box;
}

.oap-section-anchor {
  padding: 16rpx 24rpx 8rpx;
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
  box-sizing: border-box;
}

.oap-user-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  min-height: 96rpx;
  padding: 16rpx 24rpx;
  box-sizing: border-box;
}

.oap-user-row--hover {
  opacity: 0.92;
}

.oap-user-name {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.oap-user-name--active {
  color: $mainColor;
}

.oap-user-check {
  width: 36rpx;
  height: 36rpx;
  border-radius: 6rpx;
  border: 2rpx solid #d8d8d8;
  flex-shrink: 0;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
}

.oap-user-check--on {
  border-color: $mainColor;
  background-color: $mainColor;
}

.oap-empty {
  padding: 120rpx 24rpx;
  text-align: center;
  font-size: 26rpx;
  color: $textLighterColor;
  line-height: 36rpx;
}

.oap-foot {
  flex-shrink: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  padding: 20rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.oap-foot-btn {
  height: 88rpx;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.oap-foot-btn--cancel {
  background-color: $appLightBgColor;
  border: 1rpx solid #dddddd;
}

.oap-foot-btn--confirm {
  background-color: $mainColor;
}

.oap-foot-btn--hover {
  opacity: 0.92;
}

.oap-foot-btn-txt {
  font-size: 30rpx;
  line-height: 42rpx;
}

.oap-foot-btn-txt--cancel {
  color: $textColor;
}

.oap-foot-btn-txt--confirm {
  color: $appLightBgColor;
  font-weight: 600;
}
</style>
